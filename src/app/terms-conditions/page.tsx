import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import Container from "@/components/layout/Container";
import PageHero from "@/components/layout/PageHero";
import ContactFormSection from "@/components/ContactFormSection";
import { breadcrumbSchema } from "@/lib/schema/breadcrumbs";
import { TERMS_SECTIONS } from "@/lib/content/terms";

/**
 * Terms and conditions.
 *
 * The live page has no metadata of its own, so it inherits the home page's
 * title and description, two pages telling Google they are the same thing,
 * which is a duplicate-content signal for nothing. It also has 23 `h2`
 * headings and no `h1`. Both are fixed here.
 *
 * Rendered entirely on the server. The original pulled in framer-motion to fade
 * the sections in on load, which meant shipping an animation library and making
 * the whole page a client component to animate static legal text. The finished
 * appearance is identical.
 */
export const metadata: Metadata = {
  title: "Terms & Conditions | Central Coast Auto Parts",
  description:
    "Warranty, returns and purchase conditions for used car parts from Central Coast Auto Parts, Berkeley Vale NSW. 3-month parts warranty, 14-day returns.",
  alternates: { canonical: "/terms-conditions" },
};

/** Shared body type so every paragraph in a section matches. */
const BODY = "text-base leading-[1.75] text-gray-700";

export default function TermsPage() {
  return (
    <div className="bg-snow min-h-screen text-black">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Terms & Conditions", path: "/terms-conditions" },
        ])}
      />

      <PageHero
        title="Terms & Conditions"
        subtitle="Please read these terms carefully. By purchasing from Central Coast Auto Parts you agree to the following conditions."
      />

      {/*
        Dark text on the light ground, held to a reading measure and set on
        the same left edge as the heading above it. A legal page is read line
        by line, and a line much past seventy characters is where readers
        start losing their place.
      */}
      <Container as="section" className="py-14 md:py-20">
        <article className="max-w-[68ch]">
          <div className="divide-snow-line divide-y">
            {TERMS_SECTIONS.map((section, index) => (
              <section key={section.title} className="py-8 first:pt-0">
                {/*
                  These asked for a font called Prata, which was never loaded
                  anywhere in the codebase, so they fell back to the browser's
                  default serif while the rest of the site is Arial. Owner's call,
                  19 Aug 2026: drop it and use the site font.
                */}
                <h2 className="font-display mb-3 text-[1.3rem] leading-snug font-semibold tracking-[-0.02em]">
                  <span className="text-brand tabular-nums">{index + 1}.</span>{" "}
                  {section.title}
                </h2>

                {section.intro && (
                  <p className="mb-3 text-base leading-[1.75] text-black">
                    {section.intro}
                  </p>
                )}

                {section.body && <p className={`${BODY} mb-3`}>{section.body}</p>}

                {section.clauses?.map((clause) => (
                  <p key={clause} className={`${BODY} mb-3 last:mb-0`}>
                    {clause}
                  </p>
                ))}

                {section.bulletsIntro && (
                  <p className={`${BODY} mt-1 mb-2`}>{section.bulletsIntro}</p>
                )}

                {section.bullets && section.bullets.length > 0 && (
                  <ul className={`${BODY} mb-3 marker:text-brand list-outside list-disc space-y-1.5 pl-5`}>
                    {section.bullets.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                )}

                {section.footer && <p className={BODY}>{section.footer}</p>}
              </section>
            ))}
          </div>

          <footer className="border-snow-line mt-4 border-t pt-8">
            <p className="text-graphite text-[0.9rem]">
              Last updated · Central Coast Auto Parts
            </p>
          </footer>
        </article>
      </Container>

      {/*
        The live site shows a contact form here, supplied by the footer, which
        rendered it on every page not named in two hardcoded lists. That block
        existed in two slightly different versions, the footer's and the one
        Home, About, Contact and Sell Your Car embedded directly, with
        different heading sizes and rule widths. One component is now used
        everywhere, so every page presents the same form.
      */}
      {/* Both bands are light here, so a rule marks where the policy ends. */}
      <ContactFormSection className="border-snow-line border-t" />
    </div>
  );
}
