import { createFileRoute } from "@tanstack/react-router";
import { CreditCard, Coins, Ship, Plane, FileCheck2, Boxes } from "lucide-react";
import { SiteShell, PageHero } from "@/components/site/SiteShell";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/trade-information")({
  head: () => ({
    meta: [
      { title: "Trade & Shipping Information | Safety Gloves Supplier UAE | JAFKA Brothers" },
      {
        name: "description",
        content:
          "Payment terms (TT, LC, CAD), currencies (USD, AED, PKR), Incoterms (FOB, CIF, EXW, DAP) and shipping methods for JAFKA Brothers industrial safety gloves exports.",
      },
      { property: "og:title", content: "Trade & Shipping Information | JAFKA Brothers" },
      {
        property: "og:description",
        content: "Export trade terms, Incoterms, currencies and shipping methods for wholesale glove orders.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://jafkabrothersdemo.lovable.app/trade-information" }],
  }),
  component: TradeInformationPage,
});

const BLOCKS = [
  {
    icon: CreditCard,
    title: "Payment terms accepted",
    items: [
      "TT (Telegraphic Transfer / bank wire)",
      "LC (Letter of Credit)",
      "CAD (Cash Against Documents)",
    ],
  },
  {
    icon: Coins,
    title: "Currencies",
    items: ["USD — US Dollar", "AED — UAE Dirham", "PKR — Pakistani Rupee"],
  },
  {
    icon: FileCheck2,
    title: "Incoterms",
    items: [
      "FOB — Free On Board",
      "CIF — Cost, Insurance & Freight",
      "EXW — Ex Works",
      "DAP — Delivered At Place",
    ],
  },
  {
    icon: Ship,
    title: "Sea freight",
    items: ["FCL and LCL consolidations", "Export-grade cartons and palletisation", "Preferred for high-volume orders"],
  },
  {
    icon: Plane,
    title: "Air freight & couriers",
    items: ["Air freight for urgent replenishment", "DHL, FedEx and UPS for samples and small parcels"],
  },
  {
    icon: Boxes,
    title: "Samples",
    items: [
      "Sample orders are available on request",
      "Samples can be branded for OEM / private label evaluation",
      "Courier charges confirmed before dispatch",
    ],
  },
];

function TradeInformationPage() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="Trade information"
        title="Payment terms, Incoterms and shipping"
        description="Clear commercial terms for international buyers. Final terms are confirmed on each proforma invoice."
        image="/images/warehouse.jpg"
      />

      <section className="container-page py-12 md:py-16">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {BLOCKS.map((b) => (
            <div key={b.title} className="surface-panel p-6">
              <b.icon className="h-7 w-7 text-accent" aria-hidden />
              <h2 className="mt-4 font-display text-lg font-bold">{b.title}</h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
                {b.items.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="surface-panel mt-10 flex flex-col items-start gap-4 p-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold">Need a formal quotation?</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Send us your specification, quantity and destination port and we'll issue a proforma invoice with your preferred Incoterm.
            </p>
          </div>
          <div className="flex gap-3">
            <Button asChild>
              <Link to="/contact">Request a quote</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/distributor">Become a distributor</Link>
            </Button>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
