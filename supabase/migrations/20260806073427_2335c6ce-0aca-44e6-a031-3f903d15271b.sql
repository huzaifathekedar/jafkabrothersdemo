DROP POLICY IF EXISTS "anyone can submit inquiry" ON public.inquiries;

CREATE POLICY "anyone can submit inquiry"
ON public.inquiries
FOR INSERT
TO anon, authenticated
WITH CHECK (
  status = 'new'
  AND notes IS NULL
  AND type = ANY (ARRAY['contact'::text, 'quote'::text, 'distributor'::text, 'chat'::text])
  AND (length(btrim(name)) >= 2 AND length(btrim(name)) <= 120)
  AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  AND length(email) <= 200
  AND (company IS NULL OR length(company) <= 200)
  AND (phone IS NULL OR length(phone) <= 40)
  AND (country IS NULL OR length(country) <= 100)
  AND (quantity IS NULL OR length(quantity) <= 100)
  AND (product_name IS NULL OR length(product_name) <= 200)
  AND (message IS NULL OR length(message) <= 5000)
);