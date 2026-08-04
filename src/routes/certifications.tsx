import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { FileText, ShieldCheck } from "lucide-react";
import { SiteShell, PageHero } from "@/components/site/SiteShell";
import { certificationsQuery } from "@/lib/data";

export const Route = createFileRoute("/certifications")({
  loader: ({ context }) => context.queryClient.ensureQueryData(certificationsQuery),
  head: () => ({
    meta: [
      { title: "Certifications: ISO, CE, FDA, EN 388, ASTM | Jafka Brothers" },
      {
        name: "description",
        content:
          "Download our ISO 9001, CE, EN 388, EN 407 and ASTM compliance documents and SGS test reports for our safety glove range.",
      },
      { property: "og:title", content: "Certifications & Test Reports | Jafka Brothers" },
      {
        property: "og:description",
        content: "ISO, CE, FDA, EN and ASTM compliance documentation for our glove range.",
      },
    ],
  }),
  component: Certifications,
});

function Certifications() {
  const { data: certifications } = useSuspenseQuery(certificationsQuery);

  return (
    <SiteShell>
      <PageHero
        eyebrow="Compliance"
        title="Certifications & test reports"
        description="Full documentation packs accompany every shipment. Downloadable copies are available below."
        image="/images/qc.jpg"
      />
      <div className="container-page py-16">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {certifications.map((c) => (
            <article key={c.id} className="surface-panel flex flex-col p-6">
              <ShieldCheck className="h-7 w-7 text-accent" aria-hidden />
              <h2 className="mt-4 font-display text-lg font-semibold">{c.name}</h2>
              {c.issuer ? (
                <p className="mt-1 text-xs uppercase tracking-[0.14em] text-muted-foreground">
                  Issued by {c.issuer}
                </p>
              ) : null}
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                {c.description}
              </p>
              {c.pdf_url ? (
                <a
                  href={c.pdf_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                >
                  <FileText className="h-4 w-4" aria-hidden /> Download PDF
                </a>
              ) : (
                <span className="mt-4 text-xs text-muted-foreground">
                  PDF available on request — contact our sales team.
                </span>
              )}
            </article>
          ))}
        </div>
      </div>
    </SiteShell>
  );
}
