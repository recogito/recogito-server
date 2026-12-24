import type { ZipEntry } from 'npm:unzipit@1';
import type { Context, Job, StepRunner } from './context.ts';
import { openStorageZip } from './rangeReader.ts';

// Ported from recogito-client src/trigger/importProject. Each step does a small,
// bounded amount of work so it fits inside an Edge Function invocation:
//
//   validate -> extract (1 JSON file/step) -> transform -> users (50/step)
//            -> load -> documents (3 files/step) -> done

const ETL_SCHEMA = 'recogito_etl';
const DOCUMENTS_PREFIX = 'documents/';
const JSON_EXTENSION = '.json';
const INSERT_CHUNK = 500;
const USERS_PER_STEP = 50;
const DOCUMENTS_PER_STEP = 3;
const PASSWORD_LENGTH = 14;

const jsonEntryNames = (entries: Record<string, ZipEntry>) =>
  Object.keys(entries)
    .filter((name) => !name.includes('/') && name.endsWith(JSON_EXTENSION))
    .sort();

const documentEntryNames = (entries: Record<string, ZipEntry>) =>
  Object.values(entries)
    .filter((e) => !e.isDirectory && e.name.startsWith(DOCUMENTS_PREFIX))
    .map((e) => e.name)
    .sort();

const generatePassword = (length: number) => {
  const chars =
    'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*';
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, (b) => chars[b % chars.length]).join('');
};

const validateExport = async (entries: Record<string, ZipEntry>) => {
  const projectsEntry = entries['projects.json'];
  if (!projectsEntry) {
    throw new Error(
      'Invalid export: projects.json is missing. The uploaded file does not appear to be a project export.'
    );
  }

  let projects;
  try {
    projects = JSON.parse(await projectsEntry.text());
  } catch (e) {
    throw new Error(
      `Invalid export: projects.json is not valid JSON: ${(e as Error).message}`,
      { cause: e }
    );
  }

  if (!Array.isArray(projects) || projects.length === 0) {
    throw new Error(
      'Invalid export: projects.json contains no project records.'
    );
  }

  if (!projects.every((p) => p && typeof p.id === 'string')) {
    throw new Error(
      'Invalid export: projects.json records are missing a required id.'
    );
  }
};

const getRecords = (importId: string, entryName: string, content: string) => {
  try {
    const items = JSON.parse(content);
    // pull old ID, generated columns out of exported data
    return (items || []).map((item: any) => {
      const {
        id,
        collection_document_id: _c,
        revision_number: _r,
        ...rest
      } = item;
      return { legacy_id: id, import_id: importId, ...rest };
    });
  } catch (e) {
    throw new Error(`Malformed JSON in ${entryName}: ${(e as Error).message}`, {
      cause: e,
    });
  }
};

const runImportRpc = async (
  ctx: Context,
  job: Job,
  rpc: 'transform' | 'load',
  importId: string,
  nextStep: string
) => {
  // run_import_rpc runs the RPC as the job's creator and advances job_step in
  // the same transaction
  const { error } = await ctx.supabase
    .schema(ETL_SCHEMA)
    .rpc('run_import_rpc', {
      _job_id: job.id,
      _rpc: rpc,
      _import_id: importId,
      _next_step: nextStep,
    });

  if (error) {
    throw new Error(
      `Error running ${rpc}: ${error.code} - ${error.details} - ${error.message}`
    );
  }
};

const uploadImage = async (name: string, data: Blob) => {
  const iiifProjectId = Deno.env.get('IIIF_PROJECT_ID');
  const iiifUrl = Deno.env.get('IIIF_URL');
  const iiifKey = Deno.env.get('IIIF_KEY');

  if (!(iiifProjectId && iiifUrl && iiifKey)) {
    throw new Error(
      'Invalid IIIF credentials: set IIIF_PROJECT_ID, IIIF_URL and IIIF_KEY'
    );
  }

  const formData = new FormData();
  formData.append('resource[name]', name);
  formData.append('resource[project_id]', iiifProjectId);
  formData.append('resource[content]', new File([data], name));

  const response = await fetch(iiifUrl, {
    body: formData,
    headers: { 'X-API-KEY': iiifKey },
    method: 'POST',
  });

  if (!response.ok) {
    throw new Error(`IIIF upload failed with status ${response.status}`);
  }

  return response.json();
};

const importDocument = async (
  ctx: Context,
  importId: string,
  entry: ZipEntry
) => {
  const legacyId = entry.name.replace(DOCUMENTS_PREFIX, '');

  const { data } = await ctx.supabase
    .schema(ETL_SCHEMA)
    .from('z_documents')
    .select('id, name, bucket_id, meta_data')
    .eq('legacy_id', legacyId)
    .eq('is_new', true)
    .eq('import_id', importId)
    .maybeSingle();

  const {
    id,
    name,
    bucket_id: bucketId,
    meta_data: metadata = {},
  } = data || {};

  if (id && bucketId) {
    const { error } = await ctx.supabase.storage
      .from('documents')
      .upload(id, await entry.blob(), { upsert: true });

    if (error) {
      ctx.log(`Error uploading file ${id}: ${error.message}`);
    } else {
      ctx.log(`Uploaded file ${id}`);
    }
  } else if (id && metadata?.protocol === 'IIIF_IMAGE') {
    const { resource } = await uploadImage(name, await entry.blob());
    const url = resource.content_iiif_url.replace(
      'full/max/0/default.jpg',
      'info.json'
    );

    const { error } = await ctx.supabase
      .from('documents')
      .update({ name, meta_data: { ...metadata, url } })
      .eq('id', id);

    if (error) {
      ctx.log(`Error updating IIIF document ${id}: ${error.message}`);
    } else {
      ctx.log(`Uploaded image ${id}`);
    }
  } else {
    ctx.log(`Skipping upload for ${entry.name}`);
  }
};

export const runImportStep: StepRunner = async (ctx, job, { step, cursor }) => {
  // Only the steps that read the archive pay for opening it
  let zip: Record<string, ZipEntry> | undefined;
  const getEntries = async () =>
    (zip ??= await openStorageZip(ctx, 'jobs', job.id));

  switch (step) {
    case null:
    case 'validate': {
      // Fail fast if the archive isn't a project export, before touching the DB
      await validateExport(await getEntries());
      const importId = crypto.randomUUID();
      ctx.log(`Validated archive, import ID ${importId}`);
      return { step: 'extract', cursor: { importId, index: 0 } };
    }

    case 'extract': {
      const { importId, index } = cursor;
      const entries = await getEntries();
      const names = jsonEntryNames(entries);

      if (index >= names.length) {
        return { step: 'transform', cursor: { importId } };
      }

      const entryName = names[index];
      const tableName = `z_${entryName.replace(JSON_EXTENSION, '')}`;
      const records = getRecords(
        importId,
        entryName,
        await entries[entryName].text()
      );

      // Clear rows from a previous, interrupted attempt at this entry
      const { error: deleteError } = await ctx.supabase
        .schema(ETL_SCHEMA)
        .from(tableName)
        .delete()
        .eq('import_id', importId);

      if (deleteError) {
        throw new Error(`Error clearing ${tableName}: ${deleteError.message}`);
      }

      for (let i = 0; i < records.length; i += INSERT_CHUNK) {
        const { error } = await ctx.supabase
          .schema(ETL_SCHEMA)
          .from(tableName)
          .insert(records.slice(i, i + INSERT_CHUNK));

        if (error) {
          throw new Error(
            `Error inserting into ${tableName}: ${error.message}`
          );
        }
      }

      ctx.log(`Inserted ${records.length} records into ${tableName}`);
      return { step: 'extract', cursor: { importId, index: index + 1 } };
    }

    case 'transform': {
      await runImportRpc(ctx, job, 'transform', cursor.importId, 'users');
      ctx.log('Transformed data');
      return {
        step: 'users',
        cursor: { importId: cursor.importId, offset: 0 },
      };
    }

    case 'users': {
      const { importId, offset } = cursor;

      const { data: profiles, error } = await ctx.supabase
        .schema(ETL_SCHEMA)
        .from('z_profiles')
        .select('email')
        .eq('import_id', importId)
        .eq('is_new', true)
        .order('id')
        .range(offset, offset + USERS_PER_STEP - 1);

      if (error) throw new Error(`Error reading profiles: ${error.message}`);

      for (const profile of profiles || []) {
        const { error } = await ctx.supabase.auth.admin.createUser({
          email: profile.email,
          password: generatePassword(PASSWORD_LENGTH),
        });

        if (error && !error.message.includes('already')) {
          throw new Error(
            `Creation failed for user ${profile.email}: ${error.message}`
          );
        } else if (error) {
          ctx.log(`Skipping creation for user ${profile.email}`);
        }
      }

      return (profiles?.length || 0) < USERS_PER_STEP
        ? { step: 'load', cursor: { importId } }
        : {
            step: 'users',
            cursor: { importId, offset: offset + USERS_PER_STEP },
          };
    }

    case 'load': {
      await runImportRpc(ctx, job, 'load', cursor.importId, 'documents');
      ctx.log('Loaded data');
      return {
        step: 'documents',
        cursor: { importId: cursor.importId, index: 0 },
      };
    }

    case 'documents': {
      const { importId, index } = cursor;
      const entries = await getEntries();
      const names = documentEntryNames(entries);
      const batch = names.slice(index, index + DOCUMENTS_PER_STEP);

      for (const name of batch) {
        await importDocument(ctx, importId, entries[name]);
      }

      const next = index + batch.length;
      if (next >= names.length) {
        ctx.log(`Completed import ${importId}`);
        return { step: null, cursor: { importId } };
      }
      return { step: 'documents', cursor: { importId, index: next } };
    }

    default:
      throw new Error(`Unknown import step: ${step}`);
  }
};
