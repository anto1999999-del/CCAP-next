import type { Metadata } from "next";
import { withSeoOverride } from "@/lib/seo/override-store";
import {
  Certificate,
  Clock,
  EnvelopeSimple,
  MapPin,
  Phone,
} from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";
import Image from "next/image";
import JsonLd from "@/components/JsonLd";
import FaqSection from "@/components/FaqSection";
import ContactForm from "@/components/ContactForm";
import Container from "@/components/layout/Container";
import { YardHero } from "@/components/sections/MarketingSections";
import { CONTACT_FAQS, faqSchema } from "@/lib/faqs";
import { breadcrumbSchema } from "@/lib/schema/breadcrumbs";
import { site } from "@/lib/site";

const BASE_METADATA: Metadata = {
  title: "Contact Us | Central Coast Auto Parts Berkeley Vale",
  description:
    "Get in touch with Central Coast Auto Parts in Berkeley Vale NSW. Call 02 4388 1818, request a part quote, or visit us Mon, Fri 8am, 5pm, Sat 9am, 2pm.",
  alternates: { canonical: "/contact" },
};

type StoreDetail = {
  label: string;
  value: string;
  href: string | null;
  icon: Icon;
};

/**
 * The store details, as one list rather than three hand-copied blocks (the
 * original repeated the same wrapper, red tile and label markup for each).
 *
 * The hours are written the way the home page's contact section writes them,
 * not the shouted capitals the footer keeps for its own reasons.
 */
const STORE_DETAILS: readonly StoreDetail[] = [
  {
    label: "Address",
    value: site.address.displayLine,
    href: null,
    icon: MapPin,
  },
  {
    label: "Phone",
    value: site.contact.phone,
    href: `tel:${site.contact.phoneE164}`,
    icon: Phone,
  },
  {
    label: "Email",
    value: site.contact.email,
    href: `mailto:${site.contact.email}`,
    icon: EnvelopeSimple,
  },
  {
    label: "Hours",
    value: "Mon to Fri 8 am to 5 pm, Sat 9 am to 2 pm",
    href: null,
    icon: Clock,
  },
];

const HEADING =
  "font-display text-[clamp(1.7rem,2.5vw,2.2rem)] leading-[1.08] font-semibold tracking-[-0.03em]";

export default function ContactPage() {
  return (
    <div className="bg-night font-body">
      <JsonLd data={faqSchema(CONTACT_FAQS)} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ])}
      />

      <YardHero
        eyebrow="Berkeley Vale NSW"
        title="Contact Central Coast Auto Parts"
        subtitle="Call the yard, send an email, or come and see us. We answer the phone during trading hours and reply to email the same day."
        image={{
          src: "/images/16.webp",
          alt: "The Central Coast Auto Parts yard at Berkeley Vale",
        }}
        proof={[{ icon: Certificate, label: "Licensed NSW auto dismantler" }]}
      />

      {/*
        The ways to reach the yard beside the form, as on the home page. The
        page used to show the details in one block and the form in another
        further down, so a visitor read the phone number, scrolled, and met a
        second heading saying "Contact Us" again.
      */}
      <section className="bg-snow py-14 text-black md:py-20">
        <Container className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className={`${HEADING} mb-6`}>Our Store</h2>

            <ul className="space-y-2">
              {STORE_DETAILS.map(({ label, value, href, icon: Glyph }) => {
                const body = (
                  <>
                    <span className="bg-brand/10 text-brand rounded-control inline-flex h-10 w-10 shrink-0 items-center justify-center">
                      <Glyph size={19} weight="duotone" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="text-graphite block text-[13px]">
                        {label}
                      </span>
                      <span className="block text-[0.95rem] font-medium break-words">
                        {value}
                      </span>
                    </span>
                  </>
                );
                const row =
                  "rounded-control flex min-h-16 items-center gap-4 p-2";
                return (
                  <li key={label}>
                    {href ? (
                      <a
                        href={href}
                        className={`${row} transition-colors hover:bg-white`}
                      >
                        {body}
                      </a>
                    ) : (
                      <div className={row}>{body}</div>
                    )}
                  </li>
                );
              })}
            </ul>

            {/* What a visitor is coming to see, for "come and see us". */}
            <div className="rounded-tile relative mt-8 hidden aspect-[16/10] overflow-hidden lg:block">
              <Image
                src="/images/5.webp"
                alt="A Holden Colorado 7 under cover at the Berkeley Vale yard"
                fill
                sizes="480px"
                className="object-cover"
              />
            </div>
          </div>

          <div className="bg-night rounded-tile p-4 text-white sm:p-6 lg:col-span-7">
            <div className="px-1 pt-1 pb-6 sm:px-2">
              <p className="text-brand-text mb-3 text-sm font-semibold">
                Central Coast NSW
              </p>
              <h2 className={`${HEADING} mb-3`}>Contact Us</h2>
              <p className="text-haze max-w-[52ch] text-[0.95rem] leading-relaxed">
                Have a question or need assistance? Our team is here to help.
                Fill in the form below and we&apos;ll get back to you as soon as
                possible.
              </p>
            </div>
            <ContactForm />
          </div>
        </Container>
      </section>

      <FaqSection
        faqs={CONTACT_FAQS}
        intro="Everything you need to know about our services"
      />
    </div>
  );
}

/** The title agent's override for this page, when it has set one. */
export function generateMetadata(): Promise<Metadata> {
  return withSeoOverride("/contact", BASE_METADATA);
}
