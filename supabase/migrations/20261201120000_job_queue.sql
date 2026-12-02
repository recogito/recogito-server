-- Proof of concept: run import/export jobs on Supabase Queues (pgmq) + an Edge
-- Function worker (supabase/functions/process-job) instead of Trigger.dev.
--
-- Flow:
--   1. The client creates a jobs row (as today), then calls enqueue_job().
--   2. enqueue_job() puts {job_id} on the "jobs" queue and kicks the worker.
--   3. The worker leases a message, runs job steps until its time budget is
--      spent, saving job_step/job_cursor after each step. Unfinished jobs go
--      back on the queue and are picked up by the next kick.
--   4. A pg_cron job kicks the worker every 15s while the queue has visible
--      messages, so crashed or timed-out invocations are retried from the
--      saved cursor once their lease expires.
--
-- The worker URL lives in Vault so the same migration works on supabase.com
-- and self-hosted installs. create-default-groups.js sets it through
-- set_job_worker_url() on deploy; seed.sql sets it for local development.

create extension if not exists pgmq;
create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron;

do $$
begin
  if not exists (select 1 from pgmq.list_queues() where queue_name = 'jobs') then
    perform pgmq.create('jobs');
  end if;
end $$;

alter table public.jobs
  add column if not exists job_params jsonb not null default '{}'::jsonb,
  add column if not exists job_step text,
  add column if not exists job_cursor jsonb not null default '{}'::jsonb,
  add column if not exists job_error text,
  -- Consecutive worker invocations that started a step without finishing one
  add column if not exists job_stalls integer not null default 0;

-- Kick the worker. pg_net requests are sent after the calling transaction
-- commits, so this is safe to call from inside enqueue_job().
create or replace function public.invoke_job_worker()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  _url text;
begin
  select decrypted_secret into _url
    from vault.decrypted_secrets
   where name = 'job_worker_url';

  if _url is null then
    raise warning 'job_worker_url is not set in vault; job worker not invoked';
    return;
  end if;

  perform net.http_post(
    url := _url,
    body := '{}'::jsonb,
    headers := jsonb_build_object('Content-Type', 'application/json'),
    timeout_milliseconds := 1000
  );
end;
$$;

revoke execute on function public.invoke_job_worker() from public, anon, authenticated;

-- Create or update the worker URL in Vault. Called by create-default-groups.js
-- with the service key, so deploys need no manual SQL.
create or replace function public.set_job_worker_url(_url text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  _id uuid;
begin
  if _url is null or _url = '' then
    raise exception 'job worker url must not be empty';
  end if;

  select id into _id from vault.secrets where name = 'job_worker_url';

  if _id is null then
    perform vault.create_secret(_url, 'job_worker_url');
  else
    perform vault.update_secret(_id, _url);
  end if;
end;
$$;

revoke execute on function public.set_job_worker_url(text) from public, anon, authenticated;
grant execute on function public.set_job_worker_url(text) to service_role;

-- Called by the client after creating (and for imports, uploading) a job.
create or replace function public.enqueue_job(_job_id uuid, _params jsonb default '{}'::jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  _job public.jobs;
begin
  -- Same rule as the old /api/run-job route: org admins only
  if not public.is_admin_organization(auth.uid()) then
    return false;
  end if;

  select * into _job from public.jobs where id = _job_id;

  if _job.id is null or _job.created_by is distinct from auth.uid() then
    return false;
  end if;

  if _job.job_status <> 'INITIALIZING' then
    -- already queued
    return false;
  end if;

  update public.jobs
     set job_params = coalesce(_params, '{}'::jsonb),
         job_step = null,
         job_cursor = '{}'::jsonb,
         job_error = null,
         job_stalls = 0
   where id = _job_id;

  perform pgmq.send('jobs', jsonb_build_object('job_id', _job_id));
  perform public.invoke_job_worker();

  return true;
end;
$$;

revoke execute on function public.enqueue_job(uuid, jsonb) from public, anon;
grant execute on function public.enqueue_job(uuid, jsonb) to authenticated;

-- Queue access for the worker. pgmq isn't exposed through PostgREST, so the
-- worker (service role) goes through these wrappers.
create or replace function public.job_queue_read(_vt integer)
returns table (msg_id bigint, read_ct integer, message jsonb)
language sql
security definer
set search_path = ''
as $$
  select msg_id, read_ct, message from pgmq.read('jobs', _vt, 1);
$$;

create or replace function public.job_queue_archive(_msg_id bigint)
returns boolean
language sql
security definer
set search_path = ''
as $$
  select pgmq.archive('jobs', _msg_id);
$$;

-- Make a leased message visible again after _delay seconds
create or replace function public.job_queue_release(_msg_id bigint, _delay integer default 0)
returns void
language sql
security definer
set search_path = ''
as $$
  select pgmq.set_vt('jobs', _msg_id, _delay);
$$;

revoke execute on function public.job_queue_read(integer) from public, anon, authenticated;
revoke execute on function public.job_queue_archive(bigint) from public, anon, authenticated;
revoke execute on function public.job_queue_release(bigint, integer) from public, anon, authenticated;
grant execute on function public.job_queue_read(integer) to service_role;
grant execute on function public.job_queue_archive(bigint) to service_role;
grant execute on function public.job_queue_release(bigint, integer) to service_role;

-- The ETL RPCs authorize with auth.uid() and use it to make the importing
-- user a project admin. The worker runs as the service role, so this wrapper
-- runs them as the job's creator. It also advances job_step in the same
-- transaction, so a step that committed is never re-run after a crash.
create or replace function recogito_etl.run_import_rpc(
  _job_id uuid,
  _rpc text,
  _import_id uuid,
  _next_step text
)
returns boolean
language plpgsql
security definer
set search_path = recogito_etl, public
as $$
declare
  _uid uuid;
  _ok boolean;
begin
  select created_by into _uid from public.jobs where id = _job_id;

  if _uid is null then
    raise exception 'Job % not found', _job_id;
  end if;

  perform set_config('request.jwt.claim.sub', _uid::text, true);
  perform set_config(
    'request.jwt.claims',
    jsonb_build_object('sub', _uid, 'role', 'authenticated')::text,
    true
  );

  if _rpc = 'transform' then
    _ok := recogito_etl.transform_rpc(_import_id);
  elsif _rpc = 'load' then
    _ok := recogito_etl.load_rpc(_import_id);
  else
    raise exception 'Unknown import rpc: %', _rpc;
  end if;

  if not coalesce(_ok, false) then
    raise exception 'Import % rejected: user % is not an organization admin', _rpc, _uid;
  end if;

  update public.jobs set job_step = _next_step where id = _job_id;

  return true;
end;
$$;

revoke execute on function recogito_etl.run_import_rpc(uuid, text, uuid, text) from public, anon, authenticated;
grant execute on function recogito_etl.run_import_rpc(uuid, text, uuid, text) to service_role;

-- Fallback heartbeat: only calls the worker when there is work it can lease
create or replace function public.kick_job_worker_if_pending()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from pgmq.q_jobs where vt <= now()) then
    perform public.invoke_job_worker();
  end if;
end;
$$;

revoke execute on function public.kick_job_worker_if_pending() from public, anon, authenticated;

select cron.schedule(
  'kick-job-worker',
  '15 seconds',
  $$select public.kick_job_worker_if_pending()$$
);
