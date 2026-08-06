import { useState } from "react";
import { Loader2 } from "lucide-react";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  company: z.string().trim().max(120).optional().or(z.literal("")),
  email: z.string().trim().email("Enter a valid email address").max(255),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  country: z.string().trim().max(80).optional().or(z.literal("")),
  quantity: z.string().trim().max(60).optional().or(z.literal("")),
  message: z.string().trim().max(2000).optional().or(z.literal("")),
});

export function InquiryForm({
  type = "contact",
  productId,
  productName,
  compact = false,
}: {
  type?: "contact" | "quote";
  productId?: string;
  productName?: string;
  compact?: boolean;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const parsed = schema.safeParse(Object.fromEntries(form) as Record<string, string>);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Please check the form");
      return;
    }
    setSubmitting(true);
    const d = parsed.data;
    const { error } = await supabase.from("inquiries").insert({
      type,
      name: d.name,
      email: d.email,
      company: d.company || null,
      phone: d.phone || null,
      country: d.country || null,
      quantity: d.quantity || null,
      message: d.message || null,
      product_id: productId ?? null,
      product_name: productName ?? null,
    });
    setSubmitting(false);
    if (error) {
      toast.error("We could not send your inquiry. Please try again or email us directly.");
      return;
    }
    setDone(true);
    toast.success("Thank you — our export team will respond within one business day.");
    event.currentTarget.reset();
  }

  if (done) {
    return (
      <div className="surface-panel p-6 text-center">
        <h3 className="font-display text-lg font-semibold">Inquiry received</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Our export sales team will contact you within one business day with pricing, lead times
          and sample options.
        </p>
        <Button className="mt-4" variant="outline" onClick={() => setDone(false)}>
          Send another inquiry
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
      {productName ? (
        <div className="sm:col-span-2 rounded-sm bg-muted px-3 py-2 text-sm text-muted-foreground">
          Quote request for <span className="font-semibold text-foreground">{productName}</span>
        </div>
      ) : null}
      <div>
        <Label htmlFor="name">Full name *</Label>
        <Input id="name" name="name" required maxLength={100} className="mt-1.5" />
      </div>
      <div>
        <Label htmlFor="company">Company</Label>
        <Input id="company" name="company" maxLength={120} className="mt-1.5" />
      </div>
      <div>
        <Label htmlFor="email">Business email *</Label>
        <Input id="email" name="email" type="email" required maxLength={255} className="mt-1.5" />
      </div>
      <div>
        <Label htmlFor="phone">Phone / WhatsApp</Label>
        <Input id="phone" name="phone" maxLength={40} className="mt-1.5" />
      </div>
      <div>
        <Label htmlFor="country">Country</Label>
        <Input id="country" name="country" maxLength={80} className="mt-1.5" />
      </div>
      <div>
        <Label htmlFor="quantity">Estimated quantity</Label>
        <Input
          id="quantity"
          name="quantity"
          placeholder="e.g. 5,000 pairs"
          maxLength={60}
          className="mt-1.5"
        />
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor="message">Requirements</Label>
        <Textarea
          id="message"
          name="message"
          rows={compact ? 3 : 5}
          maxLength={2000}
          placeholder="Sizes, colours, certifications, packaging or branding requirements"
          className="mt-1.5"
        />
      </div>
      <div className="sm:col-span-2">
        <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
          {submitting ? (
            <>
              <Loader2 className="mr-1 h-4 w-4 animate-spin" aria-hidden /> Sending…
            </>
          ) : type === "quote" ? (
            "Request Quote"
          ) : (
            "Send Inquiry"
          )}
        </Button>
      </div>
    </form>
  );
}
