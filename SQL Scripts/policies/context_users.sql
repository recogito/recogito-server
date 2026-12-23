-- Writes go through SECURITY DEFINER RPCs
DROP POLICY IF EXISTS "Enable ALL access for Authenticated users" ON public.context_users;

DROP POLICY IF EXISTS "Users with correct policies can SELECT on context_users" ON public.context_users;

CREATE POLICY "Users with correct policies can SELECT on context_users" ON public.context_users FOR SELECT TO authenticated
    USING (
        public.check_action_policy_organization(auth.uid(), 'context_users', 'SELECT') OR
        public.check_action_policy_project_from_context(auth.uid(), 'context_users', 'SELECT', context_id) OR
        public.check_action_policy_layer_from_context_select(auth.uid(), 'context_users', context_id)
    );
