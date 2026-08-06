import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { SiteShell } from "@/components/site/SiteShell";
import { InquiryForm } from "@/components/site/InquiryForm";
import { productsQuery, categoriesQuery, productImage } from "@/lib/data";

export const Route = createFileRoute("/products/$slug")({
  loader: async ({ context, params }) => {
    const [products] = await Promise.all([
      context.queryClient.ensureQueryData(productsQuery),
      context.queryClient.ensureQueryData(categoriesQuery),
    ]);
    const product = products.find((p) => p.slug === params.slug);
    if (!product) throw notFound();
    return { name: product.name, description: product.short_description ?? "" };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Product unavailable | JAFKA Brothers" }, { name: "robots", content: "noindex" }],
      };
    }
    const title = `${loaderData.name} | JAFKA Brothers Gloves`;
    return {
      meta: [
        { title },
        { name: "description", content: loaderData.description },
        { property: "og:title", content: title },
        { property: "og:description", content: loaderData.description },
      ],
    };
  },
  component: ProductDetail,
});

function ProductDetail() {
  const { slug } = Route.useParams();
  const { data: products } = useSuspenseQuery(productsQuery);
  const { data: categories } = useSuspenseQuery(categoriesQuery);
  const product = products.find((p) => p.slug === slug);
  const [active, setActive] = useState(0);

  if (!product) return null;
  const category = categories.find((c) => c.id === product.category_id);
  const images = product.images.length ? product.images : [productImage(product)];

  const specs: [string, string | null][] = [
    ["Material", product.material],
    ["Sizes", product.sizes.join(", ") || null],
    ["Colours", product.colors.join(", ") || null],
    ["Thickness", product.thickness],
    ["Weight", product.weight],
    ["Certifications", product.certifications.join(", ") || null],
    ["Packaging", product.packaging],
    ["MOQ", product.moq],
    ["Lead time", product.lead_time],
    ["Manufacturing capacity", product.manufacturing_capacity],
    ["Export countries", product.export_countries?.join(", ") || null],
    ["OEM / private label", product.oem_available ? "Available" : "Not available"],
  ];

  return (
    <SiteShell>
      <div className="container-page py-8">
        <nav className="text-xs text-muted-foreground">
          <Link to="/" className="hover:underline">
            Home
          </Link>{" "}
          /{" "}
          <Link to="/products" className="hover:underline">
            Products
          </Link>{" "}
          / <span className="text-foreground">{product.name}</span>
        </nav>

        <div className="mt-6 grid gap-10 lg:grid-cols-2">
          <div>
            <div className="overflow-hidden surface-panel">
              <img
                src={images[active]}
                alt={product.name}
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            {images.length > 1 ? (
              <div className="mt-3 flex gap-3">
                {images.map((img, i) => (
                  <button
                    key={img}
                    onClick={() => setActive(i)}
                    className={`h-20 w-24 overflow-hidden rounded-sm border ${i === active ? "border-accent" : "border-border"}`}
                  >
                    <img src={img} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            ) : null}
            {product.video_url ? (
              <div className="mt-4 aspect-video w-full overflow-hidden rounded-sm">
                <iframe
                  src={product.video_url}
                  title={`${product.name} production video`}
                  className="h-full w-full"
                  allowFullScreen
                />
              </div>
            ) : null}
          </div>

          <div>
            <div className="flex flex-wrap gap-2">
              {category ? <Badge variant="secondary">{category.name}</Badge> : null}
              {product.is_new ? <Badge className="bg-accent text-accent-foreground">New</Badge> : null}
              {product.out_of_stock ? <Badge variant="destructive">Out of stock</Badge> : null}
            </div>
            <h1 className="mt-3 text-3xl font-bold md:text-4xl">{product.name}</h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {product.description || product.short_description}
            </p>

            <dl className="mt-6 divide-y divide-border border-y border-border">
              {specs
                .filter(([, value]) => value)
                .map(([label, value]) => (
                  <div key={label} className="grid grid-cols-[140px_minmax(0,1fr)] gap-4 py-2.5 text-sm">
                    <dt className="font-semibold text-foreground">{label}</dt>
                    <dd className="text-muted-foreground">{value}</dd>
                  </div>
                ))}
            </dl>
          </div>
        </div>

        <section id="quote" className="mt-14 surface-panel p-6 md:p-8">
          <p className="eyebrow">Request a quote</p>
          <h2 className="mt-2 text-2xl font-bold">Get pricing for {product.name}</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Share your quantity and specification requirements — our export team replies within one
            business day.
          </p>
          <div className="mt-6">
            <InquiryForm type="quote" productId={product.id} productName={product.name} />
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
