-- organization_groups

DROP POLICY IF EXISTS "Enable ALL access for authenticated users" ON public.organization_groups;

-- profiles

DROP POLICY IF EXISTS "Enable ALL for authenticated users only" ON public.profiles;

DROP POLICY IF EXISTS "Authenticated users can SELECT profiles" ON public.profiles;

CREATE POLICY "Authenticated users can SELECT profiles" ON public.profiles FOR SELECT TO authenticated
    USING (true);

DROP POLICY IF EXISTS "Users can UPDATE their own profile" ON public.profiles;

CREATE POLICY "Users can UPDATE their own profile" ON public.profiles FOR UPDATE TO authenticated
    USING (id = auth.uid())
    WITH CHECK (id = auth.uid());

-- context_users: writes go through SECURITY DEFINER RPCs

DROP POLICY IF EXISTS "Enable ALL access for Authenticated users" ON public.context_users;

DROP POLICY IF EXISTS "Users with correct policies can SELECT on context_users" ON public.context_users;

CREATE POLICY "Users with correct policies can SELECT on context_users" ON public.context_users FOR SELECT TO authenticated
    USING (
        public.check_action_policy_organization(auth.uid(), 'context_users', 'SELECT') OR
        public.check_action_policy_project_from_context(auth.uid(), 'context_users', 'SELECT', context_id) OR
        public.check_action_policy_layer_from_context_select(auth.uid(), 'context_users', context_id)
    );

DO $$
DECLARE
    _open text;
BEGIN
    SELECT string_agg(format('%I on %I.%I', policyname, schemaname, tablename), ', ')
    INTO _open
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN ('organization_groups', 'profiles', 'context_users')
      AND roles && ARRAY['authenticated', 'public']::name[]
      AND (qual = 'true' OR with_check = 'true')
      AND NOT (tablename = 'profiles' AND policyname = 'Authenticated users can SELECT profiles');

    IF _open IS NOT NULL THEN
        RAISE EXCEPTION 'Open RLS policies remain: %', _open;
    END IF;
END
$$;
