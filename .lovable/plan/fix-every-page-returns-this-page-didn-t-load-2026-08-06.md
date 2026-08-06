# Fix: every page returns "This page didn't load"

## What's happening

The live site and preview return a 500 error on every page — home, products, even the PDF catalogue. Server logs show the real cause:

```text
TypeError: Cannot destructure property '__extends' of '__toESM(...).default' as it is undefined.
    at _libs/pdf-lib+tslib.mjs:19:7
```

The `pdf-lib` library (added in Phase 3 for the downloadable catalogue) does not initialise correctly in the production server runtime. Because the catalogue route is part of the shared route bundle, that one broken library takes down every page, not just the PDF.

The local dev server still works, which is why this only appeared after publishing.

## The fix

1. Stop `pdf-lib` from being loaded as part of the shared server bundle, so a failure there can never affect normal pages.
2. Replace the PDF generation with a small, dependency-free PDF writer built into the project. The output stays the same: a branded multi-page catalogue (cover, category sections with product specs, contact page) generated live from the current database content.
3. Remove the `pdf-lib` dependency entirely.
4. Keep the "Download Catalogue (PDF)" buttons on Home and Products unchanged.

## Verification

- Run a production build and confirm the prerender step succeeds.
- Confirm home, products, product detail, distributor, and admin routes return 200.
- Download `/catalogue.pdf` and confirm it opens as a valid multi-page PDF.
- Re-publish and re-check the live URL.

## Technical notes

- The route `src/routes/catalogue[.]pdf.ts` will build the PDF bytes with a minimal internal writer (`src/lib/pdf/` — plain PDF object/xref serialisation using the standard Helvetica base-14 fonts), no external package.
- If any pdf-lib-based fallback is retained during transition, it must be behind a dynamic `import()` inside the handler so module-init failures cannot reach other routes.
- No database, auth, or design-system changes.
