import { createFileRoute } from "@tanstack/react-router";
import { SiteShell, PageHero } from "@/components/site/SiteShell";
import { useSiteSettings } from "@/components/site/useSiteSettings";

export const Route = createFileRoute("/returns")({
  head: () => ({
    meta: [
      { title: "Return & Refund Policy | JAFKA Brothers Safety Gloves" },
      {
        name: "description",
        content:
          "Return, replacement and refund policy for JAFKA Brothers wholesale and export orders of industrial safety gloves.",
      },
      { property: "og:title", content: "Return & Refund Policy | JAFKA Brothers" },
      {
        property: "og:description",
        content: "How claims, replacements and refunds are handled on export glove orders.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://jafkabrothersdemo.lovable.app/returns" }],
  }),
  component: ReturnsPage,
});

function ReturnsPage() {
  const s = useSiteSettings();
  const year = new Date().getFullYear();

  return (
    <SiteShell>
      <PageHero
        eyebrow="Legal"
        title="Return & Refund Policy"
        description="How we handle quality claims, replacements and refunds on wholesale export orders."
      />

      <section className="container-page py-12 md:py-16">
        <div className="max-w-3xl space-y-6 text-sm leading-relaxed text-muted-foreground">
          <p>
            <strong className="text-foreground">Last updated:</strong> {year}
          </p>

          <div>
            <h2 className="text-xl font-bold text-foreground">1. Scope</h2>
            <p className="mt-2">
              This policy applies to business-to-business wholesale and export orders. As all goods are
              produced or supplied against confirmed purchase orders, returns are accepted only in the
              circumstances described below and as agreed in the sales contract.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-foreground">2. Inspection on delivery</h2>
            <p className="mt-2">
              Buyers should inspect goods on arrival and report any shortage, damage or non-conformity in
              writing within 7 calendar days of delivery, supported by photographs, carton/batch numbers
              and the packing list.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-foreground">3. Eligible claims</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Manufacturing defects affecting the usability of the product.</li>
              <li>Goods materially different from the approved sample or agreed specification.</li>
              <li>Short shipment or incorrect items dispatched.</li>
              <li>Transit damage where risk had not yet passed to the buyer under the agreed Incoterm.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-bold text-foreground">4. Non-returnable items</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Custom, OEM and private-label production made to buyer-approved artwork or specification.</li>
              <li>Goods used, washed, altered or removed from their original packaging.</li>
              <li>Claims raised after the notification window has expired.</li>
              <li>Normal wear, misuse, or use outside the product's stated protection rating.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-bold text-foreground">5. Resolution</h2>
            <p className="mt-2">
              Accepted claims are resolved, at our discretion and in agreement with the buyer, by
              replacement in the next shipment, a credit note against future orders, or a partial or full
              refund of the affected goods. Refunds are issued to the original remitting bank account in
              the currency of the invoice, normally within 15 working days of claim approval.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-foreground">6. Return shipping</h2>
            <p className="mt-2">
              Goods must not be returned without our prior written authorisation. Where a return is
              authorised, responsibility for freight, duties and clearance charges is agreed in writing
              before dispatch.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-foreground">7. Contact</h2>
            <p className="mt-2">
              Claims and questions:{" "}
              <a href={`mailto:${s.sales_email}`} className="text-primary underline">
                {s.sales_email}
              </a>{" "}
              · {s.phone} · {s.working_hours}
            </p>
          </div>

          <p className="text-xs">
            This policy is provided as general information and does not replace the terms of an
            individual sales contract or proforma invoice.
          </p>
        </div>
      </section>
    </SiteShell>
  );
}
