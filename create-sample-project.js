const { createClient } = require('@supabase/supabase-js');
const commandLineArgs = require('command-line-args');
const { randomUUID } = require('crypto');
const fs = require('fs');
const path = require('path');
const { annotations, images } = require('./sample-documents/annotations.json');
const {
  rectangleSelector,
  teiSelector,
  textSelector,
} = require('./sample-selectors');

const DOCUMENTS_DIR = path.join(__dirname, 'sample-documents');
const LOCAL_HOSTS = ['localhost', '127.0.0.1', '0.0.0.0'];

const CONTENT_TYPES = {
  '.txt': 'text/plain',
  '.xml': 'text/xml',
};

const unwrap = ({ data, error }, action) => {
  if (error || !data) {
    throw new Error(
      `Failed to ${action}: ${error?.message || 'no data returned'}`
    );
  }
  return data;
};

const createProject = async (supabase, name) => {
  const [project] = unwrap(
    await supabase.rpc('create_project_rpc', {
      _name: name,
      _description: 'Test project with plain text, TEI and image documents',
      _is_open_join: true,
      _is_open_edit: false,
    }),
    'create project'
  );

  if (!project) {
    throw new Error('professor@example.com is not allowed to create projects');
  }

  return project;
};

const linkDocument = async (supabase, projectId, documentId) => {
  const { data, error } = await supabase.rpc('add_documents_to_project_rpc', {
    _project_id: projectId,
    _document_ids: [documentId],
  });

  if (error) {
    throw new Error(`Failed to add document to project: ${error.message}`);
  }

  // The RPC returns false, rather than an error, when the policy check fails
  if (!data) {
    throw new Error(
      `professor@example.com is not allowed to add documents to project ${projectId}`
    );
  }
};

const removeDocument = async (admin, documentId) => {
  const results = [
    await admin.storage.from('documents').remove([documentId]),
    await admin.from('documents').delete().eq('id', documentId),
  ];

  results
    .filter(({ error }) => error)
    .forEach(({ error }) =>
      console.error(`Failed to clean up ${documentId}: ${error.message}`)
    );
};

const addDocument = async (supabase, admin, projectId, fields, content) => {
  const document = unwrap(
    await supabase
      .from('documents')
      .insert({ ...fields, is_private: false })
      .select()
      .single(),
    `create document ${fields.name}`
  );

  try {
    if (content) {
      // The client looks files up by document id
      unwrap(
        await supabase.storage
          .from('documents')
          .upload(document.id, content, { contentType: fields.content_type }),
        `upload ${fields.name}`
      );
    }

    await linkDocument(supabase, projectId, document.id);
  } catch (err) {
    // Reruns only check linked documents, so don't leave an unlinked one behind
    await removeDocument(admin, document.id);
    throw err;
  }
};

const addFile = (supabase, admin, projectId, file) =>
  addDocument(
    supabase,
    admin,
    projectId,
    {
      name: file,
      content_type: CONTENT_TYPES[path.extname(file)],
      bucket_id: 'documents',
    },
    fs.readFileSync(path.join(DOCUMENTS_DIR, file))
  );

// Remote IIIF images have no content type or file, only a link to the image
const addImage = (supabase, admin, projectId, { name, url }) =>
  addDocument(supabase, admin, projectId, {
    name,
    meta_data: { protocol: 'IIIF_IMAGE', url },
  });

const joinProject = async (student, studentId, admin, projectId) => {
  const groups = unwrap(
    await admin.from('project_groups').select('id').eq('project_id', projectId),
    'list project groups'
  );

  const memberships = unwrap(
    await admin
      .from('group_users')
      .select('id')
      .eq('group_type', 'project')
      .eq('user_id', studentId)
      .in(
        'type_id',
        groups.map(({ id }) => id)
      ),
    'check project membership'
  );

  if (memberships.length === 0) {
    unwrap(
      await student.rpc('join_project_rpc', { _project_id: projectId }),
      'join project as student@example.com'
    );
  }
};

// Project members can't see any layers until they are added to a context
const addToDefaultContext = async (supabase, studentId, admin, projectId) => {
  const context = unwrap(
    await admin
      .from('contexts')
      .select('id, context_users(user_id)')
      .eq('project_id', projectId)
      .eq('is_project_default', true)
      .single(),
    'find the default context'
  );

  if (context.context_users.some(({ user_id }) => user_id === studentId)) {
    return;
  }

  unwrap(
    await supabase.rpc('add_users_to_context_rpc', {
      _context_id: context.id,
      _users: [{ user_id: studentId, role: 'default' }],
    }),
    'add student@example.com to the default context'
  );
};

const createSelector = (name, { quote, rectangle }) => {
  if (rectangle) {
    return rectangleSelector(rectangle);
  }

  const content = fs.readFileSync(path.join(DOCUMENTS_DIR, name), 'utf8');
  return path.extname(name) === '.xml'
    ? teiSelector(content, quote)
    : textSelector(content, quote);
};

const createBody = ({ comment, tag }) =>
  tag
    ? { purpose: 'tagging', value: tag }
    : {
        purpose: 'commenting',
        format: 'Quill',
        value: JSON.stringify({ ops: [{ insert: `${comment}\n` }] }),
      };

const annotateDocument = async (admin, projectId, authors, document) => {
  const [layer] = unwrap(
    await admin
      .from('layers')
      .select('id, layer_contexts!inner(is_active_layer)')
      .eq('project_id', projectId)
      .eq('document_id', document.id)
      .eq('layer_contexts.is_active_layer', true)
      .limit(1),
    `find the layer of ${document.name}`
  );

  if (!layer) {
    throw new Error(`${document.name} has no active layer`);
  }

  // Includes archived annotations, so deleted samples don't come back. Other
  // users' annotations don't count, so they can't block the samples.
  const existing = unwrap(
    await admin
      .from('annotations')
      .select('id')
      .eq('layer_id', layer.id)
      .in('created_by', Object.values(authors))
      .limit(1),
    `check for annotations on ${document.name}`
  );

  if (existing.length > 0) {
    return false;
  }

  // Spaced out so that replies sort after the comments they answer
  let time = Date.now() - 60 * 60 * 1000;
  const stamp = (author) => ({
    created_by: authors[author],
    created_at: new Date((time += 1000)).toISOString(),
    layer_id: layer.id,
  });

  const rows = { annotations: [], targets: [], bodies: [] };

  for (const annotation of annotations[document.name]) {
    const id = randomUUID();
    const created = stamp(annotation.bodies[0].author);

    rows.annotations.push({ id, ...created });
    rows.targets.push({
      annotation_id: id,
      value: JSON.stringify(createSelector(document.name, annotation)),
      ...created,
    });

    for (const { author, ...body } of annotation.bodies) {
      rows.bodies.push({
        annotation_id: id,
        format: null,
        ...createBody(body),
        ...stamp(author),
      });
    }
  }

  try {
    for (const table of ['annotations', 'targets', 'bodies']) {
      unwrap(
        await admin.from(table).insert(rows[table]).select('id'),
        `add ${table} to ${document.name}`
      );
    }
  } catch (err) {
    // Reruns skip layers with samples, so don't leave a partial set behind
    const { error } = await admin
      .from('annotations')
      .delete()
      .in(
        'id',
        rows.annotations.map(({ id }) => id)
      );
    if (error) {
      console.error(
        `Failed to clean up annotations on ${document.name}: ${error.message}`
      );
    }
    throw err;
  }

  return true;
};

const main = async ({ name }) => {
  // This signs in with a test account, so never run it against a real server
  if (!LOCAL_HOSTS.includes(new URL(process.env.SUPABASE_HOST).hostname)) {
    throw new Error(
      'SUPABASE_HOST is not local, refusing to create sample data'
    );
  }

  const connect = () =>
    createClient(process.env.SUPABASE_HOST, process.env.SUPABASE_SERVICE_KEY, {
      auth: { persistSession: false },
    });

  const supabase = connect();

  // Never signed in, so it keeps the service role and can always clean up
  const admin = connect();

  // Once signed in, requests run as the professor rather than the service role
  const { user } = unwrap(
    await supabase.auth.signInWithPassword({
      email: 'professor@example.com',
      password: process.env.PROFESSOR_PW,
    }),
    'sign in as professor@example.com'
  );

  const student = connect();
  const { user: studentUser } = unwrap(
    await student.auth.signInWithPassword({
      email: 'student@example.com',
      password: process.env.STUDENT_PW,
    }),
    'sign in as student@example.com'
  );

  const existing = unwrap(
    await supabase
      .from('projects')
      .select('id')
      .eq('name', name)
      .eq('created_by', user.id),
    'check for an existing project'
  );

  const project = existing[0] || (await createProject(supabase, name));

  const listDocuments = async () =>
    unwrap(
      await supabase
        .from('project_documents')
        .select('document:documents(id, name)')
        .eq('project_id', project.id),
      'list project documents'
    )
      .map(({ document }) => document)
      .filter(Boolean);

  const linked = (await listDocuments()).map((document) => document.name);

  const files = fs
    .readdirSync(DOCUMENTS_DIR)
    .filter((file) => CONTENT_TYPES[path.extname(file)])
    .filter((file) => !linked.includes(file));

  const newImages = images.filter((image) => !linked.includes(image.name));

  for (const file of files) {
    await addFile(supabase, admin, project.id, file);
  }

  for (const image of newImages) {
    await addImage(supabase, admin, project.id, image);
  }

  await joinProject(student, studentUser.id, admin, project.id);
  await addToDefaultContext(supabase, studentUser.id, admin, project.id);

  const authors = { professor: user.id, student: studentUser.id };
  const annotated = [];

  for (const document of await listDocuments()) {
    if (
      annotations[document.name] &&
      (await annotateDocument(admin, project.id, authors, document))
    ) {
      annotated.push(document.name);
    }
  }

  const added = [...files, ...newImages.map((image) => image.name)];

  if (added.length === 0 && annotated.length === 0) {
    console.info(`Project "${name}" already has all the sample data`);
    return;
  }

  console.info(`Project "${name}" (${project.id}):`);
  added.forEach((document) => console.info(`  added ${document}`));
  annotated.forEach((document) => console.info(`  annotated ${document}`));
};

const options = commandLineArgs([
  { name: 'name', alias: 'n', type: String, defaultValue: 'Sample Project' },
]);

main(options).catch((err) => {
  process.exitCode = 1;
  console.error(err.message);
});
