const { createClient } = require('@supabase/supabase-js');
const commandLineArgs = require('command-line-args');
const fs = require('fs');
const path = require('path');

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
      _description: 'Test project with plain text and TEI documents',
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

const addDocument = async (supabase, admin, projectId, file) => {
  const contentType = CONTENT_TYPES[path.extname(file)];
  const content = fs.readFileSync(path.join(DOCUMENTS_DIR, file));

  const document = unwrap(
    await supabase
      .from('documents')
      .insert({
        name: file,
        content_type: contentType,
        bucket_id: 'documents',
        is_private: false,
      })
      .select()
      .single(),
    `create document ${file}`
  );

  try {
    // The client looks files up by document id
    unwrap(
      await supabase.storage
        .from('documents')
        .upload(document.id, content, { contentType }),
      `upload ${file}`
    );

    await linkDocument(supabase, projectId, document.id);
  } catch (err) {
    // Reruns only check linked documents, so don't leave an unlinked one behind
    await removeDocument(admin, document.id);
    throw err;
  }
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

  const existing = unwrap(
    await supabase
      .from('projects')
      .select('id')
      .eq('name', name)
      .eq('created_by', user.id),
    'check for an existing project'
  );

  const project = existing[0] || (await createProject(supabase, name));

  const linked = unwrap(
    await supabase
      .from('project_documents')
      .select('document:documents(name)')
      .eq('project_id', project.id),
    'list project documents'
  ).map(({ document }) => document?.name);

  const files = fs
    .readdirSync(DOCUMENTS_DIR)
    .filter((file) => CONTENT_TYPES[path.extname(file)])
    .filter((file) => !linked.includes(file));

  if (files.length === 0) {
    console.info(`Project "${name}" already has every sample document`);
    return;
  }

  for (const file of files) {
    await addDocument(supabase, admin, project.id, file);
  }

  console.info(`Added to project "${name}" (${project.id}):`);
  files.forEach((file) => console.info(`  ${file}`));
};

const options = commandLineArgs([
  { name: 'name', alias: 'n', type: String, defaultValue: 'Sample Project' },
]);

main(options).catch((err) => {
  process.exitCode = 1;
  console.error(err.message);
});
