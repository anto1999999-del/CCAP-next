import { Plus } from "@phosphor-icons/react/dist/ssr";
import type { Faq } from "@/lib/faqs";

/**
 * The home page FAQ, built on <details>.
 *
 * The answers are published as FAQPage structured data, so they must be in the
 * HTML whether or not anyone opens them. A closed <details> keeps its content
 * in the document, opens with the keyboard and announces its state with no
 * script, which the old accordion needed React state for.
 */
export default function HomeFaq({ faqs }: { faqs: readonly Faq[] }) {
  return (
    <section className="bg-night font-body py-14 text-white md:py-20">
      <div className="mx-auto grid w-full max-w-[1280px] gap-10 px-6 lg:grid-cols-12 lg:px-10">
        <div className="lg:col-span-4">
          <h2 className="font-display mb-3 text-[clamp(1.7rem,2.5vw,2.2rem)] leading-[1.05] font-semibold tracking-[-0.03em]">
            Frequently Asked Questions
          </h2>
          <p className="text-haze max-w-[36ch] text-[0.95rem] leading-relaxed">
            Everything you need to know about Central Coast Auto Parts
          </p>
        </div>

        <div className="space-y-2 lg:col-span-8">
          {faqs.map((faq) => (
            <details
              key={faq.question}
              className="home-faq border-night-line bg-night-raised rounded-control open:border-white/15 border transition-colors"
            >
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 px-5 py-4 text-[0.98rem] font-medium">
                {faq.question}
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.06]">
                  <Plus
                    size={16}
                    weight="bold"
                    aria-hidden="true"
                    className="home-faq-mark transition-transform duration-200"
                  />
                </span>
              </summary>
              <p className="text-haze max-w-[68ch] px-5 pb-5 text-[0.95rem] leading-relaxed">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
