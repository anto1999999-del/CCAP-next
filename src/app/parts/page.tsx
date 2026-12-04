import type { Metadata } from "next";
import { withSeoOverride } from "@/lib/seo/override-store";
import Link from "next/link";
import {
  ArrowRight,
  ListChecks,
  MagnifyingGlass,
  ShieldCheck,
  Truck,
  Wrench,
} from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";
import Container from "@/components/layout/Container";
import SectionHeading from "@/components/layout/SectionHeading";
import JsonLd from "@/components/JsonLd";
import FaqSection from "@/components/FaqSection";
import { PART_CATEGORIES } from "@/lib/content/part-categories";
import { BUYING_STEPS, PARTS_FAQS } from "@/lib/content/parts-hub";
import { faqSchema } from "@/lib/faqs";
import { breadcrumbSchema } from "@/lib/schema/breadcrumbs";
import { site } from "@/lib/site";
import { stagger } from "@/components/ui/motion";
import PageHero, { PARTS_HERO_ACTIONS } from "@/components/layout/PageHero";
import { sentenceCase } from "@/lib/content/sentence-case";
import { PAGE_PHOTOS } from "@/lib/content/yard-photos";
import { CATEGORY_ICONS } from "@/components/ui/icons";

const BASE_METADATA: Metadata = {
  title: "Used Car Parts by Category NSW | Central Coast Auto Parts",
  description:
    "Used car parts by category in Berkeley Vale NSW. Engines, gearboxes, body panels, electrical, suspension and more, all inspected and warranted.",
  alternates: { canonical: "/parts" },
};

/**
 * One drawing per buying step, in step order: find it, check it fits, we
 * inspect it, it ships. By position because the steps have no key of their
 * own, and the content module is shared copy rather than presentation.
 */
const STEP_ICONS: readonly Icon[] = [
  MagnifyingGlass,
  ListChecks,
  ShieldCheck,
  Truck,
];

export default function PartsHubPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Parts by Category", path: "/parts" },
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Used car parts by category",
          numberOfItems: PART_CATEGORIES.length,
          itemListElement: PART_CATEGORIES.map((category, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: category.label,
            url: `${site.url}/parts/${category.slug}`,
          })),
        }}
      />

      <JsonLd data={faqSchema(PARTS_FAQS)} />

      <PageHero
        eyebrow={sentenceCase("USED AUTO PARTS, BERKELEY VALE NSW")}
        title="Used Car Parts by Category"
        subtitle="Central Coast Auto Parts stocks second-hand car parts across all major categories, all inspected, warranted and available for nationwide delivery from Berkeley Vale NSW."
        photo={PAGE_PHOTOS.partsHub}
        actions={PARTS_HERO_ACTIONS}
        trust
      />

      {/*
        On the light ground, like the home page's "What We Supply": the
        categories are the things you can buy, and white cards set them apart
        from the dark explanatory sections around them.
      */}
      <section className="bg-snow py-14 text-black md:py-20">
        <Container>
          <div className="mb-9 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <h2 className="heading-section">Browse by Category</h2>
            <p className="text-graphite max-w-[52ch] text-[0.95rem] leading-relaxed">
              Seven categories covering what comes off the cars in the yard.
              Every part is inspected, and the major components carry a
              warranty.
            </p>
          </div>

          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PART_CATEGORIES.map((category, index) => {
              const Glyph = CATEGORY_ICONS[category.slug] ?? Wrench;
              return (
                <li
                  key={category.slug}
                  className="home-reveal"
                  style={stagger(index % 4)}
                >
                  <Link
                    href={`/parts/${category.slug}`}
                    className="group border-snow-line rounded-tile flex h-full flex-col border bg-white p-6 sm:min-h-[200px] transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-20px_rgb(0_0_0/0.35)]"
                  >
                    <span className="bg-brand/10 text-brand rounded-control mb-6 inline-flex h-10 w-10 items-center justify-center">
                      <Glyph size={20} weight="duotone" aria-hidden="true" />
                    </span>
                    <h3 className="font-display text-lg font-semibold tracking-tight">
                      {category.label}
                    </h3>
                    <span className="text-brand mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold">
                      View {category.label.toLowerCase()}
                      <ArrowRight
                        size={15}
                        weight="bold"
                        aria-hidden="true"
                        className="transition-transform group-hover:translate-x-1"
                      />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      <section className="bg-night py-14 text-white md:py-20">
        <Container>
          <SectionHeading
            align="left"
            className="mb-9"
            eyebrow="Buying a used part"
            title="How it works"
            intro="Four things worth knowing before you order, whether it is your own car or a workshop job."
          />

          <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {BUYING_STEPS.map((step, index) => {
              const Glyph = STEP_ICONS[index] ?? Wrench;
              return (
                <li
                  key={step.title}
                  className="home-reveal border-night-line bg-night-raised rounded-tile border p-6"
                  style={stagger(index % 4)}
                >
                  <span className="bg-brand/15 text-brand-text rounded-control mb-6 inline-flex h-10 w-10 items-center justify-center">
                    <Glyph size={20} weight="duotone" aria-hidden="true" />
                  </span>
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
        faqs={PARTS_FAQS}
        intro="What people ask before buying a second-hand part"
      />
    </>
  );
}

/** The title agent's override for this page, when it has set one. */
export function generateMetadata(): Promise<Metadata> {
  return withSeoOverride("/parts", BASE_METADATA);
}
