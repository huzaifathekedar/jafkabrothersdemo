import { createFileRoute } from "@tanstack/react-router";
import { SiteShell, PageHero } from "@/components/site/SiteShell";
import { useSiteSettings } from "@/components/site/useSiteSettings";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms & Conditions | Jafka Brothers" },
      { name: "description", content: "Terms and conditions for using the Jafka Brothers website and requesting quotations." },
      { property: "og:title", content: "Terms & Conditions | Jafka Brothers" },
      { property: "og:description", content: "Terms and conditions for using the Jafka Brothers website and requesting quotations." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  const s = useSiteSettings();
  const year = new Date().getFullYear();

  return (
    <SiteShell>
      <PageHero
        eyebrow="Legal"
        title="Terms & Conditions"
        description="Please review these terms before using our website or submitting a quotation request."
      />

      <section className="container-page py-12 md:py-16">
        <div className="prose prose-sm max-w-3xl">
          <p className="text-muted-foreground">
            <strong>Last updated:</strong> {year}
          </p>

          <h2 className="mt-8 text-xl font-bold">Use of this website</h2>
          <p className="text-muted-foreground">
            This website is provided for business-to-business information and lead-generation purposes. By using this
            site, you agree to provide accurate information and to use the site lawfully.
          </p>

          <h2 className="mt-6 text-xl font-bold">Quotations and orders</h2>
          <p className="text-muted-foreground">
            Submitting a quotation request does not create a binding contract. All quotations are subject to product
            availability, raw-material pricing, shipping costs, customs requirements, and final written confirmation by
            {s.company_name}.
          </p>

          <h2 className="mt-6 text-xl font-bold">Intellectual property</h2>
          <p className="text-muted-foreground">
            All content, images, logos, and product information on this website are the property of {s.company_name} or
            its licensors and may not be copied, reproduced, or distributed without written permission.
          </p>

          <h2 className="mt-6 text-xl font-bold">Product information</h2>
          <p className="text-muted-foreground">
            We make every effort to ensure product descriptions, specifications, and images are accurate. However,
            specifications may change based on material availability and customer requirements. Confirm all details with
            our sales team before placing an order.
          </p>

          <h2 className="mt-6 text-xl font-bold">Limitation of liability</h2>
          <p className="text-muted-foreground">
            {s.company_name} is not liable for any indirect, incidental, or consequential damages arising from the use of
            this website or reliance on its content, to the maximum extent permitted by applicable law.
          </p>

          <h2 className="mt-6 text-xl font-bold">Governing law</h2>
          <p className="text-muted-foreground">
            These terms are governed by the laws of the Islamic Republic of Pakistan. Any disputes will be resolved
            through good-faith negotiation or the competent courts in Sialkot, Pakistan.
          </p>

          <h2 className="mt-6 text-xl font-bold">Contact</h2>
          <p className="text-muted-foreground">
            For questions about these terms, contact us at{" "}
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
