import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import Container from "@/components/layout/Container";
import PageHero from "@/components/layout/PageHero";
import ContactFormSection from "@/components/ContactFormSection";
import { breadcrumbSchema } from "@/lib/schema/breadcrumbs";
import { PRIVACY_SECTIONS, PRIVACY_UPDATED } from "@/lib/content/privacy";

/**
 * Privacy and cookie policy.
 *
 * The page the cookie banner links to, so it has to exist and be real. Same
 * server-rendered layout as the terms page, from a content module, so the two
 * legal pages stay consistent and neither ships client JavaScript.
 */
export const metadata: Metadata = {
  title: "Privacy & Cookie Policy | Central Coast Auto Parts",
  description:
    "How Central Coast Auto Parts collects, uses and protects your personal information, and the cookies used on centralcoastautoparts.com.au.",
  alternates: { canonical: "/privacy" },
};

const BODY = "text-base leading-[1.75] text-gray-700";

export default function PrivacyPage() {
  return (
    <div className="bg-snow min-h-screen text-black">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Privacy & Cookie Policy", path: "/privacy" },
        ])}
      />

      <PageHero
        title="Privacy & Cookie Policy"
        subtitle="How we collect, use and protect your information, and the cookies this website uses."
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
            {PRIVACY_SECTIONS.map((section, index) => (
              <section key={section.title} className="py-8 first:pt-0">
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

                {section.bulletsIntro && (
                  <p className={`${BODY} mt-1 mb-2`}>{section.bulletsIntro}</p>
                )}

                {section.bullets && section.bullets.length > 0 && (
                  <ul
                    className={`${BODY} mb-1 marker:text-brand list-outside list-disc space-y-1.5 pl-5`}
                  >
                    {section.bullets.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          <footer className="border-snow-line mt-4 border-t pt-8">
            <p className="text-graphite text-[0.9rem]">
              Last updated {PRIVACY_UPDATED} &middot; Central Coast Auto Parts
            </p>
          </footer>
        </article>
      </Container>

      {/* Both bands are light here, so a rule marks where the policy ends. */}
      <ContactFormSection className="border-snow-line border-t" />
    </div>
  );
}
