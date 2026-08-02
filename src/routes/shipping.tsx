import { createFileRoute } from "@tanstack/react-router";
import { SiteShell, PageHero } from "@/components/site/SiteShell";
import { useSiteSettings } from "@/components/site/useSiteSettings";
import { Truck, Package, Globe, Clock, FileText } from "lucide-react";

export const Route = createFileRoute("/shipping")({
  head: () => ({
    meta: [
      { title: "Shipping & Returns | Jafka Brothers" },
      { name: "description", content: "Shipping, delivery, and return policies for Jafka Brothers wholesale glove orders." },
      { property: "og:title", content: "Shipping & Returns | Jafka Brothers" },
      { property: "og:description", content: "Shipping, delivery, and return policies for Jafka Brothers wholesale glove orders." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ShippingPage,
});

function ShippingPage() {
  const s = useSiteSettings();

  const policies = [
    {
      icon: Truck,
      title: "Shipping methods",
      text: "We ship via sea freight (FCL/LCL) and air freight depending on order volume and destination. Final Incoterms are confirmed in the proforma invoice.",
    },
    {
      icon: Clock,
      title: "Lead times",
      text: "Standard production lead time is confirmed per quotation and typically ranges from 30 to 60 days after order confirmation and deposit. Custom orders may require additional time.",
    },
    {
      icon: Globe,
      title: "Export destinations",
      text: `We regularly export to ${s.export_countries}. Contact us to confirm shipping availability for your country.`,
    },
    {
      icon: Package,
      title: "Packaging",
      text: "Products are packed in export-grade cartons suitable for long-distance transit. Custom packaging, private labelling, and palletisation are available on request.",
    },
    {
      icon: FileText,
      title: "Documentation",
      text: "We provide commercial invoices, packing lists, certificates of origin, and relevant inspection certificates as agreed in the sales contract.",
    },
  ];

  return (
    <SiteShell>
      <PageHero
        eyebrow="Policies"
        title="Shipping & Returns"
        description="Information about delivery, lead times, and our wholesale order policies."
      />

      <section className="container-page py-12 md:py-16">
        <div className="grid gap-8 md:grid-cols-2">
          {policies.map((p) => (
            <div key={p.title} className="surface-panel p-6">
              <p.icon className="h-8 w-8 text-primary" aria-hidden />
              <h2 className="mt-4 text-lg font-bold">{p.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 max-w-3xl">
          <h2 className="text-xl font-bold">Returns and quality claims</h2>
          <p className="mt-3 text-muted-foreground">
            As a B2B manufacturer, all sales are made against confirmed purchase orders and proforma invoices. Returns
            are accepted only for defective or non-conforming goods reported within 14 days of receipt, supported by
            photographs and batch details. Custom or private-label orders are non-returnable except in cases of
            manufacturing defect.
          </p>
          <p className="mt-4 text-muted-foreground">
            For shipping or quality questions, email{" "}
            <a href={`mailto:${s.sales_email}`} className="text-primary underline">
              {s.sales_email}
            </a>
            .
          </p>
        </div>
      </section>
    </SiteShell>
  );
}
