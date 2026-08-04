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
        title="Industrial safety gloves, supplied with confidence"
        description="JAFKA Brothers is a trusted supplier and manufacturer of industrial safety gloves serving the UAE and international markets."
      />

      <div className="container-page grid gap-12 py-16 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-5 text-sm leading-relaxed text-muted-foreground">
          <h2 className="font-display text-2xl font-bold text-foreground">Who we are</h2>
          <p>
            JAFKA Brothers is a trusted supplier and manufacturer of industrial safety gloves
            serving the UAE and international markets. Our commercial office is based in Dubai,
            United Arab Emirates, while manufacturing is carried out at our facility in Pakistan.
          </p>
          <p>
            We work with contractors, distributors, industrial buyers and PPE resellers who need
            consistent specifications, dependable supply and clear documentation on every repeat
            order — from oil &amp; gas and heavy industry through to mechanical handling, general
            multi-purpose use and gym &amp; fitness applications.
          </p>
          <p>
            Every enquiry is handled directly by our sales team on a quotation basis. There is no
            online checkout: you tell us the specification and quantity, and we respond with pricing,
            lead time and samples.
          </p>

          <h2 className="pt-4 font-display text-2xl font-bold text-foreground">Mission</h2>
          <p>To provide reliable, high-quality hand protection products.</p>

          <h2 className="pt-4 font-display text-2xl font-bold text-foreground">Vision</h2>
          <p>To become a leading international supplier of safety gloves.</p>
        </div>

        <aside className="space-y-6">
          <div className="surface-panel p-6">
            <h3 className="font-display text-lg font-semibold">At a glance</h3>
            <dl className="mt-4 space-y-3 text-sm">
              {[
                ["Brand", s.company_name],
                ["Registered entity", s.legal_name],
                ["Office", s.office_location],
                ["Factory", s.factory_location],
                ["Primary market", "United Arab Emirates"],
                ["Business model", "B2B — quotation based"],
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
