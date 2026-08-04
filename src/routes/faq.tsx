import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SiteShell, PageHero } from "@/components/site/SiteShell";
import { faqsQuery } from "@/lib/data";

export const Route = createFileRoute("/faq")({
  loader: ({ context }) => context.queryClient.ensureQueryData(faqsQuery),
  head: () => ({
    meta: [
      { title: "FAQ: MOQ, Lead Times, OEM & Payment Terms | JAFKA Brothers" },
      {
        name: "description",
        content:
          "Answers on minimum order quantities, OEM and private label services, lead times, samples, export markets and payment terms for glove orders.",
      },
      { property: "og:title", content: "Frequently Asked Questions | JAFKA Brothers" },
      {
        property: "og:description",
        content: "MOQ, lead times, OEM services, samples and payment terms explained.",
      },
    ],
  }),
  component: FaqPage,
});

function FaqPage() {
  const { data: faqs } = useSuspenseQuery(faqsQuery);

  return (
    <SiteShell>
      <PageHero
        eyebrow="FAQ"
        title="Buying from JAFKA Brothers"
        description="The questions importers and distributors ask us most often."
      />
      <div className="container-page max-w-3xl py-16">
        <Accordion type="single" collapsible className="w-full">
          {faqs.map((f) => (
            <AccordionItem key={f.id} value={f.id}>
              <AccordionTrigger className="text-left font-display text-base">
                {f.question}
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                {f.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </SiteShell>
  );
}
