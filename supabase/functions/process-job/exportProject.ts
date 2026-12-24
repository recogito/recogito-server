import { makeZip } from 'npm:client-zip@2';
import type { Context, Job, StepRunner } from './context.ts';
import { storageHeaders, storageObjectUrl } from './context.ts';

// Ported from recogito-client src/trigger/exportProject.
//
//   prepare -> tables (one 1000-row page per step) -> zip -> done
//
// Table pages are written to jobs/<jobId>.parts/<file>/<n> as they are read.
// The zip step streams those parts plus the document files into a
// store-only zip that is piped straight into Storage, so memory use doesn't
// grow with project size.

// Overridable so paging can be exercised against small test projects
const PAGE_SIZE = Number(Deno.env.get('JOB_EXPORT_PAGE_SIZE') ?? 1000); // must not exceed PostgREST max_rows
const ID_CHUNK = Number(Deno.env.get('JOB_EXPORT_ID_CHUNK') ?? 200); // keeps in.(...) filters within URL limits

interface Ids {
  layerIds: string[];
  contextIds: string[];
  projectGroupIds: string[];
  tagDefinitionIds: string[];
  userIds: string[];
  documentIds: string[];
}

interface TableSpec {
  file: string;
  table: string;
  /** Rows are selected where `idColumn` is in this id list */
  idKey?: keyof Ids;
  idColumn?: string;
  /** Extra filters, given the project ID */
  filter?: (q: any, projectId: string) => any;
}

const byProject = (q: any, projectId: string) => q.eq('project_id', projectId);

const TABLES: TableSpec[] = [
  {
    file: 'annotations.json',
    table: 'annotations',
    idKey: 'layerIds',
    idColumn: 'layer_id',
  },
  {
    file: 'bodies.json',
    table: 'bodies',
    idKey: 'layerIds',
    idColumn: 'layer_id',
  },
  {
    file: 'context_documents.json',
    table: 'context_documents',
    idKey: 'contextIds',
    idColumn: 'context_id',
  },
  {
    file: 'context_users.json',
    table: 'context_users',
    idKey: 'contextIds',
    idColumn: 'context_id',
  },
  { file: 'contexts.json', table: 'contexts', filter: byProject },
  {
    file: 'documents.json',
    table: 'documents',
    idKey: 'documentIds',
    idColumn: 'id',
  },
  {
    file: 'group_users.json',
    table: 'group_users',
    idKey: 'projectGroupIds',
    idColumn: 'type_id',
    filter: (q) => q.eq('group_type', 'project'),
  },
  {
    file: 'layer_contexts.json',
    table: 'layer_contexts',
    idKey: 'layerIds',
    idColumn: 'layer_id',
  },
  {
    file: 'layer_groups.json',
    table: 'layer_groups',
    idKey: 'layerIds',
    idColumn: 'layer_id',
  },
  { file: 'layers.json', table: 'layers', filter: byProject },
  {
    file: 'profiles.json',
    table: 'profiles',
    idKey: 'userIds',
    idColumn: 'id',
  },
  {
    file: 'project_documents.json',
    table: 'project_documents',
    filter: byProject,
  },
  { file: 'project_groups.json', table: 'project_groups', filter: byProject },
  {
    file: 'projects.json',
    table: 'projects',
    filter: (q, projectId) => q.eq('id', projectId),
  },
  {
    file: 'tag_definitions.json',
    table: 'tag_definitions',
    idKey: 'tagDefinitionIds',
    idColumn: 'id',
  },
  {
    file: 'tags.json',
    table: 'tags',
    idKey: 'tagDefinitionIds',
    idColumn: 'tag_definition_id',
    filter: (q, projectId) => q.eq('target_id', projectId),
  },
  {
    file: 'targets.json',
    table: 'targets',
    idKey: 'layerIds',
    idColumn: 'layer_id',
  },
];

// The zip step streams the whole archive in one request and can't be split,
// so the worker only starts it at the beginning of an invocation
export const EXPORT_FRESH_STEPS: ReadonlySet<string> = new Set(['zip']);

const partsPrefix = (jobId: string, file: string) => `${jobId}.parts/${file}`;
const partPath = (jobId: string, file: string, n: number) =>
  `${partsPrefix(jobId, file)}/${String(n).padStart(6, '0')}`;

/** Pages through a query (PostgREST caps responses at max_rows). */
const selectAll = async <T>(
  makeQuery: () => any,
  map: (row: any) => T
): Promise<T[]> => {
  const out: T[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await makeQuery().range(from, from + PAGE_SIZE - 1);
    if (error) throw new Error(error.message);
    out.push(...(data || []).map(map));
    if ((data?.length || 0) < PAGE_SIZE) return out;
  }
};

const resolveIds = async (ctx: Context, projectId: string): Promise<Ids> => {
  const sb = ctx.supabase;
  const idOf = (row: any) => row.id as string;

  const [
    layerIds,
    contextIds,
    projectGroupIds,
    documentIds,
    tagDefinitionIds,
    userIds,
  ] = await Promise.all([
    selectAll(
      () =>
        sb.from('layers').select('id').eq('project_id', projectId).order('id'),
      idOf
    ),
    selectAll(
      () =>
        sb
          .from('contexts')
          .select('id')
          .eq('project_id', projectId)
          .order('id'),
      idOf
    ),
    selectAll(
      () =>
        sb
          .from('project_groups')
          .select('id')
          .eq('project_id', projectId)
          .order('id'),
      idOf
    ),
    selectAll(
      () =>
        sb
          .from('project_documents')
          .select('id, document_id')
          .eq('project_id', projectId)
          .order('id'),
      (row) => row.document_id as string
    ),
    selectAll(
      () =>
        sb
          .from('tags')
          .select('id, tag_definition_id, tag_definitions!inner(target_type)')
          .eq('tag_definitions.target_type', 'project')
          .eq('target_id', projectId)
          .order('id'),
      (row) => row.tag_definition_id as string
    ),
    selectAll(
      () => sb.rpc('get_project_users_rpc', { _project_id: projectId }),
      (row) => row.user_id as string
    ),
  ]);

  const unique = (ids: string[]) => [...new Set(ids.filter(Boolean))];

  return {
    layerIds,
    contextIds,
    projectGroupIds,
    documentIds: unique(documentIds),
    tagDefinitionIds: unique(tagDefinitionIds),
    userIds: unique(userIds),
  };
};

/** A JSON array assembled from the comma-joined part files of one table. */
const jsonArrayStream = (
  ctx: Context,
  jobId: string,
  file: string,
  partCount: number
) => {
  const encoder = new TextEncoder();

  async function* chunks() {
    yield encoder.encode('[');
    let first = true;
    for (let n = 0; n < partCount; n++) {
      const { data, error } = await ctx.supabase.storage
        .from('jobs')
        .download(partPath(jobId, file, n));
      if (error)
        throw new Error(
          `Error reading export part ${file}/${n}: ${error.message}`
        );

      const text = await data.text();
      if (text) {
        yield encoder.encode(first ? text : `,${text}`);
        first = false;
      }
    }
    yield encoder.encode(']');
  }

  return ReadableStream.from(chunks());
};

async function* documentFiles(
  ctx: Context,
  documentIds: string[],
  lastModified: Date
) {
  for (let i = 0; i < documentIds.length; i += ID_CHUNK) {
    const { data: documents, error } = await ctx.supabase
      .from('documents')
      .select('id, bucket_id, meta_data')
      .in('id', documentIds.slice(i, i + ID_CHUNK));

    if (error) throw new Error(`Error listing documents: ${error.message}`);

    for (const doc of documents || []) {
      let resp: Response | undefined;

      if (doc.bucket_id === 'documents') {
        resp = await fetch(storageObjectUrl(ctx, 'documents', doc.id), {
          headers: storageHeaders(ctx),
        });
      } else if (doc.meta_data?.protocol === 'IIIF_IMAGE') {
        const url = doc.meta_data?.url;
        if (!url) {
          ctx.log(`Skipping IIIF document ${doc.id}: no url in meta_data`);
          continue;
        }
        resp = await fetch(
          url.replace('/info.json', '/full/max/0/default.jpg')
        );
      }

      if (!resp) continue;

      if (!resp.ok) {
        ctx.log(`Error downloading document ${doc.id}: status ${resp.status}`);
        await resp.body?.cancel();
        continue;
      }

      yield { name: `documents/${doc.id}`, input: resp, lastModified };
    }
  }
}

const buildZip = async (
  ctx: Context,
  job: Job,
  ids: Ids,
  parts: Record<string, number>
) => {
  const lastModified = new Date();

  async function* files() {
    for (const { file } of TABLES) {
      yield {
        name: file,
        input: new Response(
          jsonArrayStream(ctx, job.id, file, parts[file] || 0)
        ),
        lastModified,
      };
    }
    yield* documentFiles(ctx, ids.documentIds, lastModified);
  }

  const resp = await fetch(
    `${ctx.supabaseUrl}/storage/v1/object/jobs/${job.id}`,
    {
      method: 'POST',
      headers: {
        ...storageHeaders(ctx),
        'Content-Type': 'application/zip',
        'x-upsert': 'true',
      },
      body: makeZip(files()),
      // @ts-expect-error: required for streaming request bodies
      duplex: 'half',
    }
  );

  if (!resp.ok) {
    throw new Error(
      `Error uploading export: ${resp.status} ${await resp.text()}`
    );
  }
};

const removeParts = async (
  ctx: Context,
  jobId: string,
  parts: Record<string, number>
) => {
  const paths = Object.entries(parts).flatMap(([file, count]) =>
    Array.from({ length: count }, (_, n) => partPath(jobId, file, n))
  );

  for (let i = 0; i < paths.length; i += 500) {
    const { error } = await ctx.supabase.storage
      .from('jobs')
      .remove(paths.slice(i, i + 500));
    if (error) ctx.log(`Error removing export parts: ${error.message}`);
  }
};

export const runExportStep: StepRunner = async (ctx, job, { step, cursor }) => {
  const projectId = job.job_params.projectId as string | undefined;
  if (!projectId) throw new Error('Project ID is required');

  switch (step) {
    case null:
    case 'prepare': {
      const ids = await resolveIds(ctx, projectId);
      ctx.log(
        `Resolved ${ids.layerIds.length} layers, ${ids.documentIds.length} documents, ${ids.userIds.length} users`
      );
      return {
        step: 'tables',
        cursor: { ids, t: 0, chunk: 0, page: 0, parts: {} },
      };
    }

    case 'tables': {
      const { ids, t, chunk, page, parts } = cursor as {
        ids: Ids;
        t: number;
        chunk: number;
        page: number;
        parts: Record<string, number>;
      };

      const spec = TABLES[t];
      if (!spec) {
        return { step: 'zip', cursor: { ids, parts } };
      }

      const nextTable = {
        step: 'tables',
        cursor: { ids, t: t + 1, chunk: 0, page: 0, parts },
      };

      let query: any = ctx.supabase.from(spec.table).select().order('id');

      let idList: string[] = [];
      if (spec.idKey) {
        idList = ids[spec.idKey];
        const chunkIds = idList.slice(chunk * ID_CHUNK, (chunk + 1) * ID_CHUNK);
        if (chunkIds.length === 0) return nextTable;
        query = query.in(spec.idColumn!, chunkIds);
      }
      if (spec.filter) query = spec.filter(query, projectId);

      const { data: rows, error } = await query.range(
        page * PAGE_SIZE,
        (page + 1) * PAGE_SIZE - 1
      );
      if (error)
        throw new Error(`Failed to export ${spec.file}: ${error.message}`);

      const n = parts[spec.file] || 0;
      if (rows.length > 0) {
        const text = rows.map((r: unknown) => JSON.stringify(r)).join(',');
        const { error: uploadError } = await ctx.supabase.storage
          .from('jobs')
          .upload(
            partPath(job.id, spec.file, n),
            new Blob([text], { type: 'application/json' }),
            {
              upsert: true,
            }
          );
        if (uploadError)
          throw new Error(`Error writing export part: ${uploadError.message}`);
      }
      const nextParts =
        rows.length > 0 ? { ...parts, [spec.file]: n + 1 } : parts;

      ctx.log(
        `Exported ${rows.length} rows from ${spec.table} (chunk ${chunk}, page ${page})`
      );

      if (rows.length === PAGE_SIZE) {
        return {
          step: 'tables',
          cursor: { ids, t, chunk, page: page + 1, parts: nextParts },
        };
      }
      if (spec.idKey && (chunk + 1) * ID_CHUNK < idList.length) {
        return {
          step: 'tables',
          cursor: { ids, t, chunk: chunk + 1, page: 0, parts: nextParts },
        };
      }
      return {
        ...nextTable,
        cursor: { ...nextTable.cursor, parts: nextParts },
      };
    }

    case 'zip': {
      const { ids, parts } = cursor as {
        ids: Ids;
        parts: Record<string, number>;
      };
      await buildZip(ctx, job, ids, parts);
      await removeParts(ctx, job.id, parts);
      ctx.log('Export complete');
      return { step: null, cursor: {} };
    }

    default:
      throw new Error(`Unknown export step: ${step}`);
  }
};
