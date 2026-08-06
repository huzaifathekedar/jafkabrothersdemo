import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteShell, PageHero } from "@/components/site/SiteShell";
import { galleryQuery } from "@/lib/data";

const STEPS = [
  {
    title: "Material sourcing",
    body: "Cowhide, goatskin, natural latex, nitrile compound and HPPE yarn sourced from audited suppliers with batch certificates.",
  },
  {
    title: "Cutting",
    body: "Clicker press and CAD-guided cutting for consistent panel dimensions across every size run.",
  },
  {
    title: "Stitching & dipping",
    body: "Dedicated stitching lines for leather gloves and automated dipping lines for coated gloves.",
  },
  {
    title: "Curing & finishing",
    body: "Controlled curing ovens and coating lines for dipped industrial gloves, followed by tumbling and trimming.",
  },
  {
    title: "Quality inspection",
    body: "AQL sampling per ISO 2859-1, dimensional checks, tensile and pinhole (water leak) testing before packing.",
  },
  {
    title: "Packing & export",
    body: "Polybagging, hang tags, printed cartons, palletising and container loading with full export documentation.",
  },
];

const FACILITY_SECTIONS = [
  {
    key: "factory",
    title: "Factory floor",
    body: "The main manufacturing hall where cutting, assembly and finishing take place.",
  },
  {
    key: "production_line",
    title: "Production line",
    body: "Stitching and dipping lines running batch orders by size and specification.",
  },
  {
    key: "machinery",
    title: "Machinery",
    body: "Clicker presses, dipping tanks, curing ovens and finishing equipment.",
  },
  {
    key: "warehouse",
    title: "Warehouse",
    body: "Finished goods storage, palletising and container loading area.",
  },
  {
    key: "office",
    title: "Office",
    body: "Our commercial and export documentation team in Dubai and at the factory.",
  },
  {
    key: "team",
    title: "Team",
    body: "The production, quality and export staff behind every shipment.",
  },
];

export const Route = createFileRoute("/manufacturing")({
  loader: ({ context }) => context.queryClient.ensureQueryData(galleryQuery),
  head: () => ({
    meta: [
      { title: "Manufacturing Process & Factory | JAFKA Brothers Gloves" },
      {
        name: "description",
        content:
          "Inside our glove factory: material sourcing, cutting, stitching, dipping, curing, AQL inspection and export packing, with photos of the production line, machinery and warehouse.",
      },
      { property: "og:title", content: "Manufacturing Process & Factory | JAFKA Brothers" },
      {
        property: "og:description",
        content: "Production lines, machinery, quality control and export packing for safety gloves.",
      },
    ],
  }),
  component: Manufacturing,
});

function Manufacturing() {
  const { data: gallery } = useSuspenseQuery(galleryQuery);

  return (
    <SiteShell>
      <PageHero
        eyebrow="Manufacturing"
        title="From raw material to palletised container"
        description="Six controlled stages, all in-house, with documented quality gates between each one."
      />

      <div className="container-page py-16">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((step, i) => (
            <div key={step.title} className="surface-panel p-6">
              <span className="font-display text-3xl font-bold text-accent">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h2 className="mt-3 font-display text-lg font-semibold">{step.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 space-y-12">
          <div>
            <p className="eyebrow">Facility</p>
            <h2 className="mt-2 text-2xl font-bold md:text-3xl">Inside the factory</h2>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              Each area of the facility is documented separately. Photographs are added and updated
              from the admin panel.
            </p>
          </div>

          {FACILITY_SECTIONS.map((section) => {
            const images = gallery.filter((g) => g.category === section.key);
            return (
              <section key={section.key}>
                <h3 className="font-display text-lg font-semibold">{section.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{section.body}</p>
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {images.length ? (
                    images.map((img) => (
                      <figure key={img.id} className="zoom-frame surface-panel hover-lift">
                        <img
                          src={img.image_url}
                          alt={img.title ?? `${section.title} — JAFKA Brothers`}
                          loading="lazy"
                          className="aspect-[4/3] w-full object-cover"
                        />
                        {img.title ? (
                          <figcaption className="p-3 text-sm text-muted-foreground">
                            {img.title}
                          </figcaption>
                        ) : null}
                      </figure>
                    ))
                  ) : (
                    <div className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-sm border border-dashed border-border bg-surface text-center sm:col-span-2 lg:col-span-3">
                      <ImageIcon className="h-6 w-6 text-muted-foreground" aria-hidden />
                      <p className="text-sm text-muted-foreground">
                        {section.title} photos coming soon.
                      </p>
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>

        <div className="mt-16 surface-panel p-8 text-center">
          <h2 className="font-display text-2xl font-bold">Planning a factory audit or trial order?</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
            We welcome buyer audits and third-party inspections. Contact us to arrange a visit or
            request pre-production samples.
          </p>
          <Button asChild className="mt-5">
            <Link to="/contact">Contact our export team</Link>
          </Button>
        </div>
      </div>
    </SiteShell>
  );
}
