DROP POLICY IF EXISTS "Enable ALL for authenticated users only" ON public.profiles;

DROP POLICY IF EXISTS "Authenticated users can SELECT profiles" ON public.profiles;

CREATE POLICY "Authenticated users can SELECT profiles" ON public.profiles FOR SELECT TO authenticated
    USING (true);

DROP POLICY IF EXISTS "Users can UPDATE their own profile" ON public.profiles;

CREATE POLICY "Users can UPDATE their own profile" ON public.profiles FOR UPDATE TO authenticated
    USING (id = auth.uid())
    WITH CHECK (id = auth.uid());
