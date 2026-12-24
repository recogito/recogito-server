// Job worker: drains the "jobs" pgmq queue (see migration 20261201120000_job_queue).
//
// Invoked by pg_net, from enqueue_job() and from a pg_cron heartbeat. The call
// is only a "go look at the queue" signal and carries no data, so the function
// doesn't require a JWT (verify_jwt = false in config.toml): a stray call can
// only make it process jobs that were already queued.
//
// It responds immediately and works in the background. It runs job steps until
// its time budget is spent, saving job_step/job_cursor after each one, then
// hands any unfinished job back to the queue. If an invocation is killed
// mid-step, the message lease expires and the next invocation retries from the
// last saved step.

import {
  type Context,
  createContext,
  type Job,
  type JobState,
  type StepRunner,
} from './context.ts';
import { EXPORT_FRESH_STEPS, runExportStep } from './exportProject.ts';
import { runImportStep } from './importProject.ts';

// Provided by the Supabase edge runtime
declare const EdgeRuntime: {
  waitUntil: (promise: Promise<unknown>) => void;
};

// Stay well under the platform wall-clock limit (150s on supabase.com free,
// 400s paid; configurable when self-hosting).
const BUDGET_MS = Number(Deno.env.get('JOB_WORKER_BUDGET_MS') ?? 100_000);
// How long a message stays hidden from other workers. Must exceed the
// platform wall-clock limit, or a slow step could be picked up twice.
const LEASE_SECONDS = Number(Deno.env.get('JOB_WORKER_LEASE_SECONDS') ?? 450);
// A job that starts this many invocations in a row without finishing a step
// is treated as stuck. Only invocations that make no progress count, so a
// long job can yield and resume as many times as it needs.
const MAX_STALLS = Number(Deno.env.get('JOB_WORKER_MAX_STALLS') ?? 5);
// Some steps can't be split and need a whole invocation's wall clock. They
// only start if the invocation is at most this old; otherwise the job is
// handed to a fresh invocation.
const FRESH_WINDOW_MS = Number(
  Deno.env.get('JOB_WORKER_FRESH_WINDOW_MS') ?? 10_000
);

interface Runner {
  run: StepRunner;
  /** Steps that must start at the beginning of an invocation */
  freshSteps?: ReadonlySet<string>;
}

const RUNNERS: Record<Job['job_type'], Runner> = {
  IMPORT: { run: runImportStep },
  EXPORT: { run: runExportStep, freshSteps: EXPORT_FRESH_STEPS },
};

interface Message {
  msg_id: number;
  read_ct: number;
  message: { job_id: string };
}

interface Clock {
  elapsed: () => number;
  timeLeft: () => number;
}

const updateJob = async (
  ctx: Context,
  id: string,
  values: Partial<Job> & { job_error?: string | null }
) => {
  const { error } = await ctx.supabase.from('jobs').update(values).eq('id', id);
  if (error) throw new Error(`Error updating job ${id}: ${error.message}`);
};

const archive = (ctx: Context, msgId: number) =>
  ctx.supabase.rpc('job_queue_archive', { _msg_id: msgId });

/** Make the message visible again right away */
const release = (ctx: Context, msgId: number) =>
  ctx.supabase.rpc('job_queue_release', { _msg_id: msgId, _delay: 0 });

/** Returns true if the job was handed back to the queue unfinished */
const processMessage = async (msg: Message, clock: Clock): Promise<boolean> => {
  const jobId = msg.message?.job_id;
  const ctx = createContext(jobId);

  const { data: job, error } = await ctx.supabase
    .from('jobs')
    .select()
    .eq('id', jobId)
    .maybeSingle<Job>();

  if (error) throw new Error(`Error reading job ${jobId}: ${error.message}`);

  if (!job || job.job_status === 'COMPLETE' || job.job_status === 'ERROR') {
    await archive(ctx, msg.msg_id);
    return false;
  }

  const { run, freshSteps } = RUNNERS[job.job_type];
  const needsFresh = (step: string | null) =>
    step !== null && !!freshSteps?.has(step);
  let state: JobState = { step: job.job_step, cursor: job.job_cursor || {} };

  // Hand back without counting a stall: no step was attempted
  if (
    clock.timeLeft() <= 0 ||
    (needsFresh(state.step) && clock.elapsed() > FRESH_WINDOW_MS)
  ) {
    ctx.log(`Deferring step ${state.step ?? 'start'} to a fresh invocation`);
    await release(ctx, msg.msg_id);
    return true;
  }

  const stalls = job.job_stalls ?? 0;
  if (stalls >= MAX_STALLS) {
    ctx.log(`Giving up after ${stalls} attempts without progress`);
    await updateJob(ctx, job.id, {
      job_status: 'ERROR',
      job_error: `Job made no progress in ${stalls} attempts (stuck at step: ${job.job_step ?? 'start'})`,
    });
    await archive(ctx, msg.msg_id);
    return false;
  }

  // Counted before the step runs, so an invocation killed mid-step still
  // counts. Reset to 0 whenever a step finishes.
  await updateJob(ctx, job.id, {
    job_status: 'PROCESSING',
    job_stalls: stalls + 1,
  });

  try {
    // Always run at least one step (time was checked above)
    for (;;) {
      ctx.log(`Running step ${state.step ?? 'start'}`);
      state = await run(ctx, job, state);

      if (state.step === null) {
        await updateJob(ctx, job.id, {
          job_status: 'COMPLETE',
          job_step: null,
          job_cursor: {},
          job_stalls: 0,
        });
        await archive(ctx, msg.msg_id);
        return false;
      }

      await updateJob(ctx, job.id, {
        job_step: state.step,
        job_cursor: state.cursor,
        job_stalls: 0,
      });

      if (clock.timeLeft() <= 0 || needsFresh(state.step)) break;
    }
  } catch (e) {
    // Errors thrown by a step are deterministic (bad archive, failed insert...)
    // so fail the job rather than retry, matching Trigger's maxAttempts: 1.
    const message = (e as Error).message;
    ctx.log(`Failed at step ${state.step ?? 'start'}: ${message}`);
    await updateJob(ctx, job.id, { job_status: 'ERROR', job_error: message });
    await archive(ctx, msg.msg_id);
    return false;
  }

  ctx.log(`Yielding at step ${state.step}`);
  await release(ctx, msg.msg_id);
  return true;
};

const drainQueue = async () => {
  const started = Date.now();
  const clock: Clock = {
    elapsed: () => Date.now() - started,
    timeLeft: () => BUDGET_MS - (Date.now() - started),
  };
  const ctx = createContext();

  let yielded = false;

  // A yielded message is visible again at once, so stop after a yield rather
  // than read it straight back; the hand-off below picks it up.
  while (!yielded && clock.timeLeft() > 0) {
    const { data, error } = await ctx.supabase.rpc('job_queue_read', {
      _vt: LEASE_SECONDS,
    });
    if (error) {
      console.error(`Error reading job queue: ${error.message}`);
      return;
    }

    const msg = (data as Message[] | null)?.[0];
    if (!msg) break;

    try {
      yielded = await processMessage(msg, clock);
    } catch (e) {
      // Infrastructure error (DB unreachable etc.): leave the message leased so
      // it is retried when the lease expires.
      console.error(
        `Error processing message ${msg.msg_id}: ${(e as Error).message}`
      );
    }
  }

  // Hand off to a fresh invocation instead of waiting for the cron heartbeat
  if (yielded) {
    const { error } = await ctx.supabase.rpc('invoke_job_worker');
    if (error) console.error(`Error re-invoking worker: ${error.message}`);
  }
};

Deno.serve((req) => {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  EdgeRuntime.waitUntil(drainQueue());

  return new Response(JSON.stringify({ accepted: true }), {
    status: 202,
    headers: { 'Content-Type': 'application/json' },
  });
});
