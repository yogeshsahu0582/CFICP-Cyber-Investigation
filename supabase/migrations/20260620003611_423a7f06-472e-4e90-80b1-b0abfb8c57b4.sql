ALTER TABLE public.complaints ADD COLUMN IF NOT EXISTS attachment_name text;
ALTER TABLE public.complaints ADD COLUMN IF NOT EXISTS attachment_data_url text;

GRANT SELECT, INSERT, UPDATE ON public.complaints TO anon;
GRANT SELECT, INSERT ON public.entities TO anon;
GRANT SELECT, INSERT ON public.correlations TO anon;

CREATE POLICY "Public submit complaints" ON public.complaints FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Public read complaints" ON public.complaints FOR SELECT TO anon USING (true);
CREATE POLICY "Public update complaints risk" ON public.complaints FOR UPDATE TO anon USING (true) WITH CHECK (true);

CREATE POLICY "Public insert entities" ON public.entities FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Public read entities" ON public.entities FOR SELECT TO anon USING (true);

CREATE POLICY "Public insert correlations" ON public.correlations FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Public read correlations" ON public.correlations FOR SELECT TO anon USING (true);