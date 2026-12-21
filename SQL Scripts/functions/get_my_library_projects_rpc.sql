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
