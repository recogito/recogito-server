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
