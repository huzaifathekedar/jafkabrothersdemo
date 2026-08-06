import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useSuspenseQuery, useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { categoriesQuery, productsQuery } from "@/lib/data";
import { upsertProduct, deleteProduct } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trash2, ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/admin/products/$id")({
  loader: ({ context: { queryClient } }) => {
    queryClient.ensureQueryData(categoriesQuery);
    queryClient.ensureQueryData(productsQuery);
  },
  head: () => ({
    meta: [
      { title: "Edit Product | Admin | JAFKA Brothers" },
      { name: "description", content: "Add or edit a product." },
    ],
  }),
  component: ProductFormPage,
});

const emptyProduct = {
  name: "",
  slug: "",
  category_id: null as string | null,
  short_description: "",
  description: "",
  images: [] as string[],
  video_url: "",
  material: "",
  sizes: [] as string[],
  colors: [] as string[],
  thickness: "",
  weight: "",
  certifications: [] as string[],
  packaging: "",
  moq: "",
  lead_time: "",
  manufacturing_capacity: "",
  export_countries: [] as string[],
  oem_available: true,
  is_featured: false,
  is_new: false,
  out_of_stock: false,
  is_published: true,
  sort_order: 0,
};

function ProductFormPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const isNew = id === "new";
  const save = useServerFn(upsertProduct);
  const remove = useServerFn(deleteProduct);
  const { data: categories } = useSuspenseQuery(categoriesQuery);
  const { data: allProducts } = useSuspenseQuery(productsQuery);

  const existing = allProducts.find((p) => p.id === id);
  const [form, setForm] = useState(emptyProduct);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (existing) {
      setForm({
        name: existing.name,
        slug: existing.slug,
        category_id: existing.category_id,
        short_description: existing.short_description ?? "",
        description: existing.description ?? "",
        images: existing.images ?? [],
        video_url: existing.video_url ?? "",
        material: existing.material ?? "",
        sizes: existing.sizes ?? [],
        colors: existing.colors ?? [],
        thickness: existing.thickness ?? "",
        weight: existing.weight ?? "",
        certifications: existing.certifications ?? [],
        packaging: existing.packaging ?? "",
        moq: existing.moq ?? "",
        lead_time: existing.lead_time ?? "",
        manufacturing_capacity: existing.manufacturing_capacity ?? "",
        export_countries: existing.export_countries ?? [],
        oem_available: existing.oem_available ?? true,
        is_featured: existing.is_featured ?? false,
        is_new: existing.is_new ?? false,
        out_of_stock: existing.out_of_stock ?? false,
        is_published: existing.is_published ?? true,
        sort_order: existing.sort_order ?? 0,
      });
    }
  }, [existing]);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function arrayValue(value: string) {
    return value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...(isNew ? {} : { id }),
        ...form,
        category_id: form.category_id || null,
        short_description: form.short_description || null,
        description: form.description || null,
        video_url: form.video_url || null,
        material: form.material || null,
        thickness: form.thickness || null,
        weight: form.weight || null,
        packaging: form.packaging || null,
        moq: form.moq || null,
        lead_time: form.lead_time || null,
        manufacturing_capacity: form.manufacturing_capacity || null,
      };
      await save({ data: payload });
      toast.success(isNew ? "Product created." : "Product updated.");
      navigate({ to: "/admin/products" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save product.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this product? This cannot be undone.")) return;
    try {
      await remove({ data: { id } });
      toast.success("Product deleted.");
      navigate({ to: "/admin/products" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete product.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon">
          <Link to="/admin/products">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="font-display text-2xl font-bold">{isNew ? "Add product" : "Edit product"}</h1>
          <p className="text-sm text-muted-foreground">Enter product details and specifications.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Basic information</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <Label htmlFor="name">Product name</Label>
              <Input id="name" value={form.name} onChange={(e) => update("name", e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="slug">Slug</Label>
              <Input
                id="slug"
                value={form.slug}
                onChange={(e) => update("slug", e.target.value)}
                required
                pattern="^[a-z0-9-]+$"
                title="Lowercase letters, numbers and hyphens only"
              />
            </div>
            <div>
              <Label htmlFor="category">Category</Label>
              <select
                id="category"
                value={form.category_id ?? ""}
                onChange={(e) => update("category_id", e.target.value || null)}
                className="mt-1.5 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">No category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="short_description">Short description</Label>
              <Input
                id="short_description"
                value={form.short_description}
                onChange={(e) => update("short_description", e.target.value)}
              />
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="description">Full description</Label>
              <Textarea
                id="description"
                rows={5}
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Specifications</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="material">Material</Label>
              <Input id="material" value={form.material} onChange={(e) => update("material", e.target.value)} />
            </div>
            <div>
              <Label htmlFor="thickness">Thickness</Label>
              <Input id="thickness" value={form.thickness} onChange={(e) => update("thickness", e.target.value)} />
            </div>
            <div>
              <Label htmlFor="weight">Weight</Label>
              <Input id="weight" value={form.weight} onChange={(e) => update("weight", e.target.value)} />
            </div>
            <div>
              <Label htmlFor="packaging">Packaging</Label>
              <Input id="packaging" value={form.packaging} onChange={(e) => update("packaging", e.target.value)} />
            </div>
            <div>
              <Label htmlFor="moq">MOQ</Label>
              <Input id="moq" value={form.moq} onChange={(e) => update("moq", e.target.value)} />
            </div>
            <div>
              <Label htmlFor="lead_time">Lead time</Label>
              <Input id="lead_time" value={form.lead_time} onChange={(e) => update("lead_time", e.target.value)} />
            </div>
            <div>
              <Label htmlFor="sizes">Sizes (comma separated)</Label>
              <Input
                id="sizes"
                value={form.sizes.join(", ")}
                onChange={(e) => update("sizes", arrayValue(e.target.value))}
              />
            </div>
            <div>
              <Label htmlFor="colors">Colors (comma separated)</Label>
              <Input
                id="colors"
                value={form.colors.join(", ")}
                onChange={(e) => update("colors", arrayValue(e.target.value))}
              />
            </div>
            <div>
              <Label htmlFor="manufacturing_capacity">Manufacturing capacity</Label>
              <Input
                id="manufacturing_capacity"
                placeholder="e.g. 50,000 pairs per month"
                value={form.manufacturing_capacity}
                onChange={(e) => update("manufacturing_capacity", e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="export_countries">Export countries (comma separated)</Label>
              <Input
                id="export_countries"
                placeholder="UAE, Pakistan, Middle East"
                value={form.export_countries.join(", ")}
                onChange={(e) => update("export_countries", arrayValue(e.target.value))}
              />
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="certifications">Certifications (comma separated)</Label>
              <Input
                id="certifications"
                placeholder="ISO 9001:2015, CE Marking, EN 388, EN 420, ASTM"
                value={form.certifications.join(", ")}
                onChange={(e) => update("certifications", arrayValue(e.target.value))}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Media & visibility</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <Label htmlFor="images">Image URLs (comma separated)</Label>
              <Textarea
                id="images"
                rows={3}
                value={form.images.join(", ")}
                onChange={(e) => update("images", arrayValue(e.target.value))}
              />
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="video_url">Video URL</Label>
              <Input id="video_url" value={form.video_url} onChange={(e) => update("video_url", e.target.value)} />
            </div>
            <div>
              <Label htmlFor="sort_order">Sort order</Label>
              <Input
                id="sort_order"
                type="number"
                value={form.sort_order}
                onChange={(e) => update("sort_order", Number(e.target.value))}
              />
            </div>
            <div className="flex flex-col gap-3 md:col-span-2">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="is_published"
                  checked={form.is_published}
                  onCheckedChange={(v) => update("is_published", Boolean(v))}
                />
                <Label htmlFor="is_published">Published</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="is_featured"
                  checked={form.is_featured}
                  onCheckedChange={(v) => update("is_featured", Boolean(v))}
                />
                <Label htmlFor="is_featured">Featured</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox id="is_new" checked={form.is_new} onCheckedChange={(v) => update("is_new", Boolean(v))} />
                <Label htmlFor="is_new">New arrival</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="out_of_stock"
                  checked={form.out_of_stock}
                  onCheckedChange={(v) => update("out_of_stock", Boolean(v))}
                />
                <Label htmlFor="out_of_stock">Out of stock</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="oem_available"
                  checked={form.oem_available}
                  onCheckedChange={(v) => update("oem_available", Boolean(v))}
                />
                <Label htmlFor="oem_available">OEM / private label available</Label>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center justify-between">
          <Button type="submit" disabled={submitting}>
            {submitting ? "Saving…" : isNew ? "Create product" : "Update product"}
          </Button>
          {!isNew ? (
            <Button type="button" variant="destructive" onClick={handleDelete}>
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </Button>
          ) : null}
        </div>
      </form>
    </div>
  );
}
