import { Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { productImage, type Product } from "@/lib/data";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      to="/products/$slug"
      params={{ slug: product.slug }}
      className="group flex flex-col overflow-hidden surface-panel hover-lift"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <img
          src={productImage(product)}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
        />

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.is_new ? <Badge className="bg-accent text-accent-foreground">New</Badge> : null}
          {product.is_featured ? <Badge variant="secondary">Featured</Badge> : null}
          {product.out_of_stock ? <Badge variant="destructive">Out of stock</Badge> : null}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-display text-base font-semibold text-foreground">{product.name}</h3>
        <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
          {product.short_description}
        </p>
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <div>
            <dt className="inline font-semibold text-foreground">Material: </dt>
            <dd className="inline">{product.material ?? "—"}</dd>
          </div>
          <div>
            <dt className="inline font-semibold text-foreground">MOQ: </dt>
            <dd className="inline">{product.moq ?? "—"}</dd>
          </div>
        </dl>
        <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary transition-colors duration-200 group-hover:text-accent">
          View specifications <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
        </span>

      </div>
    </Link>
  );
}
