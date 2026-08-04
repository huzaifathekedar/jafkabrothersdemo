-- 1. Lock down SECURITY DEFINER / internal helper functions
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.is_admin(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_admin(uuid) TO authenticated, service_role;

-- 2. Replace the always-true public inquiry INSERT policy with a validated one
DROP POLICY IF EXISTS "anyone can submit inquiry" ON public.inquiries;

CREATE POLICY "anyone can submit inquiry"
ON public.inquiries
FOR INSERT
TO anon, authenticated
WITH CHECK (
  status = 'new'
  AND notes IS NULL
  AND type IN ('contact', 'quote')
  AND length(btrim(name)) BETWEEN 2 AND 120
  AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  AND length(email) <= 200
  AND (company IS NULL OR length(company) <= 200)
  AND (phone IS NULL OR length(phone) <= 40)
  AND (country IS NULL OR length(country) <= 100)
  AND (quantity IS NULL OR length(quantity) <= 100)
  AND (product_name IS NULL OR length(product_name) <= 200)
  AND (message IS NULL OR length(message) <= 5000)
);