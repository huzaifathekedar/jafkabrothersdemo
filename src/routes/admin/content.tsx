import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  testimonialsQuery,
  faqsQuery,
  galleryQuery,
  industriesQuery,
  certificationsQuery,
  blogPostsQuery,
} from "@/lib/data";
import { upsertContentRow, deleteContentRow } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Pencil, Trash2, Plus } from "lucide-react";

export const Route = createFileRoute("/admin/content")({
  loader: ({ context: { queryClient } }) => {
    queryClient.ensureQueryData(testimonialsQuery);
    queryClient.ensureQueryData(faqsQuery);
    queryClient.ensureQueryData(galleryQuery);
    queryClient.ensureQueryData(industriesQuery);
    queryClient.ensureQueryData(certificationsQuery);
    queryClient.ensureQueryData(blogPostsQuery);
  },
  head: () => ({
    meta: [
      { title: "Content | Admin | JAFKA Brothers" },
      { name: "description", content: "Manage testimonials, FAQs, gallery, industries, certifications and blog posts." },
    ],
  }),
  component: ContentPage,
});

type TableKey = "testimonials" | "faqs" | "gallery_items" | "industries" | "certifications" | "blog_posts";

type FieldDef = {
  key: string;
  label: string;
  type: "text" | "textarea" | "number" | "checkbox";
  required?: boolean;
};

const configs: Record<TableKey, { label: string; fields: FieldDef[]; defaults: Record<string, unknown> }> = {
  testimonials: {
    label: "Testimonials",
    fields: [
      { key: "client_name", label: "Client name", type: "text", required: true },
      { key: "company", label: "Company", type: "text" },
      { key: "country", label: "Country", type: "text" },
      { key: "quote", label: "Quote", type: "textarea", required: true },
      { key: "avatar_url", label: "Avatar URL", type: "text" },
      { key: "sort_order", label: "Sort order", type: "number" },
    ],
    defaults: { client_name: "", company: null, country: null, quote: "", avatar_url: null, sort_order: 0 },
  },
  faqs: {
    label: "FAQs",
    fields: [
      { key: "question", label: "Question", type: "textarea", required: true },
      { key: "answer", label: "Answer", type: "textarea", required: true },
      { key: "sort_order", label: "Sort order", type: "number" },
    ],
    defaults: { question: "", answer: "", sort_order: 0 },
  },
  gallery_items: {
    label: "Gallery",
    fields: [
      { key: "title", label: "Title", type: "text" },
      {
        key: "category",
        label: "Category (factory, production_line, machinery, warehouse, office, team)",
        type: "text",
        required: true,
      },
      { key: "image_url", label: "Image URL", type: "text", required: true },
      { key: "sort_order", label: "Sort order", type: "number" },
    ],
    defaults: { title: null, category: "factory", image_url: "", sort_order: 0 },
  },
  industries: {
    label: "Industries",
    fields: [
      { key: "name", label: "Name", type: "text", required: true },
      { key: "description", label: "Description", type: "textarea" },
      { key: "icon", label: "Icon (Lucide name)", type: "text" },
      { key: "image_url", label: "Image URL", type: "text" },
      { key: "sort_order", label: "Sort order", type: "number" },
    ],
    defaults: { name: "", description: null, icon: null, image_url: null, sort_order: 0 },
  },
  certifications: {
    label: "Certifications",
    fields: [
      { key: "name", label: "Name", type: "text", required: true },
      { key: "issuer", label: "Issuer", type: "text" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "logo_url", label: "Logo URL", type: "text" },
      { key: "pdf_url", label: "PDF URL", type: "text" },
      { key: "sort_order", label: "Sort order", type: "number" },
    ],
    defaults: { name: "", issuer: null, description: null, logo_url: null, pdf_url: null, sort_order: 0 },
  },
  blog_posts: {
    label: "Blog",
    fields: [
      { key: "title", label: "Title", type: "text", required: true },
      { key: "slug", label: "Slug", type: "text", required: true },
      { key: "excerpt", label: "Excerpt", type: "textarea" },
      { key: "content", label: "Content", type: "textarea" },
      { key: "cover_image", label: "Cover image URL", type: "text" },
      { key: "author", label: "Author", type: "text" },
      { key: "is_published", label: "Published", type: "checkbox" },
    ],
    defaults: { title: "", slug: "", excerpt: null, content: null, cover_image: null, author: null, is_published: true },
  },
};

function ContentPage() {
  const [active, setActive] = useState<TableKey>("testimonials");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Content</h1>
        <p className="text-sm text-muted-foreground">Manage testimonials, FAQs, gallery, industries, certifications and blog posts.</p>
      </div>

      <Tabs value={active} onValueChange={(v) => setActive(v as TableKey)}>
        <TabsList className="flex flex-wrap h-auto">
          {Object.entries(configs).map(([key, cfg]) => (
            <TabsTrigger key={key} value={key}>
              {cfg.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {Object.keys(configs).map((key) => (
          <TabsContent key={key} value={key}>
            <ContentManager table={key as TableKey} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

function ContentManager({ table }: { table: TableKey }) {
  const navigate = useNavigate();
  const save = useServerFn(upsertContentRow);
  const remove = useServerFn(deleteContentRow);
  const query = queryForTable(table);
  const { data: rows } = useSuspenseQuery(query as any) as { data: Record<string, unknown>[] };

  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const cfg = configs[table];

  function startNew() {
    setEditing({ ...cfg.defaults });
  }

  function startEdit(row: Record<string, unknown>) {
    setEditing({ ...row });
  }

  function update(key: string, value: unknown) {
    if (!editing) return;
    setEditing({ ...editing, [key]: value });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSubmitting(true);
    try {
      await save({ data: { table, row: editing } });
      toast.success(editing["id"] ? "Updated." : "Created.");
      setEditing(null);
      navigate({ to: "/admin/content" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this item?")) return;
    try {
      await remove({ data: { table, id } });
      toast.success("Deleted.");
      navigate({ to: "/admin/content" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete.");
    }
  }

  const displayFields = cfg.fields.filter((f) => f.type !== "textarea").slice(0, 2);

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={startNew}>
          <Plus className="mr-2 h-4 w-4" />
          Add {cfg.label.slice(0, -1)}
        </Button>
      </div>

      {editing ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{editing["id"] ? "Edit" : "New"}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
              {cfg.fields.map((field) => (
                <div key={field.key} className={field.type === "textarea" ? "md:col-span-2" : ""}>
                  <Label htmlFor={field.key}>{field.label}</Label>
                  {field.type === "textarea" ? (
                    <Textarea
                      id={field.key}
                      rows={3}
                      value={String(editing[field.key] ?? "")}
                      onChange={(e) => update(field.key, e.target.value)}
                      required={field.required}
                      className="mt-1.5"
                    />
                  ) : field.type === "checkbox" ? (
                    <div className="mt-2 flex items-center gap-2">
                      <Checkbox
                        id={field.key}
                        checked={Boolean(editing[field.key])}
                        onCheckedChange={(v) => update(field.key, Boolean(v))}
                      />
                      <Label htmlFor={field.key}>{field.label}</Label>
                    </div>
                  ) : (
                    <Input
                      id={field.key}
                      type={field.type === "number" ? "number" : "text"}
                      value={String(editing[field.key] ?? "")}
                      onChange={(e) =>
                        update(field.key, field.type === "number" ? Number(e.target.value) : e.target.value)
                      }
                      required={field.required}
                      className="mt-1.5"
                    />
                  )}
                </div>
              ))}
              <div className="flex gap-2 md:col-span-2">
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Saving…" : editing["id"] ? "Update" : "Create"}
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
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="border-b border-border">
              <tr>
                {displayFields.map((f) => (
                  <th key={f.key} className="px-4 py-2 text-left font-medium">
                    {f.label}
                  </th>
                ))}
                <th className="px-4 py-2 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((row) => (
                <tr key={String(row["id"])}>
                  {displayFields.map((f) => (
                    <td key={f.key} className="px-4 py-3">
                      {String(row[f.key as keyof typeof row] ?? "—").slice(0, 60)}
                    </td>
                  ))}
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => startEdit(row as Record<string, unknown>)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(String(row["id"]))}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={displayFields.length + 1} className="py-6 text-center text-muted-foreground">
                    No items yet.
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

function queryForTable(table: TableKey) {
  switch (table) {
    case "testimonials":
      return testimonialsQuery;
    case "faqs":
      return faqsQuery;
    case "gallery_items":
      return galleryQuery;
    case "industries":
      return industriesQuery;
    case "certifications":
      return certificationsQuery;
    case "blog_posts":
      return blogPostsQuery;
  }
}
