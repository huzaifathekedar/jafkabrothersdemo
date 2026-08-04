import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { SiteShell, PageHero } from "@/components/site/SiteShell";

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
    body: "Dedicated stitching lines for leather gloves and automated dipping lines for coated and disposable gloves.",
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

export const Route = createFileRoute("/manufacturing")({
  head: () => ({
    meta: [
      { title: "Manufacturing Process & Capacity | Jafka Brothers Glove Factory" },
      {
        name: "description",
        content:
          "Inside our glove factory: cutting, stitching, dipping, curing, AQL inspection and export packing, with 12 million pairs of annual production capacity.",
      },
      { property: "og:title", content: "Manufacturing Process & Capacity | Jafka Brothers" },
      {
        property: "og:description",
        content: "Production lines, quality control and 12M pairs annual glove manufacturing capacity.",
      },
    ],
  }),
  component: Manufacturing,
});

function Manufacturing() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="Manufacturing"
        title="From raw hide to palletised container"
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

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          <img
            src="/images/factory.jpg"
            alt="Glove stitching production line"
            loading="lazy"
            width={1600}
            height={1000}
            className="h-full w-full rounded-sm object-cover"
          />
          <img
            src="/images/qc.jpg"
            alt="Quality control inspection of finished gloves"
            loading="lazy"
            width={1600}
            height={1000}
            className="h-full w-full rounded-sm object-cover"
          />
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-3">
          {[
            ["12,000,000 pairs", "Annual production capacity"],
            ["6 production lines", "Leather, coated, disposable and household"],
            ["AQL 1.5 / 2.5", "Inspection levels across all industrial glove lines"],
          ].map(([value, label]) => (
            <div key={label} className="border-l-2 border-accent pl-4">
              <div className="font-display text-2xl font-bold">{value}</div>
              <div className="mt-1 text-sm text-muted-foreground">{label}</div>
            </div>
          ))}
        </div>

        <div className="mt-14 surface-panel p-8 text-center">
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
