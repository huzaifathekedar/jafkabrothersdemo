import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Search, Download } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { SiteShell, PageHero } from "@/components/site/SiteShell";
import { ProductCard } from "@/components/site/ProductCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { categoriesQuery, productsQuery } from "@/lib/data";

type ProductSearch = { category?: string };

export const Route = createFileRoute("/products/")({
  validateSearch: (search: Record<string, unknown>): ProductSearch =>
    typeof search['category'] === "string" ? { category: search['category'] } : {},
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(productsQuery),
      context.queryClient.ensureQueryData(categoriesQuery),
    ]);
  },
  head: () => ({
    meta: [
      { title: "Oil & Gas Gloves, Mechanix Gloves UAE | Safety Glove Catalogue | JAFKA Brothers" },
      {
        name: "description",
        content:
          "Browse industrial safety gloves from Pakistan: oil & gas / heavy industrial, mechanix gloves UAE, multi-purpose and gym & fitness gloves. Filter by category, material and certification, or download the PDF catalogue.",
      },
      { property: "og:title", content: "Oil & Gas and Mechanix Glove Catalogue | JAFKA Brothers" },
      {
        property: "og:description",
        content:
          "Filterable catalogue of oil & gas, mechanix, multi-purpose and gym & fitness gloves with OEM safety gloves production.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://jafkabrothersdemo.lovable.app/products" }],
  }),
  component: Products,
});

function Products() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: products } = useSuspenseQuery(productsQuery);
  const { data: categories } = useSuspenseQuery(categoriesQuery);

  const [query, setQuery] = useState("");
  const [material, setMaterial] = useState("all");
  const [certification, setCertification] = useState("all");

  const activeCategory = search.category ?? "all";

  const materials = useMemo(
    () => Array.from(new Set(products.map((p) => p.material).filter(Boolean) as string[])).sort(),
    [products],
  );
  const certs = useMemo(
    () => Array.from(new Set(products.flatMap((p) => p.certifications))).sort(),
    [products],
  );

  const categoryBySlug = useMemo(
    () => new Map(categories.map((c) => [c.id, c.slug])),
    [categories],
  );

  const filtered = products.filter((p) => {
    if (!p.is_published) return false;
    if (activeCategory !== "all" && categoryBySlug.get(p.category_id ?? "") !== activeCategory)
      return false;
    if (material !== "all" && p.material !== material) return false;
    if (certification !== "all" && !p.certifications.includes(certification)) return false;
    if (query) {
      const haystack = `${p.name} ${p.short_description ?? ""} ${p.material ?? ""}`.toLowerCase();
      if (!haystack.includes(query.toLowerCase())) return false;
    }
    return true;
  });

  return (
    <SiteShell>
      <PageHero
        eyebrow="Product catalogue"
        title="Gloves engineered for every working environment"
        description="Every line is available for OEM and private label production. Filter below or request the full PDF catalogue."
        image="/images/qc.jpg"
      />

      <div className="container-page pt-8">
        <div className="surface-panel flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-base font-bold">Download the product catalogue</h2>
            <p className="text-sm text-muted-foreground">
              A PDF of our current glove range with specifications, MOQ and lead times.
            </p>
          </div>
          <Button asChild onClick={() => trackEvent("catalogue_download", { source: "products_page" })}>
            <a href="/catalogue.pdf" target="_blank" rel="noopener">
              <Download className="mr-2 h-4 w-4" aria-hidden /> Download Catalogue (PDF)
            </a>
          </Button>
        </div>
      </div>

      <div className="container-page py-10">
        <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="space-y-6">


            <div>
              <label htmlFor="product-search" className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Search
              </label>
              <div className="relative mt-2">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="product-search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search products"
                  className="pl-9"
                />
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Category
              </p>
              <div className="mt-2 flex flex-col gap-1">
                <button
                  onClick={() => navigate({ search: {} })}
                  className={`rounded-sm px-3 py-2 text-left text-sm ${activeCategory === "all" ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
                >
                  All categories
                </button>
                {categories.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => navigate({ search: { category: c.slug } })}
                    className={`rounded-sm px-3 py-2 text-left text-sm ${activeCategory === c.slug ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="material" className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Material
              </label>
              <select
                id="material"
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                className="mt-2 w-full rounded-sm border border-input bg-card px-3 py-2 text-sm"
              >
                <option value="all">All materials</option>
                {materials.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="certification" className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Certification
              </label>
              <select
                id="certification"
                value={certification}
                onChange={(e) => setCertification(e.target.value)}
                className="mt-2 w-full rounded-sm border border-input bg-card px-3 py-2 text-sm"
              >
                <option value="all">All certifications</option>
                {certs.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                setQuery("");
                setMaterial("all");
                setCertification("all");
                navigate({ search: {} });
              }}
            >
              Reset filters
            </Button>
          </aside>

          <div>
            <p className="text-sm text-muted-foreground">
              Showing {filtered.length} of {products.length} products
            </p>
            <div className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
            {filtered.length === 0 ? (
              <p className="mt-10 text-sm text-muted-foreground">
                No products match these filters. Try resetting them or contact our sales team for
                custom manufacturing.
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
