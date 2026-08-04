import { createFileRoute } from "@tanstack/react-router";
import { SiteShell, PageHero } from "@/components/site/SiteShell";
import { useSiteSettings } from "@/components/site/useSiteSettings";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy | JAFKA Brothers" },
      { name: "description", content: "Learn how JAFKA Brothers collects, uses, and protects your information." },
      { property: "og:title", content: "Privacy Policy | JAFKA Brothers" },
      { property: "og:description", content: "Learn how JAFKA Brothers collects, uses, and protects your information." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  const s = useSiteSettings();
  const year = new Date().getFullYear();

  return (
    <SiteShell>
      <PageHero
        eyebrow="Legal"
        title="Privacy Policy"
        description="This page explains how we handle information submitted through our website and inquiry forms."
      />

      <section className="container-page py-12 md:py-16">
        <div className="prose prose-sm max-w-3xl">
          <p className="text-muted-foreground">
            <strong>Last updated:</strong> {year}
          </p>

          <h2 className="mt-8 text-xl font-bold">Information we collect</h2>
          <p className="text-muted-foreground">
            When you submit an inquiry or quote request, we collect your name, company name, email address, phone number,
            country, and any message you choose to provide. This information is used solely to respond to your request
            and manage our business relationship.
          </p>

          <h2 className="mt-6 text-xl font-bold">How we use your information</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
            <li>To respond to your questions and quotation requests.</li>
            <li>To process and manage orders and shipments.</li>
            <li>To improve our products, services, and customer experience.</li>
            <li>To comply with applicable legal and regulatory requirements.</li>
          </ul>

          <h2 className="mt-6 text-xl font-bold">Information sharing</h2>
          <p className="text-muted-foreground">
            We do not sell or rent your personal information. We may share information with trusted service providers
            (such as shipping partners and payment processors) only when necessary to fulfil your request and under
            appropriate confidentiality obligations.
          </p>

          <h2 className="mt-6 text-xl font-bold">Data security</h2>
          <p className="text-muted-foreground">
            We use industry-standard technical and organisational measures to protect the information we collect.
            However, no method of transmission over the internet is completely secure.
          </p>

          <h2 className="mt-6 text-xl font-bold">Cookies</h2>
          <p className="text-muted-foreground">
            Our website uses cookies to remember your language preference and cookie-consent choice. You can manage or
            disable cookies through your browser settings.
          </p>

          <h2 className="mt-6 text-xl font-bold">Your rights</h2>
          <p className="text-muted-foreground">
            You may request access to, correction of, or deletion of your personal information by contacting us at{" "}
            <a href={`mailto:${s.sales_email}`} className="text-primary underline">
              {s.sales_email}
            </a>
            .
          </p>

          <h2 className="mt-6 text-xl font-bold">Contact us</h2>
          <p className="text-muted-foreground">
            If you have any questions about this Privacy Policy, please contact us at{" "}
            <a href={`mailto:${s.sales_email}`} className="text-primary underline">
              {s.sales_email}
            </a>
            .
          </p>
        </div>
      </section>
    </SiteShell>
  );
}
