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
