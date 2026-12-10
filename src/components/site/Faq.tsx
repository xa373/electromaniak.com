import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { faq } from "@/data/content";

/** S13 — FAQ (blanc, #faq). */
export function Faq() {
  return (
    <section
      id="faq"
      aria-label="Questions fréquentes"
      className="py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.3em] text-neon">
          Questions fréquentes
        </p>
        <h2 className="mt-3 text-center text-3xl font-bold text-foreground md:text-4xl">
          Tout savoir avant de commander
        </h2>

        <Accordion
          type="single"
          collapsible
          className="mx-auto mt-12 max-w-3xl"
        >
          {faq.map((item, i) => (
            <AccordionItem
              key={item.question}
              value={`faq-${i}`}
              className="border-white/10"
            >
              <AccordionTrigger
                className="gap-4 py-5 text-left text-sm font-medium text-foreground/90 hover:text-neon hover:no-underline md:text-base [&>svg]:text-neon [&[data-state=open]]:text-neon"
              >
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="pb-5 text-sm leading-relaxed text-foreground/60">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
