import { createFileRoute } from "@tanstack/react-router";
import { SiteShell, PageHero } from "@/components/site/SiteShell";
import { useSiteSettings } from "@/components/site/useSiteSettings";

export const Route = createFileRoute("/cookies")({
  head: () => ({
    meta: [
      { title: "Cookie Policy | JAFKA Brothers Safety Gloves" },
      {
        name: "description",
        content:
          "How JAFKA Brothers uses cookies and similar technologies on our industrial safety gloves website, and how to manage your preferences.",
      },
      { property: "og:title", content: "Cookie Policy | JAFKA Brothers" },
      {
        property: "og:description",
        content: "Details of the cookies used on the JAFKA Brothers website and how to control them.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://jafkabrothersdemo.lovable.app/cookies" }],
  }),
  component: CookiePolicyPage,
});

const COOKIES = [
  {
    name: "jafka-cookies",
    purpose: "Stores your cookie consent choice so the banner is not shown repeatedly.",
    type: "Essential",
    duration: "Persistent (until cleared)",
  },
  {
    name: "jafka-lang",
    purpose: "Remembers your selected site language (English or Arabic).",
    type: "Preference",
    duration: "Persistent (until cleared)",
  },
  {
    name: "Analytics cookies",
    purpose:
      "If enabled, third-party analytics (such as Google Analytics or Meta Pixel) measure page visits and traffic sources in aggregate.",
    type: "Analytics / Marketing",
    duration: "Set by the provider",
  },
];

function CookiePolicyPage() {
  const s = useSiteSettings();
  const year = new Date().getFullYear();

  return (
    <SiteShell>
      <PageHero
        eyebrow="Legal"
        title="Cookie Policy"
        description="What cookies this website uses, why we use them, and how you can control them."
      />

      <section className="container-page py-12 md:py-16">
        <div className="max-w-3xl space-y-6 text-sm leading-relaxed text-muted-foreground">
          <p>
            <strong className="text-foreground">Last updated:</strong> {year}
          </p>

          <div>
            <h2 className="text-xl font-bold text-foreground">What cookies are</h2>
            <p className="mt-2">
              Cookies are small text files stored in your browser. Similar technologies such as local
              storage are used for the same purposes. We use them to keep the site working correctly and,
              where you consent, to understand how the site is used.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-foreground">Cookies we use</h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[520px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-foreground">
                    <th className="py-2 pr-4 font-semibold">Name</th>
                    <th className="py-2 pr-4 font-semibold">Purpose</th>
                    <th className="py-2 pr-4 font-semibold">Type</th>
                    <th className="py-2 font-semibold">Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {COOKIES.map((c) => (
                    <tr key={c.name} className="border-b border-border/60 align-top">
                      <td className="py-2 pr-4 font-medium text-foreground">{c.name}</td>
                      <td className="py-2 pr-4">{c.purpose}</td>
                      <td className="py-2 pr-4">{c.type}</td>
                      <td className="py-2">{c.duration}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-bold text-foreground">Managing cookies</h2>
            <p className="mt-2">
              You can accept or decline non-essential cookies using the banner shown on your first visit.
              You can also delete or block cookies at any time through your browser settings. Blocking
              essential cookies may affect how parts of the site behave.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-foreground">Third-party tools</h2>
            <p className="mt-2">
              Where analytics or advertising tools are enabled, those providers may set their own cookies
              and process data under their own privacy policies. Clicking the WhatsApp button opens a
              third-party service governed by its own terms.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-foreground">Contact</h2>
            <p className="mt-2">
              Questions about this policy:{" "}
              <a href={`mailto:${s.general_email}`} className="text-primary underline">
                {s.general_email}
              </a>
            </p>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
