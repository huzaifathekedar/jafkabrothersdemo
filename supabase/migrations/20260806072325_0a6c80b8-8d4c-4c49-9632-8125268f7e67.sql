-- 1. Drop policies that depend on the app_role type
DROP POLICY IF EXISTS "products admin read" ON public.products;
DROP POLICY IF EXISTS "products admin write" ON public.products;
DROP POLICY IF EXISTS "categories admin write" ON public.categories;
DROP POLICY IF EXISTS "certifications admin write" ON public.certifications;
DROP POLICY IF EXISTS "faqs admin write" ON public.faqs;
DROP POLICY IF EXISTS "gallery admin write" ON public.gallery_items;
DROP POLICY IF EXISTS "industries admin write" ON public.industries;
DROP POLICY IF EXISTS "testimonials admin write" ON public.testimonials;
DROP POLICY IF EXISTS "posts admin read" ON public.blog_posts;
DROP POLICY IF EXISTS "posts admin write" ON public.blog_posts;
DROP POLICY IF EXISTS "settings admin write" ON public.site_settings;
DROP POLICY IF EXISTS "admin reads inquiries" ON public.inquiries;
DROP POLICY IF EXISTS "admin updates inquiries" ON public.inquiries;
DROP POLICY IF EXISTS "admin deletes inquiries" ON public.inquiries;

DROP FUNCTION IF EXISTS public.has_role(uuid, public.app_role);
DROP FUNCTION IF EXISTS public.is_admin(uuid);

-- 2. Swap the enum
CREATE TYPE public.app_role_new AS ENUM ('admin', 'sales', 'product_manager', 'content_editor');

ALTER TABLE public.user_roles
  ALTER COLUMN role TYPE public.app_role_new
  USING (
    CASE role::text
      WHEN 'owner' THEN 'admin'
      WHEN 'staff' THEN 'content_editor'
      WHEN 'dealer' THEN 'sales'
      ELSE 'sales'
    END
  )::public.app_role_new;

DROP TYPE public.app_role;
ALTER TYPE public.app_role_new RENAME TO app_role;

-- 3. Helper functions (authenticated-only execution)
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.is_admin(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = 'admin');
$$;
REVOKE ALL ON FUNCTION public.is_admin(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin(uuid) TO authenticated, service_role;

-- 4. Catalog: admin + product_manager may write
CREATE POLICY "products staff read" ON public.products FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid()));

CREATE POLICY "products catalog write" ON public.products FOR ALL TO authenticated
USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role IN ('admin','product_manager')))
WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role IN ('admin','product_manager')));

CREATE POLICY "categories catalog write" ON public.categories FOR ALL TO authenticated
USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role IN ('admin','product_manager')))
WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role IN ('admin','product_manager')));

-- 5. Content: admin + content_editor may write
CREATE POLICY "certifications content write" ON public.certifications FOR ALL TO authenticated
USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role IN ('admin','content_editor')))
WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role IN ('admin','content_editor')));

CREATE POLICY "faqs content write" ON public.faqs FOR ALL TO authenticated
USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role IN ('admin','content_editor')))
WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role IN ('admin','content_editor')));

CREATE POLICY "gallery content write" ON public.gallery_items FOR ALL TO authenticated
USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role IN ('admin','content_editor')))
WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role IN ('admin','content_editor')));

CREATE POLICY "industries content write" ON public.industries FOR ALL TO authenticated
USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role IN ('admin','content_editor')))
WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role IN ('admin','content_editor')));

CREATE POLICY "testimonials content write" ON public.testimonials FOR ALL TO authenticated
USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role IN ('admin','content_editor')))
WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role IN ('admin','content_editor')));

CREATE POLICY "posts staff read" ON public.blog_posts FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid()));

CREATE POLICY "posts content write" ON public.blog_posts FOR ALL TO authenticated
USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role IN ('admin','content_editor')))
WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role IN ('admin','content_editor')));

CREATE POLICY "settings content write" ON public.site_settings FOR ALL TO authenticated
USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role IN ('admin','content_editor')))
WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role IN ('admin','content_editor')));

-- 6. Inquiries: admin + sales read/update, admin deletes
CREATE POLICY "inquiries staff read" ON public.inquiries FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role IN ('admin','sales','product_manager')));

CREATE POLICY "inquiries sales update" ON public.inquiries FOR UPDATE TO authenticated
USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role IN ('admin','sales')))
WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role IN ('admin','sales')));

CREATE POLICY "inquiries admin delete" ON public.inquiries FOR DELETE TO authenticated
USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role = 'admin'));