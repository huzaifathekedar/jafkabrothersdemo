ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS manufacturing_capacity text,
  ADD COLUMN IF NOT EXISTS export_countries text[] NOT NULL DEFAULT '{}'::text[];