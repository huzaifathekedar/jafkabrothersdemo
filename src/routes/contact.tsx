import { createFileRoute } from "@tanstack/react-router";
import { Mail, MapPin, Phone, Clock, MessageCircle } from "lucide-react";
import { SiteShell, PageHero } from "@/components/site/SiteShell";
import { InquiryForm } from "@/components/site/InquiryForm";
import { useSiteSettings } from "@/components/site/useSiteSettings";
import { settingsQuery } from "@/lib/data";

export const Route = createFileRoute("/contact")({
  loader: ({ context }) => context.queryClient.ensureQueryData(settingsQuery),
  head: () => ({
    meta: [
      { title: "Contact & Request a Quote | Jafka Brothers Gloves" },
      {
        name: "description",
        content:
          "Contact our export sales team for glove pricing, samples and OEM enquiries. Phone, WhatsApp, email and factory address in Sialkot, Pakistan.",
      },
      { property: "og:title", content: "Contact Jafka Brothers" },
      {
        property: "og:description",
        content: "Request a quote for industrial, medical and safety gloves.",
      },
    ],
  }),
  component: Contact,
});

function Contact() {
  const s = useSiteSettings();

  return (
    <SiteShell>
      <PageHero
        eyebrow="Contact"
        title="Talk to our export sales team"
        description="Tell us your specification and quantity — we respond within one business day with pricing and lead times."
      />

      <div className="container-page grid gap-10 py-16 lg:grid-cols-[1.2fr_1fr]">
        <div className="surface-panel p-6 md:p-8">
          <h2 className="font-display text-xl font-bold">Send an inquiry</h2>
          <div className="mt-6">
            <InquiryForm type="contact" />
          </div>
        </div>

        <aside className="space-y-6">
          <div className="surface-panel p-6">
            <h2 className="font-display text-lg font-semibold">Head office &amp; factory</h2>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                <span>{s.address}</span>
              </li>
              <li className="flex gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                <a href={`tel:${s.phone.replace(/\s/g, "")}`} className="hover:underline">
                  {s.phone}
                </a>
              </li>
              <li className="flex gap-3">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                <a
                  href={`https://wa.me/${s.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  WhatsApp our sales desk
                </a>
              </li>
              <li className="flex gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                <a href={`mailto:${s.sales_email}`} className="hover:underline">
                  {s.sales_email}
                </a>
              </li>
              <li className="flex gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                <span>{s.working_hours}</span>
              </li>
            </ul>
          </div>

          <div className="overflow-hidden surface-panel">
            <iframe
              src={s.map_embed_url}
              title="Factory location map"
              loading="lazy"
              className="h-72 w-full border-0"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </aside>
      </div>
    </SiteShell>
  );
}
