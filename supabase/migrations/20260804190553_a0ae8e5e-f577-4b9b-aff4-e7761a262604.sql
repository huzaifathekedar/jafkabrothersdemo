-- Remove demo products and old categories
DELETE FROM public.products;
DELETE FROM public.categories;

INSERT INTO public.categories (name, slug, description, sort_order) VALUES
  ('Oil & Gas / Heavy Industrial Gloves', 'oil-gas-heavy-industrial', 'Heavy-duty impact, cut and abrasion resistant gloves for oil, gas and heavy industry operations.', 1),
  ('Mechanix Gloves', 'mechanix', 'High-dexterity mechanic and technical handling gloves for maintenance and assembly work.', 2),
  ('Multi-Purpose Gloves', 'multi-purpose', 'Versatile general handling gloves for logistics, construction, warehousing and site work.', 3),
  ('Gym & Fitness Gloves', 'gym-fitness', 'Training, weightlifting and fitness gloves with grip padding and wrist support.', 4);

-- Confirmed company information
INSERT INTO public.site_settings (key, value) VALUES
  ('company_name', 'JAFKA Brothers'),
  ('legal_name', 'Gulfam Furqan Goods Wholesale LLC'),
  ('tagline', 'Trusted supplier and manufacturer of industrial safety gloves for UAE and international markets.'),
  ('sales_manager', 'Gulfam Ali'),
  ('phone', '+971 55 756 5917'),
  ('mobile', '+971 58 620 2512'),
  ('whatsapp', '971557565917'),
  ('sales_email', 'Gulfamali025@gmail.com'),
  ('general_email', 'jafka.brothers.16@gmail.com'),
  ('support_email', 'support@jafkabrothers.com'),
  ('address', 'Dubai, United Arab Emirates'),
  ('office_location', 'Dubai, United Arab Emirates'),
  ('factory_location', 'Pakistan'),
  ('working_hours', 'Monday - Saturday, 9:00 AM - 6:00 PM GST (UTC+4)'),
  ('map_embed_url', 'https://www.google.com/maps?q=Dubai%2C%20United%20Arab%20Emirates&output=embed'),
  ('export_countries', 'United Arab Emirates, Saudi Arabia, Qatar, Oman, Kuwait, Bahrain, United Kingdom, Germany, United States')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;