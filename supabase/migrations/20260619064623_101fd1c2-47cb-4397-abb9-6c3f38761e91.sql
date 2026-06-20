
-- Enums
CREATE TYPE public.app_role AS ENUM ('investigator', 'district_admin', 'state_admin', 'super_admin');
CREATE TYPE public.complaint_status AS ENUM ('new', 'under_investigation', 'linked', 'closed');
CREATE TYPE public.entity_type AS ENUM ('mobile', 'email', 'upi', 'domain', 'account');

-- Profiles
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  district TEXT,
  badge_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Profiles are viewable by authenticated" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users update their own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users insert their own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

-- User roles
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see their own roles" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

-- Complaints
CREATE TABLE public.complaints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  submitted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  victim_name TEXT,
  victim_contact TEXT,
  mobile TEXT,
  email TEXT,
  upi_id TEXT,
  website TEXT,
  account_number TEXT,
  transaction_amount NUMERIC,
  transaction_date DATE,
  complaint_text TEXT NOT NULL,
  district TEXT,
  state TEXT,
  status public.complaint_status NOT NULL DEFAULT 'new',
  fraud_category TEXT,
  classification_confidence INT,
  risk_score INT
);
CREATE INDEX idx_complaints_created ON public.complaints(created_at DESC);
CREATE INDEX idx_complaints_category ON public.complaints(fraud_category);
GRANT SELECT, INSERT, UPDATE ON public.complaints TO authenticated;
GRANT ALL ON public.complaints TO service_role;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Investigators read all complaints" ON public.complaints FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(),'investigator') OR public.has_role(auth.uid(),'district_admin') OR public.has_role(auth.uid(),'state_admin') OR public.has_role(auth.uid(),'super_admin') OR submitted_by = auth.uid());
CREATE POLICY "Authenticated submit complaints" ON public.complaints FOR INSERT TO authenticated WITH CHECK (auth.uid() = submitted_by);
CREATE POLICY "Investigators update complaints" ON public.complaints FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(),'investigator') OR public.has_role(auth.uid(),'district_admin') OR public.has_role(auth.uid(),'state_admin') OR public.has_role(auth.uid(),'super_admin'));

-- Entities
CREATE TABLE public.entities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  complaint_id UUID NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
  type public.entity_type NOT NULL,
  value TEXT NOT NULL,
  normalized_value TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_entities_norm ON public.entities(type, normalized_value);
CREATE INDEX idx_entities_complaint ON public.entities(complaint_id);
GRANT SELECT, INSERT ON public.entities TO authenticated;
GRANT ALL ON public.entities TO service_role;
ALTER TABLE public.entities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated read entities" ON public.entities FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated insert entities" ON public.entities FOR INSERT TO authenticated WITH CHECK (true);

-- Correlations
CREATE TABLE public.correlations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  complaint_id_a UUID NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
  complaint_id_b UUID NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
  shared_entity_type public.entity_type,
  shared_entity_value TEXT,
  similarity_score NUMERIC,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_corr_a ON public.correlations(complaint_id_a);
CREATE INDEX idx_corr_b ON public.correlations(complaint_id_b);
GRANT SELECT, INSERT ON public.correlations TO authenticated;
GRANT ALL ON public.correlations TO service_role;
ALTER TABLE public.correlations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated read correlations" ON public.correlations FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated insert correlations" ON public.correlations FOR INSERT TO authenticated WITH CHECK (true);

-- Reports
CREATE TABLE public.reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  complaint_id UUID NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
  generated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  summary TEXT,
  generated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.reports TO authenticated;
GRANT ALL ON public.reports TO service_role;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated read reports" ON public.reports FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated insert reports" ON public.reports FOR INSERT TO authenticated WITH CHECK (auth.uid() = generated_by);

-- Contact messages
CREATE TABLE public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT,
  message TEXT NOT NULL
);
GRANT INSERT ON public.contact_messages TO anon, authenticated;
GRANT SELECT ON public.contact_messages TO authenticated;
GRANT ALL ON public.contact_messages TO service_role;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can submit contact" ON public.contact_messages FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Investigators read contact" ON public.contact_messages FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(),'investigator') OR public.has_role(auth.uid(),'super_admin'));

-- Audit events
CREATE TABLE public.audit_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  target_id UUID,
  metadata JSONB
);
GRANT SELECT, INSERT ON public.audit_events TO authenticated;
GRANT ALL ON public.audit_events TO service_role;
ALTER TABLE public.audit_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Investigators read audit" ON public.audit_events FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(),'super_admin'));
CREATE POLICY "Authenticated insert audit" ON public.audit_events FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- Auto profile + role on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email));
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'investigator');
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Enable realtime on complaints
ALTER PUBLICATION supabase_realtime ADD TABLE public.complaints;
