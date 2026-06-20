
-- Tighten entities/correlations insert to investigator/admin
DROP POLICY IF EXISTS "Authenticated insert entities" ON public.entities;
CREATE POLICY "Investigators insert entities" ON public.entities FOR INSERT TO authenticated WITH CHECK (
  public.has_role(auth.uid(),'investigator') OR public.has_role(auth.uid(),'district_admin') OR public.has_role(auth.uid(),'state_admin') OR public.has_role(auth.uid(),'super_admin')
);

DROP POLICY IF EXISTS "Authenticated insert correlations" ON public.correlations;
CREATE POLICY "Investigators insert correlations" ON public.correlations FOR INSERT TO authenticated WITH CHECK (
  public.has_role(auth.uid(),'investigator') OR public.has_role(auth.uid(),'district_admin') OR public.has_role(auth.uid(),'state_admin') OR public.has_role(auth.uid(),'super_admin')
);

-- Tighten contact_messages insert with field checks
DROP POLICY IF EXISTS "Anyone can submit contact" ON public.contact_messages;
CREATE POLICY "Anyone can submit contact" ON public.contact_messages FOR INSERT TO anon, authenticated
  WITH CHECK (length(name) BETWEEN 1 AND 100 AND length(email) BETWEEN 3 AND 255 AND length(message) BETWEEN 1 AND 2000);

-- Lock down has_role: only used inside RLS via SECURITY DEFINER bypass
REVOKE EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
