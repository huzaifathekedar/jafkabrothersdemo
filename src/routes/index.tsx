import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, ShieldCheck, Factory, Globe2, PackageCheck, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";
import { SiteShell } from "@/components/site/SiteShell";
import { Reveal } from "@/components/site/Reveal";
import { ProductCard } from "@/components/site/ProductCard";
import { useSiteSettings } from "@/components/site/useSiteSettings";
import {
  categoriesQuery,
  certificationsQuery,
  productsQuery,
  testimonialsQuery,
  settingsQuery,
} from "@/lib/data";

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(productsQuery),
      context.queryClient.ensureQueryData(categoriesQuery),
      context.queryClient.ensureQueryData(certificationsQuery),
      context.queryClient.ensureQueryData(testimonialsQuery),
      context.queryClient.ensureQueryData(settingsQuery),
    ]);
  },
  head: () => ({
    meta: [
      { title: "Industrial Safety Gloves Pakistan | Safety Gloves Supplier UAE | JAFKA Brothers" },
      {
        name: "description",
        content:
          "Industrial safety gloves manufactured in Pakistan and supplied across the UAE — oil & gas gloves, mechanix gloves, multi-purpose and gym & fitness lines, with OEM safety gloves production. Request a quote.",
      },
      {
        property: "og:title",
        content: "Industrial Safety Gloves Pakistan | Safety Gloves Supplier UAE | JAFKA Brothers",
      },
      {
        property: "og:description",
        content:
          "Oil & gas gloves, mechanix gloves UAE, multi-purpose and fitness gloves. OEM and private label safety gloves for B2B buyers.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://jafkabrothersdemo.lovable.app/" }],
  }),
  component: Home,
});

function Home() {
  const s = useSiteSettings();
  const { data: products } = useSuspenseQuery(productsQuery);
  const { data: categories } = useSuspenseQuery(categoriesQuery);
  const { data: certifications } = useSuspenseQuery(certificationsQuery);
  const { data: testimonials } = useSuspenseQuery(testimonialsQuery);

  const featured = products.filter((p) => p.is_featured).slice(0, 4);
  const countries = s.export_countries.split(",").map((c) => c.trim());

  return (
    <SiteShell>
      <section className="relative isolate overflow-hidden bg-ink text-ink-foreground">
        <img
          src="/images/hero.jpg"
          alt="Worker wearing coated industrial gloves on a glove production line"
          width={1920}
          height={1088}
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="container-page relative grid gap-10 py-20 md:py-28 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="eyebrow">Supplier &amp; Manufacturer · Dubai, UAE</p>
            <h1 className="mt-4 text-4xl font-bold leading-[1.05] md:text-6xl">
              Hand protection built to export standards.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed opacity-85">{s.tagline}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/contact">
                  Request a Quote <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-ink-foreground/40 bg-transparent text-ink-foreground hover:bg-ink-foreground hover:text-ink"
              >
                <Link to="/products">View Product Catalogue</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-ink-foreground/40 bg-transparent text-ink-foreground hover:bg-ink-foreground hover:text-ink"
                onClick={() => trackEvent("catalogue_download", { source: "home_hero" })}
              >
                <a href="/catalogue.pdf" target="_blank" rel="noopener">
                  <Download className="mr-2 h-4 w-4" aria-hidden /> Download Catalogue (PDF)
                </a>
              </Button>
            </div>

          </div>
          <dl className="grid grid-cols-2 gap-4 self-end">
            {[
              { label: "Head office", value: "Dubai, UAE" },
              { label: "Manufacturing", value: "Pakistan" },
              { label: "Export markets", value: "UAE, Middle East & Intl." },
              { label: "Product lines", value: `${categories.length} categories` },
            ].map((stat, i) => (
              <Reveal
                key={stat.label}
                delay={i * 70}
                className="border border-border/25 bg-card/5 p-4 backdrop-blur transition-colors duration-200 hover:border-accent/50"
              >
                <dt className="text-[11px] uppercase tracking-[0.16em] opacity-70">{stat.label}</dt>
                <dd className="mt-2 font-display text-xl font-bold">{stat.value}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-y border-border bg-surface">
        <div className="container-page flex flex-wrap items-center gap-x-10 gap-y-3 py-5">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Certified to
          </span>
          {certifications.map((c, i) => (
            <Reveal
              key={c.id}
              delay={i * 60}
              className="font-display text-sm font-semibold text-primary transition-colors duration-200 hover:text-accent"
            >
              {c.name}
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-page py-16 md:py-20">
        <div className="grid gap-8 md:grid-cols-4">
          {[
            {
              icon: Factory,
              title: "In-house manufacturing",
              body: "Cutting, stitching, dipping, finishing and packing under one roof with full batch traceability.",
            },
            {
              icon: ShieldCheck,
              title: "Certified compliance",
              body: "ISO 9001:2015, CE, EN 388, EN 420 and ASTM documentation supplied with every shipment.",
            },
            {
              icon: PackageCheck,
              title: "OEM & private label",
              body: "Custom colours, logos, hang tags and retail-ready packaging for your brand.",
            },
            {
              icon: Globe2,
              title: "Export logistics",
              body: "FOB, CFR and DDP shipping with consolidated documentation for GCC importers.",
            },
          ].map((item, i) => (
            <Reveal key={item.title} delay={i * 80} className="group">
              <item.icon className="h-7 w-7 text-accent transition-transform duration-300 ease-out group-hover:scale-110" aria-hidden />
              <h3 className="mt-4 font-display text-lg font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-surface py-16 md:py-20">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Featured range</p>
              <h2 className="mt-2 text-2xl font-bold md:text-3xl">Best-selling export lines</h2>
            </div>
            <Button asChild variant="outline">
              <Link to="/products">All products</Link>
            </Button>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p, i) => (
              <Reveal key={p.id} delay={i * 80} className="flex">
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-16 md:py-20">
        <p className="eyebrow">Categories</p>
        <h2 className="mt-2 text-2xl font-bold md:text-3xl">Four core safety glove lines</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {categories.map((c, i) => (
            <Reveal key={c.id} delay={i * 70} className="flex">
              <Link
                to="/products"
                search={{ category: c.slug }}
                className="surface-panel hover-lift w-full p-5"
              >
                <h3 className="font-display text-base font-semibold">{c.name}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{c.description}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-ink py-16 text-ink-foreground md:py-20">
        <div className="container-page grid gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Client feedback</p>
            <h2 className="mt-2 text-2xl font-bold md:text-3xl">Trusted by importers and PPE brands</h2>
            {testimonials.length ? (
              <ul className="mt-6 space-y-5">
                {testimonials.map((t, i) => (
                  <Reveal as="li" key={t.id} delay={i * 70} className="border-l-2 border-accent pl-4">
                    <p className="text-sm leading-relaxed opacity-90">“{t.quote}”</p>
                    <p className="mt-2 text-xs uppercase tracking-[0.14em] opacity-70">
                      {[t.client_name, t.company, t.country].filter(Boolean).join(" · ")}
                    </p>
                  </Reveal>
                ))}
              </ul>
            ) : (
              <p className="mt-6 max-w-md text-sm leading-relaxed opacity-80">
                Buyer references are available on request. Contact our sales team and we will put you
                in touch with existing customers in your market.
              </p>
            )}
          </div>
          <div>
            <p className="eyebrow">Export markets</p>
            <h2 className="mt-2 text-2xl font-bold md:text-3xl">Where we supply</h2>
            <ul className="mt-6 grid grid-cols-2 gap-2 text-sm opacity-90">
              {countries.map((c, i) => (
                <Reveal
                  as="li"
                  key={c}
                  delay={i * 60}
                  className="border border-border/25 px-3 py-2 transition-colors duration-200 hover:border-accent/60"
                >
                  {c}
                </Reveal>
              ))}
            </ul>
            <Button asChild className="mt-8">
              <Link to="/contact">Discuss your requirement</Link>
            </Button>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
