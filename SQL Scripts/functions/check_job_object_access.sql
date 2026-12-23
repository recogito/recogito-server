CREATE OR REPLACE FUNCTION public.check_job_object_access(_user_id uuid, _object_name text, _operation operation_types)
    RETURNS boolean
    LANGUAGE plpgsql
    STABLE
    SECURITY DEFINER
    SET search_path = ''
AS $$
DECLARE
    _job_id text = split_part(_object_name, '/', 1);
BEGIN
    -- prevent error on cast to ::uuid by checking with regex first
    IF _job_id !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN
        RETURN FALSE;
    END IF;

    IF NOT public.check_action_policy_organization(_user_id, 'jobs', _operation) THEN
        RETURN FALSE;
    END IF;

    IF _operation = 'SELECT' THEN
        RETURN EXISTS(SELECT 1 FROM public.jobs j WHERE j.id = _job_id::uuid);
    END IF;

    RETURN EXISTS(SELECT 1 FROM public.jobs j WHERE j.id = _job_id::uuid AND j.created_by = _user_id);
END
$$;
