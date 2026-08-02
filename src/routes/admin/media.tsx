import { createFileRoute } from "@tanstack/react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";

export const Route = createFileRoute("/admin/media")({
  head: () => ({
    meta: [
      { title: "Media Library | Admin | Jafka Brothers" },
      { name: "description", content: "Manage product images, certificates, and catalog PDFs." },
    ],
  }),
  component: MediaPage,
});

function MediaPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Media Library</h1>
        <p className="text-sm text-muted-foreground">Manage product images, certificates, and catalog PDFs.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-accent" />
            Coming soon
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          <p>
            A full media manager with drag-and-drop upload to secure storage will be added here. Until then, upload
            images and PDFs to your storage bucket and paste the public URL into products, certifications, or site
            settings.
          </p>
          <p className="mt-2">
            Supported file types: <strong>JPG, PNG, WebP, PDF</strong>.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
