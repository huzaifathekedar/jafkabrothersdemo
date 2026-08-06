import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { inquiriesQuery, productsQuery } from "@/lib/data";
import { updateInquiry, deleteInquiry } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trash2, Eye } from "lucide-react";

export const Route = createFileRoute("/admin/inquiries")({
  loader: ({ context: { queryClient } }) => {
    queryClient.ensureQueryData(inquiriesQuery);
    queryClient.ensureQueryData(productsQuery);
  },
  head: () => ({
    meta: [
      { title: "Inquiries | Admin | JAFKA Brothers" },
      { name: "description", content: "Manage sales leads and quote requests." },
    ],
  }),
  component: InquiriesPage,
});

const statusOptions = ["new", "contacted", "qualified", "proposal_sent", "closed_won", "closed_lost"];

const TYPE_TABS = [
  { key: "all", label: "All" },
  { key: "quote", label: "Quote Requests" },
  { key: "contact", label: "Contact" },
  { key: "distributor", label: "Distributor Applications" },
  { key: "chat", label: "Live Chat" },
] as const;

const TYPE_LABELS: Record<string, string> = {
  contact: "Contact",
  quote: "Quote request",
  distributor: "Distributor application",
  chat: "Live chat",
};

function InquiriesPage() {
  const { data: inquiries } = useSuspenseQuery(inquiriesQuery);
  const { data: products } = useSuspenseQuery(productsQuery);
  const save = useServerFn(updateInquiry);
  const remove = useServerFn(deleteInquiry);
  const navigate = useNavigate();

  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = inquiries.find((i) => i.id === selectedId);
  const visible = inquiries.filter((i) => typeFilter === "all" || i.type === typeFilter);

  const productMap = new Map(products.map((p) => [p.id, p.name]));


  async function handleStatusChange(status: string) {
    if (!selected) return;
    try {
      await save({ data: { id: selected.id, status, notes: selected.notes } });
      toast.success("Status updated.");
      navigate({ to: "/admin/inquiries" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update inquiry.");
    }
  }

  async function handleNotesUpdate(notes: string) {
    if (!selected) return;
    try {
      await save({ data: { id: selected.id, status: selected.status, notes } });
      toast.success("Notes saved.");
      navigate({ to: "/admin/inquiries" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update inquiry.");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this inquiry?")) return;
    try {
      await remove({ data: { id } });
      toast.success("Inquiry deleted.");
      if (selectedId === id) setSelectedId(null);
      navigate({ to: "/admin/inquiries" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete inquiry.");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Inquiries</h1>
        <p className="text-sm text-muted-foreground">Review and manage sales leads.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {TYPE_TABS.map((tab) => {
          const count =
            tab.key === "all"
              ? inquiries.length
              : inquiries.filter((i) => i.type === tab.key).length;
          return (
            <button
              key={tab.key}
              onClick={() => setTypeFilter(tab.key)}
              className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                typeFilter === tab.key
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border hover:bg-muted"
              }`}
            >
              {tab.label} ({count})
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base">
              {TYPE_TABS.find((t) => t.key === typeFilter)?.label ?? "All"} · {visible.length}
            </CardTitle>
          </CardHeader>
          <CardContent className="max-h-[70vh] overflow-auto">
            <div className="space-y-2">
              {visible.map((inquiry) => (
                <button
                  key={inquiry.id}
                  onClick={() => setSelectedId(inquiry.id)}
                  className={`w-full rounded-md border p-3 text-left transition-colors ${
                    selectedId === inquiry.id ? "border-primary bg-primary/5" : "border-border hover:bg-muted"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">{inquiry.name}</span>
                    <Badge variant={inquiry.status === "new" ? "default" : "secondary"}>{inquiry.status}</Badge>
                  </div>
                  <p className="mt-1 text-xs font-medium text-primary">
                    {TYPE_LABELS[inquiry.type] ?? inquiry.type}
                  </p>
                  <p className="text-xs text-muted-foreground">{inquiry.email}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(inquiry.created_at).toLocaleDateString()}
                  </p>
                </button>
              ))}
              {visible.length === 0 ? (
                <p className="text-sm text-muted-foreground">No inquiries in this view.</p>
              ) : null}
            </div>
          </CardContent>
        </Card>


        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Inquiry details</CardTitle>
          </CardHeader>
          <CardContent>
            {selected ? (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label className="text-xs text-muted-foreground">Name</Label>
                    <p className="font-medium">{selected.name}</p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Company</Label>
                    <p>{selected.company ?? "—"}</p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Email</Label>
                    <p>{selected.email}</p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Phone</Label>
                    <p>{selected.phone ?? "—"}</p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Country</Label>
                    <p>{selected.country ?? "—"}</p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Quantity</Label>
                    <p>{selected.quantity ?? "—"}</p>
                  </div>
                  <div className="sm:col-span-2">
                    <Label className="text-xs text-muted-foreground">Product</Label>
                    <p>
                      {selected.product_name
                        ? selected.product_name
                        : selected.product_id
                          ? productMap.get(selected.product_id) ?? selected.product_id
                          : "General inquiry"}
                    </p>
                  </div>
                  <div className="sm:col-span-2">
                    <Label className="text-xs text-muted-foreground">Message</Label>
                    <p className="whitespace-pre-wrap text-sm">{selected.message ?? "—"}</p>
                  </div>
                </div>

                <div>
                  <Label htmlFor="status">Status</Label>
                  <Select value={selected.status} onValueChange={handleStatusChange}>
                    <SelectTrigger id="status" className="mt-1.5 w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {statusOptions.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s.replace(/_/g, " ")}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="notes">Internal notes</Label>
                  <Textarea
                    id="notes"
                    rows={4}
                    defaultValue={selected.notes ?? ""}
                    onBlur={(e) => handleNotesUpdate(e.target.value)}
                    className="mt-1.5"
                  />
                  <p className="mt-1 text-xs text-muted-foreground">Notes save automatically on blur.</p>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" asChild>
                    <a href={`mailto:${selected.email}`}>
                      <Eye className="mr-2 h-4 w-4" />
                      Reply by email
                    </a>
                  </Button>
                  <Button variant="destructive" onClick={() => handleDelete(selected.id)}>
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Select an inquiry to view details.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
