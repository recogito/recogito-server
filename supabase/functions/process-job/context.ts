import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2';

export interface Job {
  id: string;
  job_type: 'IMPORT' | 'EXPORT';
  job_status: 'INITIALIZING' | 'PROCESSING' | 'COMPLETE' | 'ERROR';
  job_params: Record<string, unknown>;
  job_step: string | null;
  job_cursor: Record<string, any>;
  job_stalls: number;
  created_by: string;
}

/** Where a job is up to. `step: null` on a result means the job is finished. */
export interface JobState {
  step: string | null;
  cursor: Record<string, any>;
}

export interface Context {
  supabase: SupabaseClient;
  supabaseUrl: string;
  serviceKey: string;
  log: (msg: string) => void;
}

/** Runs one bounded unit of work and returns the state to resume from. */
export type StepRunner = (
  ctx: Context,
  job: Job,
  state: JobState
) => Promise<JobState>;

export const createContext = (jobId?: string): Context => {
  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

  return {
    supabaseUrl,
    serviceKey,
    supabase: createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    }),
    log: (msg) => console.log(jobId ? `[job ${jobId}] ${msg}` : msg),
  };
};

export const storageHeaders = (ctx: Context) => ({
  Authorization: `Bearer ${ctx.serviceKey}`,
  apikey: ctx.serviceKey,
});

/** Direct object URL, read with the service key (no signed URL needed). */
export const storageObjectUrl = (ctx: Context, bucket: string, path: string) =>
  `${ctx.supabaseUrl}/storage/v1/object/authenticated/${bucket}/${path}`;
