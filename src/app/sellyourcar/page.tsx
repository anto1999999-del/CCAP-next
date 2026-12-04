import type { Metadata } from "next";
import { withSeoOverride } from "@/lib/seo/override-store";
import {
  Car,
  CarSimple,
  Certificate,
  ClipboardText,
  Gauge,
  HandCoins,
  Prohibit,
  Tag,
  Truck,
  Van,
  Warning,
  Wrench,
} from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";
import JsonLd from "@/components/JsonLd";
import FaqSection from "@/components/FaqSection";
import Container from "@/components/layout/Container";
import SellYourCarForm from "@/components/SellYourCarForm";
import { YardHero } from "@/components/sections/MarketingSections";
import { SELL_FAQS, SELL_STEPS, WE_BUY } from "@/lib/content/sell-your-car";
import { faqSchema } from "@/lib/faqs";
import { breadcrumbSchema } from "@/lib/schema/breadcrumbs";
import { sellYourCarServiceSchema } from "@/lib/schema/sell-your-car";

const BASE_METADATA: Metadata = {
  title: "Sell Your Car for Cash NSW | Central Coast Auto Parts",
  description:
    "Sell your car for cash on the Central Coast NSW. We buy damaged, unwanted and non-running cars and vans. Fast assessment and a free quote.",
  alternates: { canonical: "/sellyourcar" },
};

const HEADING =
  "font-display text-[clamp(1.7rem,2.5vw,2.2rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance";

/** By title, so the copy in sell-your-car.ts stays words only. */
const WE_BUY_ICONS: Record<string, Icon> = {
  "Damaged and written-off cars": Warning,
  "Cars that will not start": Wrench,
  "Unregistered and unroadworthy": Prohibit,
  "Vans, utes and light commercials": Van,
  "High-kilometre trade-ins": Gauge,
  "Most makes and models": CarSimple,
};

/** In step order: describe it, get a price, collection, payment. */
const STEP_ICONS: readonly Icon[] = [ClipboardText, Tag, Truck, HandCoins];

export default function SellYourCarPage() {
  return (
    <>
      <JsonLd data={sellYourCarServiceSchema()} />
      {/*
        The questions on the page, marked up so they can be quoted directly in
        a search result or by an answer engine rather than only being readable
        once somebody has opened the page.
      */}
      <JsonLd data={faqSchema(SELL_FAQS)} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Sell Your Car", path: "/sellyourcar" },
        ])}
      />

      {/*
        The hero carries the message. It used to say "SELL A CAR" and then the
        section below it said "SELL YOUR CAR" again, one on top of the other.
      */}
      <YardHero
        eyebrow="Berkeley Vale NSW"
        title="Sell your car"
        subtitle="Ready to sell your car hassle-free? Turn to our trusted team in Berkeley Vale. We buy cars in any condition, running or not, and pay on the spot."
        image={{
          src: "/images/3.webp",
          alt: "A Lexus IS bought in and waiting at the Central Coast Auto Parts yard",
        }}
        actions={[
          { href: "#sell-form", label: "Get a price" },
          { href: "/products", label: "Browse parts" },
        ]}
        proof={[{ icon: Certificate, label: "Licensed NSW auto dismantler" }]}
      />

      {/*
        One form on this page, which is the point of the page. The site-wide
        contact block used to sit directly beneath it, so somebody who had come
        to sell a car was shown two forms stacked one on the other and had to
        work out which one was for them.

        The form sits on a dark card on the light ground, as the home page's
        contact form does, with what the yard buys beside it: the question a
        seller has while filling it in is "will they take mine?".
      */}
      <section
        id="sell-form"
        className="bg-snow font-body scroll-mt-24 py-14 text-black md:py-20"
      >
        <Container className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <h2 className={`${HEADING} mb-3`}>Tell us about your car</h2>
            <p className="text-graphite mb-8 max-w-[56ch] text-[0.95rem] leading-relaxed">
              The more you can tell us, the closer our first number will be. We
              come back to you the same day wherever we can.
            </p>

            <div className="bg-night rounded-tile p-4 sm:p-6">
              <SellYourCarForm />
            </div>
          </div>

          <div className="lg:col-span-5">
            <p className="text-brand mb-3 text-sm font-semibold">What we buy</p>
            <h2 className={`${HEADING} mb-3`}>
              The car does not have to be worth fixing
            </h2>
            <p className="text-graphite mb-8 max-w-[46ch] text-[0.95rem] leading-relaxed">
              If it has parts other people still need, it is worth something to
              us.
            </p>

            <ul className="space-y-3">
              {WE_BUY.map((item, index) => {
                const Glyph = WE_BUY_ICONS[item.title] ?? Car;
                return (
                  <li
                    key={item.title}
                    className="home-reveal border-snow-line rounded-tile flex gap-4 border bg-white p-5"
                    style={{ "--i": index % 4 } as React.CSSProperties}
                  >
                    <span className="bg-brand/10 text-brand rounded-control inline-flex h-10 w-10 shrink-0 items-center justify-center">
                      <Glyph size={20} weight="duotone" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-display mb-1 text-[1.05rem] font-semibold tracking-tight">
                        {item.title}
                      </h3>
                      <p className="text-graphite text-[0.9rem] leading-relaxed">
                        {item.body}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </Container>
      </section>

      {/* Numbered because it is a sequence; the order is the information. */}
      <section className="bg-night font-body py-14 text-white md:py-20">
        <Container>
          <div className="mb-9 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-brand-text mb-3 text-sm font-semibold">
                How it works
              </p>
              <h2 className={HEADING}>From the form to being paid</h2>
            </div>
            <p className="text-haze max-w-[46ch] text-[0.95rem] leading-relaxed">
              Four steps, and none of them need the car to be running.
            </p>
          </div>

          <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SELL_STEPS.map((step, index) => {
              const Glyph = STEP_ICONS[index] ?? ClipboardText;
              return (
                <li
                  key={step.step}
                  className="home-reveal border-night-line bg-night-raised rounded-tile flex flex-col border p-6"
                  style={{ "--i": index } as React.CSSProperties}
                >
                  <div className="mb-6 flex items-center justify-between">
                    <span className="bg-brand/15 text-brand-text rounded-control inline-flex h-10 w-10 items-center justify-center">
                      <Glyph size={20} weight="duotone" aria-hidden="true" />
                    </span>
                    <span
                      aria-hidden="true"
                      className="font-display text-haze text-3xl font-semibold tracking-tight tabular-nums"
                    >
                      {step.step.padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="font-display mb-2 text-lg font-semibold tracking-tight">
                    {step.title}
                  </h3>
                  <p className="text-haze text-[0.9rem] leading-relaxed">
                    {step.body}
                  </p>
                </li>
              );
            })}
          </ol>
        </Container>
      </section>

      <FaqSection
        faqs={SELL_FAQS}
        intro="What people ask before they fill in the form"
      />
    </>
  );
}

/** The title agent's override for this page, when it has set one. */
export function generateMetadata(): Promise<Metadata> {
  return withSeoOverride("/sellyourcar", BASE_METADATA);
}
