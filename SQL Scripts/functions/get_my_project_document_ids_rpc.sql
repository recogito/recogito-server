-- ids of the documents in those projects, with only the latest revision of each. if _project_id
-- is set, ids of all documents in that project, including older revisions (or nothing if it isn't
-- one of those projects). also used for the doc count in the library.

CREATE OR REPLACE FUNCTION public.get_my_project_document_ids_rpc(_project_id uuid DEFAULT NULL::uuid)
 RETURNS TABLE(document_id uuid)
 LANGUAGE sql
 STABLE
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
    SELECT DISTINCT ON (
        d.collection_id,
        d.collection_document_id COLLATE "C",
        CASE WHEN _project_id IS NOT NULL THEN d.id END
    ) d.id
    FROM (
        SELECT DISTINCT pd.document_id
        FROM get_my_library_project_ids_rpc() p
        JOIN project_documents pd ON pd.project_id = p.project_id AND pd.is_archived = false
        WHERE _project_id IS NULL OR p.project_id = _project_id
    ) mine
    JOIN documents d ON d.id = mine.document_id AND d.is_archived = false
    -- choose the latest revision. this only groups equal ids, so it uses the "C" collation for speed
    ORDER BY
        d.collection_id,
        d.collection_document_id COLLATE "C",
        CASE WHEN _project_id IS NOT NULL THEN d.id END,
        d.revision_number DESC NULLS LAST,
        d.created_at DESC,
        d.id DESC;
$function$
;
