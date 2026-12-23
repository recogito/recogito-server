-- Improved access security for RPCs:
--   get_library_documents_rpc: check against auth.uid() rather than _user_id param
--   copy_documents_to_collection_rpc: org admins only
--   add_documents_to_project_rpc: only documents that the user has permissions to read
--   add_documents_to_context_rpc: only documents in the project

CREATE OR REPLACE FUNCTION public.get_library_documents_rpc(_collection_id uuid, _user_id uuid, _is_mine boolean DEFAULT false, _search text DEFAULT ''::text, _limit integer DEFAULT 50, _offset integer DEFAULT 0, _sort_by text DEFAULT 'name'::text, _sort_dir text DEFAULT 'asc'::text)
 RETURNS TABLE(id uuid, name character varying, content_type text, created_at timestamp with time zone, created_by uuid, is_private boolean, collection_id uuid, collection_document_id text, revision_number integer, meta_data json, is_document_group boolean, document_group_id uuid)
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
DECLARE
    _scope text;
    _filters text;
    _latest text;
    _segment text;
    _groups text := '';
    _page text;
    _sort_col text := CASE WHEN _sort_by = 'author' THEN 'author' ELSE 'name' END;
    _sort_order text := CASE WHEN _sort_dir = 'desc' THEN 'DESC' ELSE 'ASC' END;
    _blank_first text := CASE WHEN _sort_dir = 'desc' THEN 'IS NULL' ELSE '= ''''' END;
    _blank_second text := CASE WHEN _sort_dir = 'desc' THEN '= ''''' ELSE 'IS NULL' END;
    _caller_id uuid := auth.uid();
BEGIN
    -- same org-level check as the documents SELECT policy
    IF _caller_id IS NULL
        OR NOT check_action_policy_organization(_caller_id, 'documents', 'SELECT')
    THEN
        RETURN;
    END IF;

    IF _collection_id IS NOT NULL THEN
        -- collection documents
        _scope := '%1$I.collection_id = $1';
        -- private collection documents: admins and creators only
        IF NOT is_admin_organization(_caller_id) THEN
            _scope := _scope || ' AND (%1$I.is_private = false OR %1$I.created_by = $2)';
        END IF;
    ELSIF _is_mine THEN
        -- my documents
        _scope := '%1$I.collection_id IS NULL AND %1$I.created_by = $2';
    ELSE
        -- all public documents
        _scope := '%1$I.collection_id IS NULL AND %1$I.is_private = false';
    END IF;

    _filters := 'doc.is_archived = false AND ' || format(_scope, 'doc');

    -- choose the latest revision (revision_number DESC NULLS LAST, created_at DESC, id DESC)
    _latest := format($f$
        NOT EXISTS (
            SELECT 1
            FROM documents newer
            WHERE newer.is_archived = false
                AND %s
                AND newer.collection_document_id = doc.collection_document_id
                AND newer.id <> doc.id
                AND (
                    (newer.revision_number IS NOT NULL AND doc.revision_number IS NULL)
                    OR newer.revision_number > doc.revision_number
                    OR (
                        newer.revision_number IS NOT DISTINCT FROM doc.revision_number
                        AND (newer.created_at, newer.id) > (doc.created_at, doc.id)
                    )
                )
        )
    $f$, format(_scope, 'newer'));

    IF _search <> '' THEN
        -- search (will use trigram): sort the matches, sorting nulls and empty strings last
        _page := format($p$
            SELECT doc.id, doc.%1$I::text AS sort_key, (doc.%1$I IS NULL OR doc.%1$I = '')::int AS grp
            FROM documents doc
            WHERE %2$s
                AND (doc.name ILIKE '%%' || $3 || '%%' OR doc.author ILIKE '%%' || $3 || '%%')
                AND %3$s
            ORDER BY grp, doc.%1$I %4$s, doc.id ASC
            LIMIT $4 OFFSET $5
        $p$, _sort_col, _filters, _latest, _sort_order);
    ELSE
        -- one query per group (named, blank_first, blank_second), as a format() template:
        -- %1$s = condition on the sort column, %2$s = order, %3$s = limit
        _segment := format($s$
            SELECT doc.id, doc.%1$I::text AS sort_key
            FROM documents doc
            WHERE %2$s AND %3$s AND %%1$s
            ORDER BY %%2$s
            LIMIT %%3$s
        $s$, _sort_col, replace(_filters, '%', '%%'), replace(_latest, '%', '%%'));

        _groups := format($g$
            named AS MATERIALIZED (%1$s),
            -- empty/null sort values: each group is only read if the page reaches it
            blank_first AS MATERIALIZED (%2$s),
            blank_second AS (%3$s),
        $g$,
            -- `> ''` (rather than `<> ''`) lets the index skip empty and null values
            format(_segment, format('doc.%I > %L', _sort_col, ''), format('doc.%I %s, doc.id ASC', _sort_col, _sort_order), '$4 + $5'),
            format(_segment, format('doc.%I %s', _sort_col, _blank_first), 'doc.id ASC',
                'greatest($4 + $5 - (SELECT count(*) FROM named), 0)'),
            format(_segment, format('doc.%I %s', _sort_col, _blank_second), 'doc.id ASC',
                'greatest($4 + $5 - (SELECT count(*) FROM named) - (SELECT count(*) FROM blank_first), 0)'));

        _page := format($p$
            SELECT p.id, p.sort_key, p.grp
            FROM (
                SELECT named.id, named.sort_key, 0 AS grp FROM named
                UNION ALL
                SELECT blank_first.id, blank_first.sort_key, 1 AS grp FROM blank_first
                UNION ALL
                SELECT blank_second.id, blank_second.sort_key, 2 AS grp FROM blank_second
            ) p
            ORDER BY p.grp, p.sort_key %s, p.id ASC
            LIMIT $4 OFFSET $5
        $p$, _sort_order);
    END IF;

    -- fetch the full rows for the page only
    RETURN QUERY EXECUTE format($q$
        WITH %1$s
        page AS (%2$s)
        SELECT
            d.id, d.name, d.content_type::text, d.created_at, d.created_by, d.is_private,
            d.collection_id, d.collection_document_id, d.revision_number, d.meta_data,
            d.is_document_group, d.document_group_id
        FROM page
        JOIN documents d ON d.id = page.id
        ORDER BY page.grp, page.sort_key %3$s, page.id ASC
    $q$, _groups, _page, _sort_order)
    USING _collection_id, _caller_id, _search, _limit, _offset;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.copy_documents_to_collection_rpc(_collection_id uuid, _document_ids uuid[])
 RETURNS TABLE(original_document_id uuid, id uuid, collection_id uuid, name character varying, bucket_id text, content_type content_types_type, collection_metadata json)
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
DECLARE
    _caller_id uuid := auth.uid();
BEGIN
    -- same as the documents INSERT policy for collection documents
    IF _caller_id IS NULL
        OR NOT is_admin_organization(_caller_id)
        OR NOT check_action_policy_organization(_caller_id, 'documents', 'INSERT')
    THEN
        RAISE EXCEPTION 'not allowed to copy documents into collection %', _collection_id
            USING ERRCODE = '42501';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM public.collections c
        WHERE c.id = _collection_id AND c.is_archived IS FALSE
    ) THEN
        RAISE EXCEPTION 'collection % not found', _collection_id
            USING ERRCODE = 'P0002';
    END IF;

    RETURN QUERY
    WITH original_documents AS (
        SELECT
            documents.id AS original_document_id,
            -- generate new document id per document
            gen_random_uuid() AS new_id,
            documents.name,
            documents.bucket_id,
            documents.content_type,
            documents.meta_data,
            -- generate new collection-document-id per document (should not use new_id)
            json_build_object(
                'revision_number', 1,
                'document_id', _collection_id::text || '_' || gen_random_uuid()::text
            ) as new_collection_metadata
        FROM documents
        WHERE documents.id = ANY(_document_ids)
            AND documents.is_archived IS FALSE
            AND check_action_policy_organization(_caller_id, 'documents', 'SELECT')
    ),
    new_documents AS (
        INSERT INTO documents (
            id,
            name,
            bucket_id,
            content_type,
            meta_data,
            collection_id,
            is_private,
            collection_metadata
        )
        SELECT
            od.new_id,
            od.name,
            od.bucket_id,
            od.content_type,
            od.meta_data,
            _collection_id,
            FALSE,
            od.new_collection_metadata
        FROM original_documents od
    )
    SELECT
        od.original_document_id,
        od.new_id,
        _collection_id,
        od.name,
        od.bucket_id,
        od.content_type,
        od.new_collection_metadata
    FROM original_documents od;
END
$function$
;

CREATE OR REPLACE FUNCTION public.add_documents_to_project_rpc(_project_id uuid, _document_ids uuid[])
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
DECLARE
    _context_id uuid;
    _layer_id uuid;
    _document_id uuid;
    _archived_ids text;
    _unreadable_ids text;
BEGIN
    -- Check project policy that project documents can be updated by this user
    IF NOT (check_action_policy_organization(auth.uid(), 'project_documents', 'UPDATE') 
        OR check_action_policy_project(auth.uid(), 'project_documents', 'UPDATE', _project_id)) 
    THEN
        RETURN FALSE;
    END IF; 

    -- Refuse to link an archived document. RLS hides it from the client, so the
    -- project page would receive a null document for a link row it can see.
    SELECT string_agg(d.id::text, ', ') INTO _archived_ids
      FROM public.documents d
      WHERE d.id = ANY(_document_ids) AND d.is_archived IS TRUE;

    IF _archived_ids IS NOT NULL THEN
        RAISE EXCEPTION 'cannot add archived document(s) to project %: %', _project_id, _archived_ids;
    END IF;

    -- Refuse documents that the caller can't read (documents SELECT policy)
    SELECT string_agg(d.id::text, ', ') INTO _unreadable_ids
      FROM public.documents d
      WHERE d.id = ANY(_document_ids)
        AND NOT (
            (
                (d.is_private = false OR d.created_by = auth.uid() OR is_admin_organization(auth.uid()))
                AND check_action_policy_organization(auth.uid(), 'documents', 'SELECT')
            )
            OR check_action_policy_project_from_document(auth.uid(), 'documents', 'SELECT', d.id)
            OR check_action_policy_layer_from_document(auth.uid(), 'documents', 'SELECT', d.id)
        );

    IF _unreadable_ids IS NOT NULL THEN
        RAISE EXCEPTION 'not allowed to add document(s) to project %: %', _project_id, _unreadable_ids
            USING ERRCODE = '42501';
    END IF;

    -- Find the default context for this project  
    SELECT c.id INTO _context_id FROM public.contexts c 
      WHERE c.project_id = _project_id AND c.is_project_default IS TRUE;

    -- Didn't find the default context for this project
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Default context not found for project % ', _project_id;
    END IF; 

    -- Iterate through the document ids and add to project_documents and context_documents for the default context
    FOREACH _document_id IN ARRAY _document_ids 
    LOOP
        IF EXISTS(SELECT * FROM public.project_documents pd WHERE pd.document_id = _document_id AND pd.project_id = _project_id AND pd.is_archived IS TRUE)
            THEN
            -- For now we will unarchive the project_document and the context_documents 
            -- associated with the document. This will restore and make visible any project annotations, etc
            
            -- Unarchive the project_documents record
            UPDATE public.project_documents pd 
            SET is_archived = FALSE 
            WHERE pd.document_id = _document_id AND pd.project_id = _project_id;
            
            -- Unarchive the document in the contexts of THIS project that contain it.
            -- Without the context filter this reached into every other project's
            -- contexts as well.
            UPDATE public.context_documents cd
              SET is_archived = FALSE 
              WHERE cd.document_id = _document_id
                AND cd.context_id IN (SELECT c.id FROM public.contexts c WHERE c.project_id = _project_id);
        ELSE
            -- Add the document to project_documents
            INSERT INTO public.project_documents 
                (created_by, created_at, project_id, document_id)
                VALUES (auth.uid(), NOW(), _project_id, _document_id);
            
            -- Add a context_document record to the default context
            INSERT INTO public.context_documents
                (created_by, created_at, context_id, document_id)
                VALUES (auth.uid(), NOW(), _context_id, _document_id)
            ON CONFLICT (context_id, document_id) DO UPDATE
                SET is_archived = FALSE,
                    updated_at  = NOW(),
                    updated_by  = auth.uid();

            -- Add the default layer
            _layer_id = extensions.uuid_generate_v4();

            INSERT INTO public.layers 
                (id, document_id, project_id)
                VALUES (_layer_id, _document_id, _project_id);

            -- Add the layer_context
            INSERT INTO public.layer_contexts
                (layer_id, context_id, is_active_layer)
                VALUES (_layer_id, _context_id, TRUE);
        END IF;
    END LOOP;

    RETURN TRUE;
END
$function$
;

CREATE OR REPLACE FUNCTION public.add_documents_to_context_rpc(_context_id uuid, _document_ids uuid[])
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
DECLARE
    _project_id uuid;
    _layer_id uuid;
    _document_id uuid;
    _restored_count int;
    _archived_ids text;
    _outside_ids text;
BEGIN
    -- Find the project for this context  
    SELECT p.id INTO _project_id FROM public.projects p 
      INNER JOIN public.contexts c ON c.id = _context_id 
      WHERE p.id = c.project_id;

    -- Didn't find the project for this context
    IF NOT FOUND THEN
        RAISE EXCEPTION 'project not found for context % ', _context_id;
    END IF;

    -- Check project policy that contexts can be updated by this user
    IF NOT (check_action_policy_organization(auth.uid(), 'contexts', 'UPDATE') 
        OR check_action_policy_project(auth.uid(), 'contexts', 'UPDATE', _project_id)) 
    THEN
        RETURN FALSE;
    END IF;  

    -- Refuse to link an archived document, for the same reason as
    -- add_documents_to_project_rpc: the SELECT policy on context_documents only
    -- checks the link row, so the client would see a link to a hidden document.
    SELECT string_agg(d.id::text, ', ') INTO _archived_ids
      FROM public.documents d
      WHERE d.id = ANY(_document_ids) AND d.is_archived IS TRUE;

    IF _archived_ids IS NOT NULL THEN
        RAISE EXCEPTION 'cannot add archived document(s) to context %: %', _context_id, _archived_ids;
    END IF;

    -- Refuse documents that aren't in the project
    SELECT string_agg(ids.id::text, ', ') INTO _outside_ids
      FROM unnest(_document_ids) AS ids(id)
      WHERE NOT EXISTS (
          SELECT 1 FROM public.project_documents pd
          WHERE pd.project_id = _project_id
            AND pd.document_id = ids.id
            AND pd.is_archived IS FALSE
      );

    IF _outside_ids IS NOT NULL THEN
        RAISE EXCEPTION 'document(s) not in project %: %', _project_id, _outside_ids
            USING ERRCODE = '42501';
    END IF;

    -- Iterate through the document ids
    FOREACH _document_id IN ARRAY _document_ids 
    LOOP
        -- Add a context_document record. archive_context_documents_rpc only soft
        -- deletes, and (context_id, document_id) is unique, so a document that was
        -- removed and is now being added back still has a row here. Un-archive it
        -- rather than failing on the constraint.
        INSERT INTO public.context_documents
            (created_by, created_at, context_id, document_id)
            VALUES (auth.uid(), NOW(), _context_id, _document_id)
        ON CONFLICT (context_id, document_id) DO UPDATE
            SET is_archived = FALSE,
                updated_at  = NOW(),
                updated_by  = auth.uid();

        -- Restore the layers that were archived along with the document, so the
        -- annotations made before it was removed come back with it. Only layers on
        -- an active layer_context were archived; read-only layers borrowed from
        -- another context must be left alone.
        UPDATE public.layers l
          SET is_archived = FALSE
          WHERE l.document_id = _document_id
            AND EXISTS (SELECT 1 FROM public.layer_contexts lc
                          WHERE lc.layer_id = l.id
                            AND lc.context_id = _context_id
                            AND lc.is_active_layer IS TRUE);

        UPDATE public.layer_contexts lc
          SET is_archived = FALSE
          FROM public.layers l
          WHERE l.id = lc.layer_id
            AND lc.context_id = _context_id
            AND l.document_id = _document_id;

        GET DIAGNOSTICS _restored_count = ROW_COUNT;

        -- Nothing to restore, so this document is new to the context
        IF _restored_count = 0 
        THEN
            -- Add a layer for this document
            _layer_id = extensions.uuid_generate_v4();
            INSERT INTO public.layers
                    (id, created_by, created_at, document_id, project_id)
                VALUES (_layer_id, auth.uid(), NOW(), _document_id, _project_id);

            -- Add a layer context
            INSERT INTO public.layer_contexts
                    (created_by, created_at, layer_id, context_id, is_active_layer)
                VALUES (auth.uid(), NOW(), _layer_id, _context_id, TRUE);
        END IF;
    END LOOP;

    RETURN TRUE;
END
$function$
