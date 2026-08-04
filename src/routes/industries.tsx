import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SiteShell, PageHero } from "@/components/site/SiteShell";
import { industriesQuery } from "@/lib/data";

export const Route = createFileRoute("/industries")({
  loader: ({ context }) => context.queryClient.ensureQueryData(industriesQuery),
  head: () => ({
    meta: [
      { title: "Industries We Supply | Oil & Gas, Healthcare, Construction | JAFKA Brothers" },
      {
        name: "description",
        content:
          "We supply hand protection to oil & gas, construction, healthcare, automotive, food processing and logistics operations across the UAE and worldwide.",
      },
      { property: "og:title", content: "Industries Served | JAFKA Brothers" },
      {
        property: "og:description",
        content: "Glove supply for oil & gas, healthcare, construction, automotive and logistics.",
      },
    ],
  }),
  component: Industries,
});

function Industries() {
  const { data: industries } = useSuspenseQuery(industriesQuery);

  return (
    <SiteShell>
      <PageHero
        eyebrow="Industries served"
        title="Specification-matched gloves for demanding sectors"
        description="We help distributors match the right glove construction to each end-use environment."
        image="/images/warehouse.jpg"
      />
      <div className="container-page py-16">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {industries.map((i) => (
            <article key={i.id} className="surface-panel p-6">
              <h2 className="font-display text-lg font-semibold">{i.name}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{i.description}</p>
            </article>
          ))}
        </div>
      </div>
    </SiteShell>
  );
}
