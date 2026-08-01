import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SiteShell, PageHero } from "@/components/site/SiteShell";
import { galleryQuery } from "@/lib/data";

const DEFAULTS = [
  { image_url: "/images/factory.jpg", title: "Stitching production hall" },
  { image_url: "/images/qc.jpg", title: "Quality control laboratory" },
  { image_url: "/images/warehouse.jpg", title: "Export warehouse" },
  { image_url: "/images/hero.jpg", title: "Finished coated gloves" },
];

export const Route = createFileRoute("/gallery")({
  loader: ({ context }) => context.queryClient.ensureQueryData(galleryQuery),
  head: () => ({
    meta: [
      { title: "Factory, Warehouse & Team Gallery | Jafka Brothers" },
      {
        name: "description",
        content:
          "Photographs of our glove manufacturing facility, quality control laboratory, export warehouse and production team in Sialkot, Pakistan.",
      },
      { property: "og:title", content: "Factory Gallery | Jafka Brothers" },
      {
        property: "og:description",
        content: "Inside our glove factory, warehouse and quality laboratory.",
      },
    ],
  }),
  component: Gallery,
});

function Gallery() {
  const { data } = useSuspenseQuery(galleryQuery);
  const items = data.length ? data : DEFAULTS;

  return (
    <SiteShell>
      <PageHero
        eyebrow="Gallery"
        title="Inside the facility"
        description="Production floor, quality laboratory, warehouse and the team behind every shipment."
      />
      <div className="container-page py-16">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <figure key={item.image_url} className="overflow-hidden surface-panel">
              <img
                src={item.image_url}
                alt={item.title ?? "Jafka Brothers facility"}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
              />
              {item.title ? (
                <figcaption className="p-3 text-sm text-muted-foreground">{item.title}</figcaption>
              ) : null}
            </figure>
          ))}
        </div>
      </div>
    </SiteShell>
  );
}
