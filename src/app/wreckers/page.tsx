import type { Metadata } from "next";
import { withSeoOverride } from "@/lib/seo/override-store";
import Link from "next/link";
import { ArrowRight, Car } from "@phosphor-icons/react/dist/ssr";
import Container from "@/components/layout/Container";
import JsonLd from "@/components/JsonLd";
import { MAKE_PAGES } from "@/lib/content/make-pages";
import { makeStock } from "@/lib/parts/make-stock";
import { breadcrumbSchema } from "@/lib/schema/breadcrumbs";
import { site } from "@/lib/site";
import { stagger } from "@/components/ui/motion";
import PageHero, { PARTS_HERO_ACTIONS } from "@/components/layout/PageHero";
import { sentenceCase } from "@/lib/content/sentence-case";
import { PAGE_PHOTOS } from "@/lib/content/yard-photos";

const BASE_METADATA: Metadata = {
  title: "Car Wreckers by Make NSW | Central Coast Auto Parts",
  description:
    "Wrecking Hyundai, Kia, Toyota, Subaru, Mazda, Nissan, Ford, Holden and more at Berkeley Vale NSW. Used parts by make, inspected, warranted and shipped Australia-wide.",
  alternates: { canonical: "/wreckers" },
};

/**
 * The make hub.
 *
 * Its first job is to be a crawlable index so the ten make pages are never
 * orphaned. Its second is to be the page that ranks for "car wreckers" itself,
 * with the specific makes fanning out from it. Live stock counts sit on each
 * card so the page shows depth rather than claiming it.
 */
export default async function WreckersHubPage() {
  const counts = await Promise.all(
    MAKE_PAGES.map(async (page) => ({
      page,
      count: (await makeStock(page.make)).count,
    })),
  );

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Wreckers by Make", path: "/wreckers" },
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Car wreckers by make",
          numberOfItems: MAKE_PAGES.length,
          itemListElement: MAKE_PAGES.map((page, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: page.label,
            url: `${site.url}/wreckers/${page.slug}`,
          })),
        }}
      />

      <PageHero
        eyebrow={sentenceCase("CAR WRECKERS, BERKELEY VALE NSW")}
        title="Car Wreckers by Make"
        subtitle="We dismantle the cars Australians actually drive, and hold their parts by the thousand. Pick your make to see what is on the shelf, inspected, warranted and ready to ship Australia-wide from Berkeley Vale."
        photo={PAGE_PHOTOS.wreckersHub}
        actions={PARTS_HERO_ACTIONS}
        trust
      />

      {/*
        On the light ground, like the home page's "What We Supply": the makes
        are the way in to the stock, and white cards under the dark hero make
        them the obvious next thing to touch. Five across at full width, so
        the ten makes sit in two even rows.
      */}
      <section className="bg-snow py-14 text-black md:py-20">
        <Container>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {counts.map(({ page, count }, index) => (
              <li
                key={page.slug}
                className="home-reveal"
                style={stagger(index % 5)}
              >
                <Link
                  href={`/wreckers/${page.slug}`}
                  className="group border-snow-line rounded-tile flex h-full flex-col border bg-white p-6 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-20px_rgb(0_0_0/0.35)]"
                >
                  <span className="bg-brand/10 text-brand rounded-control mb-6 inline-flex h-10 w-10 items-center justify-center">
                    <Car size={20} weight="duotone" aria-hidden="true" />
                  </span>
                  <h2 className="font-display text-lg font-semibold tracking-tight">
                    {page.label} Wreckers
                  </h2>
                  {count > 0 && (
                    <p className="text-brand mt-1 text-sm font-semibold tabular-nums">
                      {count.toLocaleString("en-AU")} parts in stock
                    </p>
                  )}
                  <p className="text-graphite mt-3 text-[0.9rem] leading-relaxed">
                    {page.popularModels.slice(0, 4).join(", ")}
                    {page.popularModels.length > 4 ? " and more" : ""}
                  </p>
                  <span className="text-brand mt-auto pt-5" aria-hidden="true">
                    <ArrowRight
                      size={16}
                      weight="bold"
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}

/** The title agent's override for this page, when it has set one. */
export function generateMetadata(): Promise<Metadata> {
  return withSeoOverride("/wreckers", BASE_METADATA);
}
