import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { settingsQuery, DEFAULT_SETTINGS } from "@/lib/data";
import { updateSiteSettings } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const Route = createFileRoute("/admin/site-settings")({
  loader: ({ context: { queryClient } }) => {
    queryClient.ensureQueryData(settingsQuery);
  },
  head: () => ({
    meta: [
      { title: "Site Settings | Admin | Jafka Brothers" },
      { name: "description", content: "Update business contact details and global content." },
    ],
  }),
  component: SiteSettingsPage,
});

const fields: { key: keyof typeof DEFAULT_SETTINGS; label: string; multiline?: boolean }[] = [
  { key: "company_name", label: "Company name" },
  { key: "tagline", label: "Tagline", multiline: true },
  { key: "sales_email", label: "Sales email" },
  { key: "phone", label: "Phone" },
  { key: "whatsapp", label: "WhatsApp number (with country code)" },
  { key: "address", label: "Address", multiline: true },
  { key: "working_hours", label: "Working hours" },
  { key: "map_embed_url", label: "Google Maps embed URL", multiline: true },
  { key: "years_in_business", label: "Years in business" },
  { key: "annual_capacity", label: "Annual capacity" },
  { key: "export_countries", label: "Export countries", multiline: true },
  { key: "catalog_pdf_url", label: "Catalog PDF URL" },
];

function SiteSettingsPage() {
  const { data: settings } = useSuspenseQuery(settingsQuery);
  const save = useServerFn(updateSiteSettings);
  const navigate = useNavigate();

  const merged = { ...DEFAULT_SETTINGS, ...(settings ?? {}) };
  const [values, setValues] = useState(merged);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await save({ data: values });
      toast.success("Site settings saved.");
      navigate({ to: "/admin/site-settings" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save settings.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Site settings</h1>
        <p className="text-sm text-muted-foreground">Update contact details, capacity stats and global links.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Business information</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            {fields.map((field) => (
              <div key={field.key} className={field.multiline ? "md:col-span-2" : ""}>
                <Label htmlFor={field.key}>{field.label}</Label>
                {field.multiline ? (
                  <Textarea
                    id={field.key}
                    rows={3}
                    value={values[field.key]}
                    onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
                    className="mt-1.5"
                  />
                ) : (
                  <Input
                    id={field.key}
                    value={values[field.key]}
                    onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
                    className="mt-1.5"
                  />
                )}
              </div>
            ))}
          </CardContent>
        </Card>
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving…" : "Save settings"}
        </Button>
      </form>
    </div>
  );
}
