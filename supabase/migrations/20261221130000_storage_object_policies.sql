CREATE OR REPLACE FUNCTION public.check_document_object_access(_user_id uuid, _object_name text, _operation operation_types)
    RETURNS boolean
    LANGUAGE plpgsql
    STABLE
    SECURITY DEFINER
    SET search_path = ''
AS $$
DECLARE
    _doc public.documents;
    _org_ok boolean;
BEGIN
    -- prevent error on cast to ::uuid by checking with regex first
    IF _object_name !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN
        RETURN FALSE;
    END IF;

    SELECT * INTO _doc FROM public.documents d WHERE d.id = _object_name::uuid;

    IF NOT FOUND THEN
        RETURN FALSE;
    END IF;

    _org_ok = (_doc.is_private = FALSE OR _doc.created_by = _user_id OR public.is_admin_organization(_user_id))
        AND public.check_action_policy_organization(_user_id, 'documents', _operation);

    IF _operation = 'SELECT' THEN
        RETURN _doc.is_archived IS FALSE AND (
            _org_ok OR
            public.check_action_policy_project_from_document(_user_id, 'documents', 'SELECT', _doc.id) OR
            public.check_action_policy_layer_from_document(_user_id, 'documents', 'SELECT', _doc.id));
    ELSIF _operation = 'INSERT' THEN
        RETURN (_org_ok AND (_doc.collection_id IS NULL OR public.is_admin_organization(_user_id))) OR
            public.check_action_policy_project_from_document(_user_id, 'documents', 'INSERT', _doc.id) OR
            public.check_action_policy_layer_from_document(_user_id, 'documents', 'INSERT', _doc.id);
    ELSIF _operation = 'UPDATE' THEN
        RETURN (_org_ok AND (_doc.collection_id IS NULL OR public.is_admin_organization(_user_id))) OR
            ((_doc.is_private = FALSE OR _doc.created_by = _user_id) AND
             (_doc.collection_id IS NULL OR public.is_admin_organization(_user_id)) AND
             public.check_action_policy_project_from_document(_user_id, 'documents', 'UPDATE', _doc.id));
    ELSIF _operation = 'DELETE' THEN
        RETURN (_org_ok AND (_doc.collection_id IS NULL OR public.is_admin_organization(_user_id))) OR
            public.check_action_policy_project_from_document(_user_id, 'documents', 'DELETE', _doc.id);
    END IF;

    RETURN FALSE;
END
$$;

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

DROP POLICY IF EXISTS "Users with correct policies can SELECT on objects" ON storage.objects;

CREATE POLICY "Users with correct policies can SELECT on objects" ON storage.objects FOR SELECT TO authenticated
    USING (
        (bucket_id = 'documents' AND public.check_document_object_access(auth.uid(), name, 'SELECT')) OR
        (bucket_id = 'jobs' AND public.check_job_object_access(auth.uid(), name, 'SELECT'))
    );

DROP POLICY IF EXISTS "Users with correct policies can INSERT on objects" ON storage.objects;

CREATE POLICY "Users with correct policies can INSERT on objects" ON storage.objects FOR INSERT TO authenticated
    WITH CHECK (
        (bucket_id = 'documents' AND public.check_document_object_access(auth.uid(), name, 'INSERT')) OR
        (bucket_id = 'jobs' AND public.check_job_object_access(auth.uid(), name, 'INSERT'))
    );

DROP POLICY IF EXISTS "Users with correct policies can UPDATE on objects" ON storage.objects;

CREATE POLICY "Users with correct policies can UPDATE on objects" ON storage.objects FOR UPDATE TO authenticated
    USING (
        (bucket_id = 'documents' AND public.check_document_object_access(auth.uid(), name, 'UPDATE')) OR
        (bucket_id = 'jobs' AND public.check_job_object_access(auth.uid(), name, 'UPDATE'))
    )
    WITH CHECK (
        (bucket_id = 'documents' AND public.check_document_object_access(auth.uid(), name, 'UPDATE')) OR
        (bucket_id = 'jobs' AND public.check_job_object_access(auth.uid(), name, 'UPDATE'))
    );

DROP POLICY IF EXISTS "Users with correct policies can DELETE on objects" ON storage.objects;

CREATE POLICY "Users with correct policies can DELETE on objects" ON storage.objects FOR DELETE TO authenticated
    USING (
        (bucket_id = 'documents' AND public.check_document_object_access(auth.uid(), name, 'DELETE')) OR
        (bucket_id = 'jobs' AND public.check_job_object_access(auth.uid(), name, 'DELETE'))
    );

DO $$
DECLARE
    _open text;
BEGIN
    SELECT string_agg(format('%I', policyname), ', ')
    INTO _open
    FROM pg_policies
    WHERE schemaname = 'storage'
      AND tablename = 'objects'
      AND roles && ARRAY['authenticated', 'anon', 'public']::name[]
      AND (qual = 'true' OR with_check = 'true');

    IF _open IS NOT NULL THEN
        RAISE EXCEPTION 'Open RLS policies remain on storage.objects: %', _open;
    END IF;
END
$$;
