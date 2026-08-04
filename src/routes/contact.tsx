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
      { title: "Contact & Request a Quote | JAFKA Brothers Gloves" },
      {
        name: "description",
        content:
          "Contact our Dubai sales team for glove pricing, samples and OEM enquiries. Phone, WhatsApp, email and working hours.",
      },
      { property: "og:title", content: "Contact JAFKA Brothers" },
      {
        property: "og:description",
        content: "Request a quote for industrial safety gloves from our Dubai office.",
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
            <h2 className="font-display text-lg font-semibold">Office &amp; factory</h2>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                <span>
                  Office: {s.office_location}
                  <br />
                  Factory: {s.factory_location}
                </span>
              </li>
              <li className="flex gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                <span>
                  <a href={`tel:${s.phone.replace(/\s/g, "")}`} className="hover:underline">
                    {s.phone}
                  </a>{" "}
                  (Phone / WhatsApp)
                  <br />
                  <a href={`tel:${s.mobile.replace(/\s/g, "")}`} className="hover:underline">
                    {s.mobile}
                  </a>{" "}
                  (Mobile)
                </span>
              </li>
              <li className="flex gap-3">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                <a
                  href={`https://wa.me/${s.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  WhatsApp {s.sales_manager}, Sales Manager
                </a>
              </li>
              <li className="flex gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                <span>
                  <a href={`mailto:${s.sales_email}`} className="hover:underline">
                    {s.sales_email}
                  </a>{" "}
                  (Sales)
                  <br />
                  <a href={`mailto:${s.general_email}`} className="hover:underline">
                    {s.general_email}
                  </a>{" "}
                  (General)
                  <br />
                  <a href={`mailto:${s.support_email}`} className="hover:underline">
                    {s.support_email}
                  </a>{" "}
                  (Support)
                </span>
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
