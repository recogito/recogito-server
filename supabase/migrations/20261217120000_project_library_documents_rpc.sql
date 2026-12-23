-- ids of the projects used for "project documents" in the document library. these are
-- the same projects as in "my projects" and "shared with me" on the dashboard: the ones that the
-- current user is a member of and, for org admins, also all projects that aren't open to join.
CREATE OR REPLACE FUNCTION public.get_my_library_project_ids_rpc()
 RETURNS TABLE(project_id uuid)
 LANGUAGE sql
 STABLE
 SECURITY DEFINER
 ROWS 20 -- the default estimate of 1000 makes the planner scan all documents
 SET search_path TO 'public'
AS $function$
    SELECT p.id
    FROM projects p
    WHERE p.is_archived = false
        AND (
            p.id IN (
                SELECT pg.project_id
                FROM project_groups pg
                JOIN group_users gu ON gu.type_id = pg.id
                WHERE gu.user_id = auth.uid()
                    AND gu.group_type = 'project'
            )
            OR (
                (p.is_open_join IS NOT TRUE OR p.created_by = auth.uid())
                AND (SELECT is_admin_organization(auth.uid()))
            )
        );
$function$
;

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

-- those projects, with the number of documents in each, for the project filter in
-- "project documents". projects without documents are left out.
CREATE OR REPLACE FUNCTION public.get_my_library_projects_rpc()
 RETURNS TABLE(id uuid, name text, document_count bigint)
 LANGUAGE sql
 STABLE
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
    SELECT p.id, p.name::text, count(DISTINCT pd.document_id)
    FROM get_my_library_project_ids_rpc() mine
    JOIN projects p ON p.id = mine.project_id
    JOIN project_documents pd ON pd.project_id = p.id AND pd.is_archived = false
    JOIN documents d ON d.id = pd.document_id AND d.is_archived = false
    GROUP BY p.id, p.name
    ORDER BY p.name, p.id;
$function$
;
