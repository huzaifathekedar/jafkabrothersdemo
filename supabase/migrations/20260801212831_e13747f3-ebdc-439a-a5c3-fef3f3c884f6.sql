CREATE TYPE public.app_role AS ENUM ('owner','staff','dealer');

CREATE OR REPLACE FUNCTION public.set_updated_at() RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$ LANGUAGE plpgsql SET search_path = public;

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  email text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own profile read" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "own profile update" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "own profile insert" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;

CREATE OR REPLACE FUNCTION public.is_admin(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role IN ('owner','staff'));
$$;

CREATE POLICY "read own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(),'owner'));
CREATE POLICY "owner manages roles" ON public.user_roles FOR ALL TO authenticated USING (public.has_role(auth.uid(),'owner')) WITH CHECK (public.has_role(auth.uid(),'owner'));

CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name', NEW.email)
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END; $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  image_url text,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.categories TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.categories TO authenticated;
GRANT ALL ON public.categories TO service_role;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "categories public read" ON public.categories FOR SELECT USING (true);
CREATE POLICY "categories admin write" ON public.categories FOR ALL TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
CREATE TRIGGER categories_updated BEFORE UPDATE ON public.categories FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  short_description text,
  description text,
  images text[] NOT NULL DEFAULT '{}',
  video_url text,
  material text,
  sizes text[] NOT NULL DEFAULT '{}',
  colors text[] NOT NULL DEFAULT '{}',
  thickness text,
  weight text,
  certifications text[] NOT NULL DEFAULT '{}',
  packaging text,
  moq text,
  lead_time text,
  oem_available boolean NOT NULL DEFAULT true,
  is_featured boolean NOT NULL DEFAULT false,
  is_new boolean NOT NULL DEFAULT false,
  out_of_stock boolean NOT NULL DEFAULT false,
  is_published boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.products TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT ALL ON public.products TO service_role;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "products public read" ON public.products FOR SELECT USING (is_published = true);
CREATE POLICY "products admin read" ON public.products FOR SELECT TO authenticated USING (public.is_admin(auth.uid()));
CREATE POLICY "products admin write" ON public.products FOR ALL TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
CREATE TRIGGER products_updated BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.certifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  issuer text,
  description text,
  logo_url text,
  pdf_url text,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.certifications TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.certifications TO authenticated;
GRANT ALL ON public.certifications TO service_role;
ALTER TABLE public.certifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "certifications public read" ON public.certifications FOR SELECT USING (true);
CREATE POLICY "certifications admin write" ON public.certifications FOR ALL TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

CREATE TABLE public.inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL DEFAULT 'contact',
  name text NOT NULL,
  company text,
  email text NOT NULL,
  phone text,
  country text,
  quantity text,
  message text,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  product_name text,
  status text NOT NULL DEFAULT 'new',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.inquiries TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.inquiries TO authenticated;
GRANT ALL ON public.inquiries TO service_role;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anyone can submit inquiry" ON public.inquiries FOR INSERT WITH CHECK (true);
CREATE POLICY "admin reads inquiries" ON public.inquiries FOR SELECT TO authenticated USING (public.is_admin(auth.uid()));
CREATE POLICY "admin updates inquiries" ON public.inquiries FOR UPDATE TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "admin deletes inquiries" ON public.inquiries FOR DELETE TO authenticated USING (public.is_admin(auth.uid()));
CREATE TRIGGER inquiries_updated BEFORE UPDATE ON public.inquiries FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  excerpt text,
  content text,
  cover_image text,
  author text,
  is_published boolean NOT NULL DEFAULT true,
  published_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.blog_posts TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.blog_posts TO authenticated;
GRANT ALL ON public.blog_posts TO service_role;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "posts public read" ON public.blog_posts FOR SELECT USING (is_published = true);
CREATE POLICY "posts admin read" ON public.blog_posts FOR SELECT TO authenticated USING (public.is_admin(auth.uid()));
CREATE POLICY "posts admin write" ON public.blog_posts FOR ALL TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

CREATE TABLE public.faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  answer text NOT NULL,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.faqs TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.faqs TO authenticated;
GRANT ALL ON public.faqs TO service_role;
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "faqs public read" ON public.faqs FOR SELECT USING (true);
CREATE POLICY "faqs admin write" ON public.faqs FOR ALL TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

CREATE TABLE public.testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name text NOT NULL,
  company text,
  country text,
  quote text NOT NULL,
  avatar_url text,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.testimonials TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.testimonials TO authenticated;
GRANT ALL ON public.testimonials TO service_role;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
CREATE POLICY "testimonials public read" ON public.testimonials FOR SELECT USING (true);
CREATE POLICY "testimonials admin write" ON public.testimonials FOR ALL TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

CREATE TABLE public.gallery_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text,
  category text NOT NULL DEFAULT 'factory',
  image_url text NOT NULL,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.gallery_items TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.gallery_items TO authenticated;
GRANT ALL ON public.gallery_items TO service_role;
ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "gallery public read" ON public.gallery_items FOR SELECT USING (true);
CREATE POLICY "gallery admin write" ON public.gallery_items FOR ALL TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

CREATE TABLE public.industries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  icon text,
  image_url text,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.industries TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.industries TO authenticated;
GRANT ALL ON public.industries TO service_role;
ALTER TABLE public.industries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "industries public read" ON public.industries FOR SELECT USING (true);
CREATE POLICY "industries admin write" ON public.industries FOR ALL TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

CREATE TABLE public.site_settings (
  key text PRIMARY KEY,
  value text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.site_settings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_settings TO authenticated;
GRANT ALL ON public.site_settings TO service_role;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "settings public read" ON public.site_settings FOR SELECT USING (true);
CREATE POLICY "settings admin write" ON public.site_settings FOR ALL TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

INSERT INTO public.categories (name, slug, description, sort_order) VALUES
('Industrial Gloves','industrial','Heavy-duty hand protection for manufacturing, construction and oil & gas.',1),
('Medical & Surgical','medical','Examination and surgical gloves manufactured to medical-grade standards.',2),
('Safety & PPE','safety','Cut-resistant, impact and chemical-resistant safety gloves.',3),
('Household Gloves','household','Durable latex and nitrile gloves for cleaning and general use.',4),
('Fashion & Driving','fashion','Premium leather fashion, driving and dress gloves.',5);

INSERT INTO public.products (category_id, name, slug, short_description, description, material, sizes, colors, thickness, weight, certifications, packaging, moq, lead_time, is_featured, is_new, sort_order)
SELECT c.id, v.name, v.slug, v.short_desc, v.descr, v.material, v.sizes, v.colors, v.thickness, v.weight, v.certs, v.packaging, v.moq, v.lead, v.feat, v.isnew, v.ord
FROM (VALUES
 ('industrial','Split Leather Welding Gloves','split-leather-welding-gloves','Heat-resistant welding gloves with Kevlar stitching.','Full split cowhide welding gloves with para-aramid stitching, cotton lining and reinforced palm for TIG/MIG welding and foundry work.','Split Cowhide Leather', ARRAY['S','M','L','XL','XXL'], ARRAY['Grey','Blue','Natural'],'1.2 mm','185 g/pair', ARRAY['CE','EN 388','EN 407'],'12 pairs/polybag, 120 pairs/carton','500 pairs','15-25 days',true,false,1),
 ('industrial','Nitrile Coated Assembly Gloves','nitrile-coated-assembly-gloves','Seamless knit liner with sandy nitrile palm coating.','13-gauge polyester seamless liner with sandy nitrile coating for superior grip in oily conditions. Breathable back for all-day comfort.','Polyester / Nitrile', ARRAY['7','8','9','10','11'], ARRAY['Black','Grey','Hi-Vis Yellow'],'0.8 mm','48 g/pair', ARRAY['CE','EN 388:2016'],'12 pairs/pack, 240 pairs/carton','1,000 pairs','12-20 days',true,true,2),
 ('medical','Powder-Free Nitrile Examination Gloves','powder-free-nitrile-exam-gloves','Medical-grade, ambidextrous, textured fingertips.','Single-use powder-free nitrile examination gloves with beaded cuff and textured fingertips. Latex-free and suitable for clinical, dental and laboratory environments.','Nitrile', ARRAY['XS','S','M','L','XL'], ARRAY['Blue','Violet','Black'],'0.10 mm','4.5 g/pc', ARRAY['CE','FDA','ISO 13485','ASTM D6319'],'100 pcs/box, 10 boxes/carton','20 cartons','20-30 days',true,false,3),
 ('medical','Sterile Latex Surgical Gloves','sterile-latex-surgical-gloves','Anatomically shaped, sterile, powder-free.','Sterile powder-free latex surgical gloves with micro-textured surface and rolled cuff for secure donning in operating theatre use.','Natural Latex', ARRAY['6.0','6.5','7.0','7.5','8.0'], ARRAY['Natural','Ivory'],'0.18 mm','9 g/pc', ARRAY['CE','FDA','EN 455','ISO 13485'],'1 pair/pouch, 50 pairs/box','50 boxes','25-35 days',false,false,4),
 ('safety','Level-5 Cut Resistant Gloves','level-5-cut-resistant-gloves','HPPE liner with PU palm, ANSI A4 cut protection.','HPPE and glass-fibre blended 13-gauge liner with polyurethane palm coating. Certified ANSI A4 / EN 388 cut level C for glass, metal and sheet handling.','HPPE / Glass Fibre / PU', ARRAY['S','M','L','XL'], ARRAY['Grey','Black'],'0.6 mm','42 g/pair', ARRAY['CE','EN 388','ANSI/ISEA 105'],'12 pairs/pack, 120 pairs/carton','1,000 pairs','15-25 days',true,true,5),
 ('safety','Anti-Impact Mechanic Gloves','anti-impact-mechanic-gloves','TPR back protection with synthetic leather palm.','Impact-resistant mechanic gloves with TPR knuckle and finger guards, reinforced synthetic leather palm and neoprene cuff for oil & gas and mining.','Synthetic Leather / TPR', ARRAY['M','L','XL','XXL'], ARRAY['Black/Orange','Black/Hi-Vis'],'1.0 mm','160 g/pair', ARRAY['CE','EN 388','EN 13594'],'6 pairs/pack, 60 pairs/carton','500 pairs','20-30 days',false,false,6),
 ('household','Flock-Lined Household Latex Gloves','flock-lined-household-latex-gloves','Cotton flock lining with embossed grip.','Reusable natural latex household gloves with cotton flock lining, embossed palm grip and extended cuff for kitchen and cleaning use.','Natural Latex', ARRAY['S','M','L','XL'], ARRAY['Yellow','Pink','Green','Blue'],'0.40 mm','58 g/pair', ARRAY['CE','SGS Tested'],'1 pair/polybag, 240 pairs/carton','2,000 pairs','15-25 days',false,false,7),
 ('fashion','Premium Goatskin Driving Gloves','premium-goatskin-driving-gloves','Soft goatskin with perforated back and snap closure.','Hand-cut premium goatskin driving gloves with perforated back panels, elasticated wrist and metal snap closure. Available in custom OEM colours.','Goatskin Leather', ARRAY['S','M','L','XL'], ARRAY['Black','Tan','Brown'],'0.7 mm','92 g/pair', ARRAY['SGS Tested'],'1 pair/polybag, 100 pairs/carton','300 pairs','20-30 days',true,false,8)
) AS v(cat,name,slug,short_desc,descr,material,sizes,colors,thickness,weight,certs,packaging,moq,lead,feat,isnew,ord)
JOIN public.categories c ON c.slug = v.cat;

INSERT INTO public.certifications (name, issuer, description, sort_order) VALUES
('ISO 9001:2015','SGS','Quality management system certification covering our entire production facility.',1),
('ISO 13485','TUV','Medical device quality management standard for our surgical and examination glove lines.',2),
('CE Marking','Notified Body 0598','European conformity for PPE Category I, II and III hand protection.',3),
('FDA Registered','US FDA','Facility registration for medical examination gloves exported to the United States.',4),
('EN 388:2016','SATRA','Mechanical risk performance testing — abrasion, cut, tear and puncture.',5),
('ASTM D6319','SGS','Standard specification for nitrile examination gloves for medical application.',6);

INSERT INTO public.faqs (question, answer, sort_order) VALUES
('What is your minimum order quantity (MOQ)?','MOQ varies by product line and typically starts at 500 pairs for leather gloves and 20 cartons for disposable medical gloves. Contact us for exact quantities.',1),
('Do you offer OEM / private label manufacturing?','Yes. We provide full OEM and private label services including custom logos, colours, hang tags, printed polybags and branded cartons.',2),
('What are your standard lead times?','Sample production takes 7-10 days. Bulk orders typically ship 15-35 days after artwork and payment confirmation, depending on volume.',3),
('Which countries do you export to?','Our primary market is the UAE and wider GCC. We also ship regularly to Saudi Arabia, Oman, Qatar, the UK, Germany and the United States.',4),
('Can I request free samples?','Yes, samples are available for evaluation. Sample charges are refundable against your first bulk order; courier is arranged on the buyer''s account.',5),
('What payment terms do you accept?','We accept T/T (30% advance, 70% against B/L copy) and irrevocable L/C at sight for confirmed export orders.',6);

INSERT INTO public.testimonials (client_name, company, country, quote, sort_order) VALUES
('Ahmed Al Mansoori','Gulf Safety Trading LLC','United Arab Emirates','Jafka Brothers has supplied our industrial glove range for four years. Consistent quality, documentation always in order, and shipments arrive on schedule.',1),
('Sarah Whitfield','Northline PPE Distribution','United Kingdom','Their OEM team handled our private label packaging end to end. The EN 388 certification pack made retail onboarding straightforward.',2),
('Dr. Omar Haddad','Medcare Supplies','Qatar','We source examination gloves in volume and the batch-to-batch consistency has been excellent. Responsive team, clear communication.',3);

INSERT INTO public.industries (name, description, icon, sort_order) VALUES
('Oil & Gas','Impact, chemical and flame-resistant gloves for upstream and downstream operations.','flame',1),
('Construction','Durable grip and cut-resistant hand protection for site work.','hard-hat',2),
('Healthcare','Examination and surgical gloves for hospitals, clinics and laboratories.','stethoscope',3),
('Automotive','Mechanic, assembly and anti-vibration gloves for production lines.','car',4),
('Food Processing','Food-safe disposable and reusable gloves for handling and packing.','utensils',5),
('Logistics & Warehousing','Lightweight coated gloves for high-volume handling operations.','package',6);

INSERT INTO public.site_settings (key, value) VALUES
('company_name','Jafka Brothers'),
('tagline','Precision-engineered hand protection, manufactured in Pakistan for global export.'),
('sales_email','sales@jafkabrothers.com'),
('phone','+92 300 000 0000'),
('whatsapp','923000000000'),
('address','Plot 12, Industrial Estate, Sialkot 51310, Punjab, Pakistan'),
('working_hours','Monday - Saturday, 09:00 - 18:00 (PKT)'),
('map_embed_url','https://www.google.com/maps?q=Sialkot%2C%20Pakistan&output=embed'),
('years_in_business','25'),
('annual_capacity','12,000,000 pairs'),
('export_countries','United Arab Emirates, Saudi Arabia, Qatar, Oman, Kuwait, United Kingdom, Germany, United States'),
('catalog_pdf_url','');