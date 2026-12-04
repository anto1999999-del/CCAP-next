"use client";

import { useState } from "react";
import { Plus } from "@phosphor-icons/react/dist/ssr";
import Container from "@/components/layout/Container";
import type { Faq } from "@/lib/faqs";

/**
 * Accordion of frequently asked questions.
 *
 * Every answer stays in the DOM at all times and is collapsed with CSS
 * (`max-h-0` plus `opacity-0`) rather than being conditionally rendered. That
 * is deliberate and must not be "tidied up": these answers are published as
 * FAQPage structured data and can appear directly in search results, so they
 * need to be present in the markup whether or not a visitor has opened them.
 *
 * Laid out as the home page's FAQ is (heading on the left, one stack of
 * questions on the right, a plus that turns to a cross) so the question lists
 * on Contact, Sell your car, Parts and Products read as the same component.
 * One stack rather than two columns: opening a question then moves only what
 * is below it, never the column beside it.
 *
 * Kept on React state rather than the home page's <details>: here opening one
 * question closes the last, and the redesign changed how this looks, not how
 * it behaves.
 */
export default function FaqSection({
  faqs,
  intro = "Everything you need to know about Central Coast Auto Parts",
}: {
  faqs: readonly Faq[];
  intro?: string;
}) {
  const [openQuestion, setOpenQuestion] = useState<string | null>(null);

  return (
    <div className="bg-night font-body py-14 text-white md:py-20">
      <Container className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 className="font-display mb-3 text-[clamp(1.7rem,2.5vw,2.2rem)] leading-[1.08] font-semibold tracking-[-0.03em]">
            Frequently Asked Questions
          </h2>
          <p className="text-haze max-w-[36ch] text-[0.95rem] leading-relaxed">
            {intro}
          </p>
        </div>

        <div className="space-y-2 lg:col-span-8">
          {faqs.map((faq) => {
            const isOpen = openQuestion === faq.question;
            /* Keyed on the question rather than an index, so the ids stay
               stable if the list is reordered. */
            const id = faq.question
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .slice(0, 60);

            return (
              <div
                key={faq.question}
                className={`bg-night-raised rounded-control border transition-colors ${
                  isOpen ? "border-white/15" : "border-night-line"
                }`}
              >
                <button
                  id={`faq-button-${id}`}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${id}`}
                  onClick={() => setOpenQuestion(isOpen ? null : faq.question)}
                  className="flex min-h-14 w-full items-center justify-between gap-6 px-5 py-4 text-left text-[0.98rem] font-medium"
                >
                  {faq.question}
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.06]">
                    <Plus
                      size={16}
                      weight="bold"
                      aria-hidden="true"
                      className={`transition-transform duration-200 ${isOpen ? "rotate-45" : ""}`}
                    />
                  </span>
                </button>

                <div
                  id={`faq-panel-${id}`}
                  role="region"
                  aria-labelledby={`faq-button-${id}`}
                  className={`overflow-hidden transition-all duration-300 ${
                    isOpen ? "max-h-[32rem] opacity-100" : "max-h-0 opacity-0"
                  }`}
                >
                  <p className="text-haze max-w-[68ch] px-5 pb-5 text-[0.95rem] leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </div>
  );
}
