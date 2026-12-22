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

const main = async ({ name }) => {
  // This signs in with a test account, so never run it against a real server
  if (!LOCAL_HOSTS.includes(new URL(process.env.SUPABASE_HOST).hostname)) {
    throw new Error(
      'SUPABASE_HOST is not local, refusing to create sample data'
    );
  }

  const supabase = createClient(
    process.env.SUPABASE_HOST,
    process.env.SUPABASE_SERVICE_KEY,
    { auth: { persistSession: false } }
  );

  // Once signed in, requests run as the professor rather than the service role
  unwrap(
    await supabase.auth.signInWithPassword({
      email: 'professor@example.com',
      password: process.env.PROFESSOR_PW,
    }),
    'sign in as professor@example.com'
  );

  const existing = unwrap(
    await supabase.from('projects').select('id').eq('name', name),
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

  const documentIds = [];

  for (const file of files) {
    const contentType = CONTENT_TYPES[path.extname(file)];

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

    // The client looks files up by document id
    unwrap(
      await supabase.storage
        .from('documents')
        .upload(document.id, fs.readFileSync(path.join(DOCUMENTS_DIR, file)), {
          contentType,
        }),
      `upload ${file}`
    );

    documentIds.push(document.id);
  }

  unwrap(
    await supabase.rpc('add_documents_to_project_rpc', {
      _project_id: project.id,
      _document_ids: documentIds,
    }),
    'add documents to project'
  );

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
