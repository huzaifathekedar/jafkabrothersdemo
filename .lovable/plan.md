# Remaining work to complete the Jafka Brothers website

## What is already built

- **Design system & layout**: Tailwind v4 theme, Deep Green + Slate palette, `SiteShell`, `Header`, `Footer`, WhatsApp float, cookie consent.
- **Public pages**: Home, About, Manufacturing, Certifications, Industries, Gallery, FAQ, Contact, Product catalogue, Product detail.
- **Catalogue features**: category filter, material filter, certification filter, text search, featured/new/out-of-stock badges, spec table, quote form per product.
- **Lead capture**: `InquiryForm` writes to `public.inquiries` via Supabase client (RLS allows public INSERT).
- **Database schema**: profiles, user_roles, categories, products, certifications, inquiries, blog_posts, faqs, testimonials, gallery_items, industries, site_settings; RLS policies and role helpers (`has_role`, `is_admin`) are in place.
- **SEO basics**: route-level `head()` titles/descriptions/og tags on every public route; `robots.txt`.

## What is missing

### 1. Authentication & role system
- No sign-in, sign-up, sign-out, or password-reset routes.
- No `_authenticated` route guard (required for admin area).
- The `handle_new_user()` trigger function exists, but the actual `on auth.users created` trigger is missing, so new sign-ups do not auto-create a `profiles` row.
- No seeded initial `owner` account; staff cannot log in yet.
- Header/Footer still show a static "Staff Login" link with no session-aware UI.

### 2. Admin dashboard
No admin routes or UI exist. Staff need a protected dashboard to manage:
- Products (add/edit/delete, toggle featured/new/out-of-stock/published, set category, specs, images, video).
- Categories (add/edit/delete/reorder).
- Inquiries (view list, mark status, add internal notes, delete spam).
- Site settings (company name, contact info, map URL, stats, catalog PDF URL).
- Certifications, FAQs, Testimonials, Gallery items, Industries.
- Blog posts (create/edit, slug, publish toggle).
- User roles (owner assigns `staff`/`dealer` to other accounts; owner-only).

### 3. Content pages that are linked but do not exist
- `/blog` and `/blog/$slug` (table exists, no routes).
- `/privacy` (linked from cookie consent and footer).
- `/terms` (linked from footer).
- `/shipping` (linked from footer).
- `/auth` or `/login` (linked from footer "Staff Login").

### 4. Lead notifications & operational email
- Inquiries are stored only in the database; no email is sent to the sales team.
- No transactional email templates or `src/lib/email-templates/` setup.
- No inquiry-confirmation or new-inquiry-alert emails.

### 5. File uploads / media
- No Supabase Storage bucket exists.
- Product images, gallery images, certification PDFs, and catalog PDF currently require external URLs; admin needs an upload flow.

### 6. Downloadable catalog
- `catalog_pdf_url` exists in settings but the UI only shows a placeholder; no actual download button or PDF upload.

### 7. Multi-language completeness
- Only navigation strings are translated (EN/AR/UR); all page body copy, product data, and forms remain English-only.
- No RTL layout handling for Arabic/Urdu.

### 8. SEO / performance polish
- No XML sitemap or canonical tags.
- No absolute `og:image` URLs.
- No structured data (JSON-LD Organization/Product).
- No 404 page beyond the root fallback.

### 9. Trust-building sections requested but absent
- Awards/achievements section.
- Visual export-countries map (only a text list exists).

## Proposed build phases

### Phase 1 — Auth foundation
1. Create Supabase trigger `on auth.user created` → `handle_new_user()`.
2. Seed one initial `owner` role in `user_roles`.
3. Build public auth routes: `/auth` (login), `/reset-password`.
4. Add `_authenticated` layout route with role-based `beforeLoad` guards.
5. Make Header/Footer session-aware (show account menu / sign-out for signed-in users).

### Phase 2 — Admin dashboard scaffold
1. Create `src/routes/_authenticated/route.tsx` admin shell with sidebar navigation.
2. Add admin home/overview page (`/_authenticated/admin/index.tsx`).
3. Build reusable admin data tables using `src/components/ui/table` + TanStack Query mutations.

### Phase 3 — Admin CRUD modules
1. **Products**: list, create/edit form, status toggles, category select, image/PDF inputs.
2. **Categories**: list, create/edit, slug, sort order.
3. **Inquiries**: list with status filter, detail drawer, status/notes update, delete.
4. **Site settings**: key/value editor for all company variables.
5. **Content modules**: Certifications, FAQs, Testimonials, Gallery, Industries, Blog posts.
6. **User management** (owner only): view users, assign/remove `staff`/`dealer` roles.

### Phase 4 — Public pages & policies
1. `/blog` listing and `/blog/$slug` detail pages.
2. `/privacy`, `/terms`, `/shipping` static pages.
3. Wire Footer links to real routes.

### Phase 5 — Media, email & catalog
1. Create Supabase Storage bucket for uploads with public-read policy.
2. Add upload helpers in admin forms (product images, gallery, certification PDFs, catalog PDF).
3. Scaffold transactional email templates and `sendTemplateEmail` helper.
4. Send new-inquiry alert email to `sales_email` after a successful inquiry insert.
5. Add "Download Catalogue" CTA on Home/Products/Contact using `catalog_pdf_url`.

### Phase 6 — Polish
1. Expand translation dictionary and add RTL support.
2. Add XML sitemap route, canonical tags, JSON-LD.
3. Add Awards/Achievements section and optional export map visual.
4. End-to-end build, typecheck, and responsive QA.

## Technical notes

- Use `createServerFn` from `@tanstack/react-start` for admin writes; protected with `requireSupabaseAuth` + role checks.
- Keep admin routes under `src/routes/_authenticated/admin/*` so the pathless auth layout guards them automatically.
- Use the existing `user_roles` table and `is_admin()` helper for write access; `owner` can manage roles, `staff`/`dealer` can manage content/inquiries.
- Do not expose `service_role` keys or admin client to the browser; uploads should use signed upload URLs from server functions.
- Email should use Lovable's managed transactional email API once domain is configured.

## Decision needed from you

1. **Initial owner account**: Should I create a default owner user in Supabase Auth for you, or will you invite staff manually?
2. **Email domain**: Do you want Lovable-managed transactional emails enabled for inquiry alerts? If so, what subdomain should send them (e.g., `mail.jafkabrothers.com`)?
3. **Catalog PDF**: Do you have an existing PDF to upload, or should the catalog download remain a placeholder until you provide one?
4. **Translation scope**: Should I translate all public page content into Arabic and Urdu, or keep navigation-only translation for now?

Once you confirm these four points I can start implementing the phases in order.