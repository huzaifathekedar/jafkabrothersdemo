import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { categoriesQuery } from "@/lib/data";
import { upsertCategory, deleteCategory } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Pencil, Trash2, Plus } from "lucide-react";

export const Route = createFileRoute("/admin/categories")({
  loader: ({ context: { queryClient } }) => {
    queryClient.ensureQueryData(categoriesQuery);
  },
  head: () => ({
    meta: [
      { title: "Categories | Admin | JAFKA Brothers" },
      { name: "description", content: "Manage product categories." },
    ],
  }),
  component: CategoriesPage,
});

const empty = { id: "", name: "", slug: "", description: "", image_url: "", sort_order: 0 };

function CategoriesPage() {
  const { data: categories } = useSuspenseQuery(categoriesQuery);
  const save = useServerFn(upsertCategory);
  const remove = useServerFn(deleteCategory);
  const navigate = useNavigate();

  const [editing, setEditing] = useState<typeof empty | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function startNew() {
    setEditing({ ...empty });
  }

  function startEdit(cat: (typeof categories)[0]) {
    setEditing({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description ?? "",
      image_url: cat.image_url ?? "",
      sort_order: cat.sort_order,
    });
  }

  function update<K extends keyof typeof empty>(key: K, value: (typeof empty)[K]) {
    if (!editing) return;
    setEditing({ ...editing, [key]: value });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSubmitting(true);
    try {
      const payload = {
        ...(editing.id ? { id: editing.id } : {}),
        name: editing.name,
        slug: editing.slug,
        description: editing.description || null,
        image_url: editing.image_url || null,
        sort_order: editing.sort_order,
      };
      await save({ data: payload });
      toast.success(editing.id ? "Category updated." : "Category created.");
      setEditing(null);
      navigate({ to: "/admin/categories" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save category.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this category?")) return;
    try {
      await remove({ data: { id } });
      toast.success("Category deleted.");
      navigate({ to: "/admin/categories" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete category.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Categories</h1>
          <p className="text-sm text-muted-foreground">Organize products into catalog groups.</p>
        </div>
        <Button onClick={startNew}>
          <Plus className="mr-2 h-4 w-4" />
          Add category
        </Button>
      </div>

      {editing ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{editing.id ? "Edit category" : "New category"}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input id="name" value={editing.name} onChange={(e) => update("name", e.target.value)} required />
              </div>
              <div>
                <Label htmlFor="slug">Slug</Label>
                <Input
                  id="slug"
                  value={editing.slug}
                  onChange={(e) => update("slug", e.target.value)}
                  required
                  pattern="^[a-z0-9-]+$"
                />
              </div>
              <div>
                <Label htmlFor="image_url">Image URL</Label>
                <Input id="image_url" value={editing.image_url} onChange={(e) => update("image_url", e.target.value)} />
              </div>
              <div>
                <Label htmlFor="sort_order">Sort order</Label>
                <Input
                  id="sort_order"
                  type="number"
                  value={editing.sort_order}
                  onChange={(e) => update("sort_order", Number(e.target.value))}
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  rows={3}
                  value={editing.description}
                  onChange={(e) => update("description", e.target.value)}
                />
              </div>
              <div className="flex gap-2 md:col-span-2">
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Saving…" : editing.id ? "Update" : "Create"}
                </Button>
                <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">All categories</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-border">
              <tr>
                <th className="pb-2 text-left font-medium">Name</th>
                <th className="pb-2 text-left font-medium">Slug</th>
                <th className="pb-2 text-left font-medium">Sort</th>
                <th className="pb-2 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {categories.map((cat) => (
                <tr key={cat.id}>
                  <td className="py-3 font-medium">{cat.name}</td>
                  <td className="py-3 text-muted-foreground">{cat.slug}</td>
                  <td className="py-3 text-muted-foreground">{cat.sort_order}</td>
                  <td className="py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => startEdit(cat)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(cat.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {categories.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-muted-foreground">
                    No categories yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
