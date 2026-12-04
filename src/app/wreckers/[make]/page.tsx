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
  YARD_PHOTOS,
  YARD_PHOTO_ROTATION,
  type YardPhoto,
} from "@/components/parts/CategoryHero";
import InStockParts from "@/components/parts/InStockParts";
import Container from "@/components/layout/Container";
import { MAKE_PAGES, makePageBySlug } from "@/lib/content/make-pages";
import { PART_CATEGORIES } from "@/lib/content/part-categories";
import { makeStock } from "@/lib/parts/make-stock";
import { breadcrumbSchema } from "@/lib/schema/breadcrumbs";
import { site } from "@/lib/site";

type Params = Promise<{ make: string }>;

/** Ten pages, all known at build time. Cheap to prerender, unlike the catalogue. */
/*
  Rebuilt daily rather than once per deploy. The page shows live stock (a count,
  and a grid of parts that link into the catalogue), and parts sell every day:
  frozen at build time, the count drifts and the grid starts linking to parts
  that are gone. Daily matches the nightly catalogue sync and the sitemap.
*/
export const revalidate = 86400;

export function generateStaticParams() {
  return MAKE_PAGES.map((page) => ({ make: page.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { make } = await params;
  const page = makePageBySlug(make);
  if (!page) return {};

  return withSeoOverride(`/wreckers/${page.slug}`, {
    title: page.title,
    description: page.description,
    alternates: { canonical: `/wreckers/${page.slug}` },
    openGraph: {
      title: page.title,
      description: page.description,
      type: "website",
      url: `${site.url}/wreckers/${page.slug}`,
      // Repeated, not inherited: setting openGraph replaces the parent object.
      images: [{ url: site.logo }],
    },
  });
}

/** The four reasons, worded the same as the part-category pages for consistency. */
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

/*
  The make's own car where the yard photographs include one. The other makes
  take a fixed photo from the rotation; its alt text names the car actually
  in the frame, so it never claims to be the make the page is about.
*/
const MAKE_PHOTOS: Record<string, YardPhoto> = {
  hyundai: YARD_PHOTOS.iload,
  subaru: YARD_PHOTOS.xv,
  holden: YARD_PHOTOS.colorado,
  mitsubishi: YARD_PHOTOS.outlander,
};

function photoFor(slug: string): YardPhoto {
  const index = MAKE_PAGES.findIndex((entry) => entry.slug === slug);
  return (
    MAKE_PHOTOS[slug] ??
    YARD_PHOTO_ROTATION[Math.max(index, 0) % YARD_PHOTO_ROTATION.length]
  );
}

/** The section heading size from the design system, used on light and dark. */
const H2 =
  "font-display text-[clamp(1.7rem,2.5vw,2.2rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance";

/** A row of links to sibling pages: a tile, not a pill, per the design system. */
const LINK_TILE =
  "group border-night-line bg-night-raised rounded-control flex h-14 items-center gap-3 border px-4 text-[0.95rem] font-medium text-white transition-colors hover:border-white/20";

export default async function MakeWreckerPage({ params }: { params: Params }) {
  const { make } = await params;
  const page = makePageBySlug(make);

  // Ten pages and no others: anything else is genuinely not a page, so a real
  // 404 rather than the soft 404 a redirect-to-hub would produce.
  if (!page) notFound();

  // The live figure, injected here so the copy can never quote a stale number.
  const stock = await makeStock(page.make);

  // Prefer the curated models the SEO copy is written around; fall back to what
  // the yard actually holds. Curated is first because the copy references it.
  const models =
    page.popularModels.length > 0
      ? page.popularModels
      : stock.models.slice(0, 8).map((entry) => entry.model);

  const catalogueHref = `/products?make=${encodeURIComponent(page.make)}`;
  const others = MAKE_PAGES.filter((other) => other.slug !== page.slug);
  const paragraphs = page.body.split(/\n\n+/).filter(Boolean);

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Wreckers by Make", path: "/wreckers" },
          { name: page.label, path: `/wreckers/${page.slug}` },
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: page.faq.map((entry) => ({
            "@type": "Question",
            name: entry.question,
            acceptedAnswer: { "@type": "Answer", text: entry.answer },
          })),
        }}
      />

      <CategoryHero
        tagline={page.tagline}
        heading={page.h1}
        intro={page.intro}
        photo={photoFor(page.slug)}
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
              <h2 className={`${H2} mb-5`}>{page.label} Parts in Stock</h2>

              {stock.count > 0 && (
                <p className="mb-5 max-w-[68ch] text-base leading-[1.75] text-gray-700">
                  We currently hold{" "}
                  <span className="text-brand font-semibold tabular-nums">
                    {stock.count.toLocaleString("en-AU")}
                  </span>{" "}
                  {page.label} parts in the yard at Berkeley Vale.
                </p>
              )}

              <div className="max-w-[68ch] space-y-5 text-base leading-[1.75] text-gray-700">
                {paragraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href={catalogueHref}
                  className="group bg-brand hover:bg-brand-hover rounded-control inline-flex h-11 items-center gap-2 px-5 text-sm font-semibold text-white transition-colors"
                >
                  Browse {page.label} stock
                  <ArrowRight
                    size={16}
                    weight="bold"
                    aria-hidden="true"
                    className="transition-transform group-hover:translate-x-0.5"
                  />
                </Link>
                <Link
                  href="/contact"
                  className="border-snow-line rounded-control inline-flex h-11 items-center border bg-white px-5 text-sm font-semibold text-black transition-colors hover:border-gray-300"
                >
                  Can&apos;t find it? Ask us
                </Link>
              </div>

              {page.blogSlug && (
                <p className="text-graphite mt-6 text-[0.9rem]">
                  Buying guide:{" "}
                  <Link
                    href={`/blog/${page.blogSlug}`}
                    className="text-brand hover:text-brand-hover font-medium underline underline-offset-4"
                  >
                    read our {page.label} article
                  </Link>
                  .
                </p>
              )}
            </div>

            <div className="border-snow-line rounded-tile border bg-white p-6 sm:p-8 lg:col-span-5">
              <h3 className="font-display mb-5 text-lg font-semibold tracking-tight">
                Popular {page.label} models
              </h3>
              <ul className="grid grid-cols-2 gap-x-6 gap-y-4">
                {models.map((model) => (
                  <li key={model} className="flex items-start gap-3">
                    <CheckCircle
                      size={20}
                      weight="duotone"
                      aria-hidden="true"
                      className="text-brand mt-px shrink-0"
                    />
                    <span className="text-[0.95rem] leading-snug text-gray-800">
                      {model}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </section>

      {/*
        The stock grid opens without top padding of its own, so after the
        light band it would sit flush against it. Padded only when the grid
        actually renders: with no stock it renders nothing, and the category
        row below then supplies the top padding instead.
      */}
      <div className="bg-night [&:has(>section)]:pt-14 md:[&:has(>section)]:pt-20">
        <InStockParts
          filters={{ make: page.make }}
          heading={`Shop ${page.label} Parts`}
          viewAllHref={catalogueHref}
          viewAllLabel={`See all ${page.label} parts`}
        />
      </div>

      <section className="bg-night py-14 text-white md:py-20 [div:has(>section)+&]:pt-0">
        <Container>
          <h2 className={`${H2} mb-8`}>{page.label} Parts by Category</h2>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {PART_CATEGORIES.map((category) => {
              const Glyph = CATEGORY_ICONS[category.slug] ?? Wrench;
              return (
                <li key={category.slug}>
                  <Link href={`/parts/${category.slug}`} className={LINK_TILE}>
                    <Glyph
                      size={20}
                      weight="duotone"
                      aria-hidden="true"
                      className="text-brand-text shrink-0"
                    />
                    {category.label}
                    <ArrowRight
                      size={15}
                      weight="bold"
                      aria-hidden="true"
                      className="text-haze ml-auto shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:text-white"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      {/*
        The light ground breaks up a long page the way the home page does, and
        puts the reasons to buy where the eye stops after the stock grid.
      */}
      <section className="bg-snow py-14 text-black md:py-20">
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
                  className="home-reveal border-snow-line rounded-tile border bg-white p-6"
                  style={{ "--i": index % 4 } as React.CSSProperties}
                >
                  <span className="bg-brand/10 text-brand rounded-control mb-6 inline-flex h-10 w-10 items-center justify-center">
                    <Glyph size={20} weight="duotone" aria-hidden="true" />
                  </span>
                  <h3 className="font-display mb-2 text-lg font-semibold tracking-tight">
                    {reason.title}
                  </h3>
                  <p className="text-graphite text-[0.9rem] leading-relaxed">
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
        there with no script.
      */}
      <section className="bg-night py-14 text-white md:py-20">
        <Container className="grid gap-10 lg:grid-cols-12">
          <h2 className={`${H2} lg:col-span-4`}>Frequently Asked Questions</h2>

          <div className="space-y-2 lg:col-span-8">
            {page.faq.map((entry) => (
              <details
                key={entry.question}
                className="home-faq border-night-line bg-night-raised rounded-control border transition-colors open:border-white/15"
              >
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 px-5 py-4 text-[0.98rem] font-medium">
                  <h3>{entry.question}</h3>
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
                  {entry.answer}
                </p>
              </details>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-night border-night-line border-t py-14 text-white md:py-16">
        <Container>
          <h2 className={`${H2} mb-8`}>Other Makes We Wreck</h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {others.map((other) => (
              <li key={other.slug}>
                <Link href={`/wreckers/${other.slug}`} className={LINK_TILE}>
                  {other.label}
                  <ArrowRight
                    size={15}
                    weight="bold"
                    aria-hidden="true"
                    className="text-haze ml-auto shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:text-white"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}
