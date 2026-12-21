-- one page of "project documents", with the same search and sort behavior as
-- get_library_documents_rpc, + the names of the projects that contain each document.
-- set _project_id to get the documents of one project only.
CREATE OR REPLACE FUNCTION public.get_project_library_documents_rpc(_search text DEFAULT ''::text, _limit integer DEFAULT 50, _offset integer DEFAULT 0, _sort_by text DEFAULT 'name'::text, _sort_dir text DEFAULT 'asc'::text, _project_id uuid DEFAULT NULL::uuid)
 RETURNS TABLE(id uuid, name character varying, content_type text, created_at timestamp with time zone, created_by uuid, is_private boolean, collection_id uuid, collection_document_id text, revision_number integer, meta_data json, is_document_group boolean, document_group_id uuid, project_names text[])
 LANGUAGE sql
 STABLE
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
    WITH my_projects AS MATERIALIZED (
        SELECT project_id FROM get_my_library_project_ids_rpc()
    ),
    matches AS (
        SELECT doc.id, CASE WHEN _sort_by = 'author' THEN doc.author ELSE doc.name END AS sort_key
        FROM get_my_project_document_ids_rpc(_project_id) mine
        JOIN documents doc ON doc.id = mine.document_id
        WHERE _search = ''
            OR doc.name ILIKE '%' || _search || '%'
            OR doc.author ILIKE '%' || _search || '%'
    ),
    -- sort and paginate only (id, sort key), then fetch the full rows for that page
    page AS (
        SELECT
            m.id,
            row_number() OVER (
                ORDER BY
                    -- sort nulls and empty strings last
                    (m.sort_key IS NULL OR m.sort_key = '') ASC,
                    CASE WHEN _sort_dir = 'desc' THEN NULL ELSE m.sort_key END ASC,
                    CASE WHEN _sort_dir = 'desc' THEN m.sort_key END DESC,
                    m.id ASC
            ) AS position
        FROM matches m
        ORDER BY position
        LIMIT _limit OFFSET _offset
    )
    SELECT
        d.id, d.name, d.content_type::text, d.created_at, d.created_by, d.is_private,
        d.collection_id, d.collection_document_id, d.revision_number, d.meta_data,
        d.is_document_group, d.document_group_id,
        ARRAY(
            SELECT p.name::text
            FROM projects p
            WHERE p.id IN (SELECT my_projects.project_id FROM my_projects)
                AND p.id IN (
                    SELECT pd.project_id
                    FROM project_documents pd
                    WHERE pd.document_id = d.id AND pd.is_archived = false
                )
            ORDER BY p.name, p.id
        ) AS project_names
    FROM page
    JOIN documents d ON d.id = page.id
    ORDER BY page.position;
$function$
;
