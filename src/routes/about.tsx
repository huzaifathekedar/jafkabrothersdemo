import { createFileRoute } from "@tanstack/react-router";
import { SiteShell, PageHero } from "@/components/site/SiteShell";
import { useSiteSettings } from "@/components/site/useSiteSettings";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About JAFKA Brothers | Industrial Safety Glove Supplier, Dubai" },
      {
        name: "description",
        content:
          "JAFKA Brothers is a trusted supplier and manufacturer of industrial safety gloves serving the UAE and international markets, with an office in Dubai and manufacturing in Pakistan.",
      },
      { property: "og:title", content: "About JAFKA Brothers" },
      {
        property: "og:description",
        content: "Trusted supplier and manufacturer of industrial safety gloves for UAE buyers.",
      },
    ],
  }),
  component: About,
});

function About() {
  const s = useSiteSettings();

  return (
    <SiteShell>
      <PageHero
        eyebrow="About us"
        title="Two generations of glove manufacturing in Sialkot"
        description="From a small stitching unit to a vertically integrated export facility supplying distributors across the Gulf."
      />

      <div className="container-page grid gap-12 py-16 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-5 text-sm leading-relaxed text-muted-foreground">
          <h2 className="font-display text-2xl font-bold text-foreground">Our story</h2>
          <p>
            Jafka Brothers was founded in Sialkot, the historic centre of Pakistan's leather and
            surgical goods industry. What began as a family stitching unit producing leather work
            gloves for the local market has grown into a vertically integrated manufacturing
            operation exporting five distinct glove categories.
          </p>
          <p>
            Today the company operates cutting, stitching, dipping, finishing, inspection and
            packing departments in-house. That control is what allows us to hold consistent
            specifications across large repeat orders — the single requirement importers care about
            most.
          </p>
          <p>
            Our largest market is the United Arab Emirates, where we supply safety equipment
            distributors, medical wholesalers and retail brands under both our own name and private
            label programmes.
          </p>

          <h2 className="pt-4 font-display text-2xl font-bold text-foreground">Mission</h2>
          <p>
            To manufacture certified, dependable hand protection that lets our buyers compete with
            confidence — delivered on schedule with complete compliance documentation.
          </p>

          <h2 className="pt-4 font-display text-2xl font-bold text-foreground">Vision</h2>
          <p>
            To be the preferred glove manufacturing partner for Gulf importers and international PPE
            brands seeking Pakistani craftsmanship with European compliance standards.
          </p>
        </div>

        <aside className="space-y-6">
          <div className="surface-panel p-6">
            <h3 className="font-display text-lg font-semibold">At a glance</h3>
            <dl className="mt-4 space-y-3 text-sm">
              {[
                ["Founded", `${new Date().getFullYear() - Number(s.years_in_business || 25)}`],
                ["Annual capacity", s.annual_capacity],
                ["Facility", "Sialkot, Punjab, Pakistan"],
                ["Primary market", "United Arab Emirates"],
                ["Workforce", "180+ skilled operators"],
                ["Certifications", "ISO 9001, ISO 13485, CE, FDA"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-border pb-2">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="text-right font-semibold text-foreground">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <img
            src="/images/factory.jpg"
            alt="Jafka Brothers production floor"
            loading="lazy"
            width={1600}
            height={1000}
            className="w-full rounded-sm object-cover"
          />
          <img
            src="/images/warehouse.jpg"
            alt="Export warehouse with palletised glove cartons"
            loading="lazy"
            width={1600}
            height={1000}
            className="w-full rounded-sm object-cover"
          />
        </aside>
      </div>
    </SiteShell>
  );
}
