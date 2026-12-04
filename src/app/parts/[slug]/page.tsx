import type { Metadata } from "next";
import { withSeoOverride } from "@/lib/seo/override-store";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  ChatCircleText,
  CheckCircle,
  MagnifyingGlass,
  Plus,
  ShieldCheck,
  Truck,
  Wrench,
} from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";
import JsonLd from "@/components/JsonLd";
import CategoryHero, {
  CATEGORY_ICONS,
  YARD_PHOTO_ROTATION,
} from "@/components/parts/CategoryHero";
import InStockParts from "@/components/parts/InStockParts";
import Container from "@/components/layout/Container";
import {
  PART_CATEGORIES,
  findPartCategory,
  type PartCategory,
} from "@/lib/content/part-categories";
import { breadcrumbSchema } from "@/lib/schema/breadcrumbs";
import { site } from "@/lib/site";

type Params = Promise<{ slug: string }>;

/** Seven pages, all known at build time. */
/*
  Rebuilt daily rather than once per deploy. The page shows live stock (a count,
  and a grid of parts that link into the catalogue), and parts sell every day:
  frozen at build time, the count drifts and the grid starts linking to parts
  that are gone. Daily matches the nightly catalogue sync and the sitemap.
*/
export const revalidate = 86400;

export function generateStaticParams() {
  return PART_CATEGORIES.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = findPartCategory(slug);
  if (!category) return {};

  // Carried from the live page unchanged: these titles and descriptions are
  // what rank, and are not to be rewritten as part of a rebuild. The title
  // agent may lay a measured change over them; removing it restores these.
  return withSeoOverride(`/parts/${category.slug}`, {
    title: category.title,
    description: category.description,
    alternates: { canonical: `/parts/${category.slug}` },
    openGraph: {
      title: category.title,
      description: category.description,
      type: "website",
      url: `${site.url}/parts/${category.slug}`,
      /*
        Repeated, not inherited. A page that sets `openGraph` replaces the
        parent's whole object rather than merging into it, so leaving this out
        meant these seven pages shared with no image at all while every other
        page on the site had one.
      */
      images: [{ url: site.logo }],
    },
  });
}

/** Reasons to buy here, the same four on every category page. */
const REASONS: readonly {
  icon: Icon;
  title: string;
  description: string;
}[] = [
  {
    icon: ShieldCheck,
    title: "Warranty on Major Parts",
    description:
      "Major components are sold with warranty so you can buy with confidence.",
  },
  {
    icon: Truck,
    title: "Fast Dispatch Australia-Wide",
    description:
      "Same-day dispatch where possible. We freight to Sydney, Newcastle, Brisbane, Melbourne and beyond.",
  },
  {
    icon: MagnifyingGlass,
    title: "Inspected Before Dispatch",
    description:
      "Every part is checked by our team before it leaves our yard in Berkeley Vale NSW.",
  },
  {
    icon: ChatCircleText,
    title: "Honest Expert Advice",
    description: `Call ${site.contact.phone} to speak directly with our team about compatibility and condition.`,
  },
];

/** The section heading size from the design system, used on light and dark. */
const H2 =
  "font-display text-[clamp(1.7rem,2.5vw,2.2rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance";

export default async function PartCategoryPage({ params }: { params: Params }) {
  const { slug } = await params;
  const category = findPartCategory(slug);

  /*
    The live site redirects an unknown slug back to /parts. That is a soft 404:
    a made-up address answers 200 through a redirect, and search engines are
    told a page exists where none does. There are seven of these pages and no
    others, so anything else is genuinely not a page.
  */
  if (!category) notFound();

  const others = PART_CATEGORIES.filter((other) => other.slug !== category.slug);

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Parts by Category", path: "/parts" },
          { name: category.label, path: `/parts/${category.slug}` },
        ])}
      />
      {/*
        The questions were on the page already but only as markup, so they could
        not appear as a rich result. Same wording, now legible to a crawler.
      */}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: category.faq.map((entry) => ({
            "@type": "Question",
            name: entry.question,
            acceptedAnswer: { "@type": "Answer", text: entry.answer },
          })),
        }}
      />

      <CategoryHero
        tagline={category.tagline}
        heading={category.h1}
        intro={category.intro}
        photo={
          YARD_PHOTO_ROTATION[
            PART_CATEGORIES.findIndex((entry) => entry.slug === category.slug) %
              YARD_PHOTO_ROTATION.length
          ]
        }
      />

      {/*
        The page's long-form copy, on the light ground so it reads like an
        article: dark text on a pale page, a line held to about seventy
        characters and looser leading than the cards around it. Wider than
        that and the eye loses its place on the way back to the next line.
      */}
      <section className="bg-snow py-14 text-black md:py-20">
        <Container>
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <h2 className={`${H2} mb-5`}>What We Stock</h2>
              <p className="max-w-[68ch] text-base leading-[1.75] text-gray-700">
                {category.body}
              </p>
              <p className="text-graphite mt-5 max-w-[68ch] text-[0.95rem] leading-relaxed">
                <span className="font-semibold text-black">Common makes:</span>{" "}
                {category.makes}
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <StockLink category={category} />
                <Link
                  href="/contact"
                  className="border-snow-line rounded-control inline-flex h-11 items-center border bg-white px-5 text-sm font-semibold text-black transition-colors hover:border-gray-300"
                >
                  Can&apos;t find it? Ask us
                </Link>
              </div>
            </div>

            <ul className="border-snow-line rounded-tile grid grid-cols-2 gap-x-6 gap-y-4 border bg-white p-6 sm:p-8 lg:col-span-5">
              {category.items.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <CheckCircle
                    size={20}
                    weight="duotone"
                    aria-hidden="true"
                    className="text-brand mt-px shrink-0"
                  />
                  <span className="text-[0.95rem] leading-snug text-gray-800">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {/*
        The stock grid opens without top padding of its own, so after the
        light band it would sit flush against it. Padded only when the grid
        actually renders: with no stock it renders nothing, and an empty dark
        strip between two sections would look like a fault.
      */}
      {category.partType ? (
        <div className="bg-night [&:has(>section)]:pt-14 md:[&:has(>section)]:pt-20">
          <InStockParts
            filters={{ partType: category.partType }}
            heading={`Shop ${category.label}`}
            viewAllHref={`/products?part_type=${encodeURIComponent(category.partType)}`}
            viewAllLabel={`See all ${category.label.toLowerCase()}`}
          />
        </div>
      ) : null}

      <section className="bg-night py-14 text-white md:py-20">
        <Container>
          <h2 className={`${H2} mb-9 max-w-[24ch]`}>
            Why Buy From {site.name}?
          </h2>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {REASONS.map((reason, index) => {
              const Glyph = reason.icon;
              return (
                <li
                  key={reason.title}
                  className="home-reveal border-night-line bg-night-raised rounded-tile border p-6"
                  style={{ "--i": index % 4 } as React.CSSProperties}
                >
                  <span className="bg-brand/15 text-brand-text rounded-control mb-6 inline-flex h-10 w-10 items-center justify-center">
                    <Glyph size={20} weight="duotone" aria-hidden="true" />
                  </span>
                  <h3 className="font-display mb-2 text-lg font-semibold tracking-tight">
                    {reason.title}
                  </h3>
                  <p className="text-haze text-[0.9rem] leading-relaxed">
                    {reason.description}
                  </p>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      {/*
        Built on <details>, like the home page's questions. The answers are
        also published as FAQPage data above, so they must be in the HTML
        whether or not anyone opens them, and a closed <details> keeps them
        there with no script. On the light ground so the page keeps
        alternating light and dark whether or not it has a stock grid.
      */}
      <section className="bg-snow py-14 text-black md:py-20">
        <Container className="grid gap-10 lg:grid-cols-12">
          <h2 className={`${H2} lg:col-span-4`}>Frequently Asked Questions</h2>

          <div className="space-y-2 lg:col-span-8">
            {category.faq.map((entry) => (
              <details
                key={entry.question}
                className="home-faq border-snow-line rounded-control border bg-white transition-colors open:border-gray-300"
              >
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 px-5 py-4 text-[0.98rem] font-medium">
                  <h3>{entry.question}</h3>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black/[0.05]">
                    <Plus
                      size={16}
                      weight="bold"
                      aria-hidden="true"
                      className="home-faq-mark transition-transform duration-200"
                    />
                  </span>
                </summary>
                <p className="text-graphite max-w-[68ch] px-5 pb-5 text-[0.95rem] leading-relaxed">
                  {entry.answer}
                </p>
              </details>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-night py-14 text-white md:py-20">
        <Container>
          <h2 className={`${H2} mb-8`}>Browse Other Part Categories</h2>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((other) => {
              const Glyph = CATEGORY_ICONS[other.slug] ?? Wrench;
              return (
                <li key={other.slug}>
                  <Link
                    href={`/parts/${other.slug}`}
                    className="group border-night-line bg-night-raised rounded-control flex h-14 items-center gap-3 border px-4 text-[0.95rem] font-medium text-white transition-colors hover:border-white/20"
                  >
                    <Glyph
                      size={20}
                      weight="duotone"
                      aria-hidden="true"
                      className="text-brand-text shrink-0"
                    />
                    {other.label}
                    <ArrowRight
                      size={15}
                      weight="bold"
                      aria-hidden="true"
                      className="text-haze ml-auto transition-transform group-hover:translate-x-0.5 group-hover:text-white"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>
    </>
  );
}

/**
 * Into the catalogue, filtered where the category maps to one part type.
 *
 * This is the link the old page could not offer: it sent everybody to the whole
 * catalogue, so somebody who had just read a page about engines had to find the
 * engines again themselves.
 */
function StockLink({ category }: { category: PartCategory }) {
  const href = category.partType
    ? `/products?part_type=${encodeURIComponent(category.partType)}`
    : "/products";

  return (
    <Link
      href={href}
      className="group bg-brand hover:bg-brand-hover rounded-control inline-flex h-11 items-center gap-2 px-5 text-sm font-semibold text-white transition-colors"
    >
      {category.partType ? `Browse our ${category.label.toLowerCase()}` : "Browse our stock"}
      <ArrowRight
        size={16}
        weight="bold"
        aria-hidden="true"
        className="transition-transform group-hover:translate-x-0.5"
      />
    </Link>
  );
}
