import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Handshake, Globe2, PackageCheck, BadgeCheck , Loader2 } from "lucide-react";
import { SiteShell, PageHero } from "@/components/site/SiteShell";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/distributor")({
  head: () => ({
    meta: [
      { title: "Become a Distributor | Safety Gloves Supplier UAE | JAFKA Brothers" },
      {
        name: "description",
        content:
          "Apply to distribute JAFKA Brothers industrial safety gloves. Partner with an OEM safety gloves manufacturer in Pakistan supplying the UAE, Middle East and international markets.",
      },
      { property: "og:title", content: "Become a Distributor | JAFKA Brothers" },
      {
        property: "og:description",
        content:
          "Distributor registration for industrial safety gloves — oil & gas, mechanix, multi-purpose and gym & fitness lines.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://jafkabrothersdemo.lovable.app/distributor" }],
  }),
  component: DistributorPage,
});

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(100),
  company: z.string().trim().min(2, "Please enter your company name").max(120),
  email: z.string().trim().email("Enter a valid business email").max(255),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  country: z.string().trim().min(2, "Please enter your country").max(80),
  business_type: z.string().trim().min(2, "Please select a business type").max(80),
  years: z.string().trim().max(40).optional().or(z.literal("")),
  message: z.string().trim().max(2000).optional().or(z.literal("")),
});

const BUSINESS_TYPES = [
  "Distributor / Wholesaler",
  "Importer",
  "Retailer",
  "Safety equipment trader",
  "Industrial supplier",
  "Other",
];

const BENEFITS = [
  { icon: Handshake, title: "Exclusive territory options", text: "Territory-based partnerships available subject to volume commitments." },
  { icon: Globe2, title: "Export-ready documentation", text: "Full export paperwork, certificates and inspection reports with every shipment." },
  { icon: PackageCheck, title: "OEM & private label", text: "Your brand, your packaging — private label production across all four glove lines." },
  { icon: BadgeCheck, title: "Certified production", text: "ISO 9001:2015, CE, EN 388, EN 420 and ASTM aligned manufacturing." },
];

function DistributorPage() {
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    const parsed = schema.safeParse(
      Object.fromEntries(new FormData(formEl)) as Record<string, string>,
    );
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Please check the form");
      return;
    }
    const d = parsed.data;
    setSubmitting(true);
    const { error } = await supabase.from("inquiries").insert({
      type: "distributor",
      name: d.name,
      email: d.email,
      company: d.company,
      phone: d.phone || null,
      country: d.country,
      quantity: d.years ? `${d.years} years in business` : null,
      message: [`Business type: ${d.business_type}`, d.years ? `Years in business: ${d.years}` : null, d.message || null]
        .filter(Boolean)
        .join("\n"),
    });
    setSubmitting(false);
    if (error) {
      toast.error("We could not submit your application. Please try again or email us directly.");
      return;
    }
    formEl.reset();
    setDone(true);
    toast.success("Application received — our export team will be in touch.");
  }

  return (
    <SiteShell>
      <PageHero
        eyebrow="Partnerships"
        title="Become a JAFKA Brothers distributor"
        description="We are expanding our distributor network across the UAE, Middle East and international markets. Register below and our export team will review your application."
        image="/images/warehouse.jpg"
      />

      <section className="container-page py-12 md:py-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div>
            <h2 className="font-display text-2xl font-bold">Why partner with us</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
              {BENEFITS.map((b) => (
                <div key={b.title} className="surface-panel p-5">
                  <b.icon className="h-6 w-6 text-accent" aria-hidden />
                  <h3 className="mt-3 font-semibold">{b.title}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">{b.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="surface-panel p-6 md:p-8">
            <h2 className="font-display text-xl font-bold">Distributor registration</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              All fields marked * are required. Applications are reviewed within two business days.
            </p>

            {done ? (
              <div className="mt-6 rounded-sm bg-muted p-6 text-center">
                <h3 className="font-display text-lg font-semibold">Application received</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Thank you for your interest. Our export sales team will review your details and
                  contact you shortly.
                </p>
                <Button className="mt-4" variant="outline" onClick={() => setDone(false)}>
                  Submit another application
                </Button>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="d-name">Contact name *</Label>
                  <Input id="d-name" name="name" required maxLength={100} className="mt-1.5" />
                </div>
                <div>
                  <Label htmlFor="d-company">Company name *</Label>
                  <Input id="d-company" name="company" required maxLength={120} className="mt-1.5" />
                </div>
                <div>
                  <Label htmlFor="d-email">Business email *</Label>
                  <Input id="d-email" name="email" type="email" required maxLength={255} className="mt-1.5" />
                </div>
                <div>
                  <Label htmlFor="d-phone">Phone / WhatsApp</Label>
                  <Input id="d-phone" name="phone" maxLength={40} className="mt-1.5" />
                </div>
                <div>
                  <Label htmlFor="d-country">Country *</Label>
                  <Input id="d-country" name="country" required maxLength={80} className="mt-1.5" />
                </div>
                <div>
                  <Label htmlFor="d-type">Business type *</Label>
                  <select
                    id="d-type"
                    name="business_type"
                    required
                    defaultValue=""
                    className="mt-1.5 w-full rounded-sm border border-input bg-card px-3 py-2 text-sm"
                  >
                    <option value="" disabled>
                      Select business type
                    </option>
                    {BUSINESS_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="d-years">Years in business</Label>
                  <Input
                    id="d-years"
                    name="years"
                    maxLength={40}
                    placeholder="e.g. 8"
                    className="mt-1.5"
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="d-message">Message</Label>
                  <Textarea
                    id="d-message"
                    name="message"
                    rows={5}
                    maxLength={2000}
                    placeholder="Territories you cover, product lines of interest, expected annual volumes"
                    className="mt-1.5"
                  />
                </div>
                <div className="sm:col-span-2">
                  <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
                    {submitting ? (
                      <>
                        <Loader2 className="mr-1 h-4 w-4 animate-spin" aria-hidden /> Submitting…
                      </>
                    ) : (
                      "Submit application"
                    )}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
