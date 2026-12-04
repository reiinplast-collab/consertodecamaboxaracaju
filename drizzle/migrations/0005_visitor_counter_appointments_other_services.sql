CREATE TABLE public.visitor_counter (id text PRIMARY KEY, visitor_count bigint NOT NULL DEFAULT 0);
INSERT INTO public.visitor_counter (id, visitor_count) VALUES ('count', 0);
GRANT SELECT ON public.visitor_counter TO anon, authenticated;
GRANT ALL ON public.visitor_counter TO service_role;
ALTER TABLE public.visitor_counter ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads visitor counter" ON public.visitor_counter FOR SELECT TO anon, authenticated USING (true);

CREATE OR REPLACE FUNCTION public.increment_visitor_count() RETURNS bigint
LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.visitor_counter SET visitor_count = visitor_count + 1 WHERE id = 'count' RETURNING visitor_count;
$$;
REVOKE ALL ON FUNCTION public.increment_visitor_count() FROM public;
GRANT EXECUTE ON FUNCTION public.increment_visitor_count() TO anon, authenticated, service_role;

CREATE TABLE public.appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  phone text NOT NULL,
  service_type text NOT NULL DEFAULT '',
  scheduled_date date NOT NULL,
  address text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.appointments TO authenticated;
GRANT ALL ON public.appointments TO service_role;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage appointments" ON public.appointments FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.other_services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  subtitle text NOT NULL DEFAULT '',
  body text NOT NULL DEFAULT '',
  image_url text,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.other_services TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.other_services TO authenticated;
GRANT ALL ON public.other_services TO service_role;
ALTER TABLE public.other_services ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads published other services" ON public.other_services FOR SELECT TO anon, authenticated USING (published = true);
CREATE POLICY "Admins manage other services" ON public.other_services FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));