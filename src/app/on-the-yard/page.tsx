import type { Metadata } from "next";
import Link from "next/link";
import Container from "@/components/layout/Container";
import PageHero from "@/components/layout/PageHero";
import Pagination from "@/components/layout/Pagination";
import StockCarCard from "@/components/parts/StockCarCard";
import { PAGE_PHOTOS } from "@/lib/content/yard-photos";
import { loadCatalog } from "@/lib/parts/catalog";
import { yardCars, makeSlug } from "@/lib/parts/stock-cars";
import { withSeoOverride } from "@/lib/seo/override-store";

/**
 * Every car on the yard, from the Pinnacle parts feed.
 *
 * The home page shows the newest eight; the owner asked for the whole yard on a
 * page of its own, linked from there and from the footer. Each car is grouped
 * from its parts by stock number (stock-cars.ts), so the list follows the
 * nightly sync with nothing to keep by hand: new arrivals appear, and a car
 * whose last part has sold drops off.
 */

const PER_PAGE = 24;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const one = (value: string | string[] | undefined): string =>
  (Array.isArray(value) ? value[0] : value) ?? "";

const BASE_METADATA: Metadata = {
  title:
    "Cars on the Yard | Wrecking Now at Berkeley Vale | Central Coast Auto Parts",
  description:
    "Every car we are dismantling at Berkeley Vale NSW, newest first, with how many of its parts are listed. Open a car to see and buy its used parts.",
  alternates: { canonical: "/on-the-yard" },
};

/**
 * A make or a later page is a view of this list, not a page of its own, so it
 * names itself as canonical and asks not to be indexed while still being
 * followed, the same rule the parts catalogue uses.
 */
export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParams;
}): Promise<Metadata> {
  const params = await searchParams;
  const base = await withSeoOverride("/on-the-yard", BASE_METADATA);
  const query = viewQuery(one(params.make), Number(one(params.page)) || 1);
  if (!query) return base;
  return {
    ...base,
    alternates: { canonical: `/on-the-yard?${query}` },
    robots: { index: false, follow: true },
  };
}

function viewQuery(make: string, page: number): string {
  const query = new URLSearchParams();
  if (make) query.set("make", make);
  if (page > 1) query.set("page", String(page));
  return query.toString();
}

export default async function OnTheYardPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const { parts, available } = await loadCatalog();
  const cars = available ? yardCars(parts) : [];

  // The makes, by how many cars of each are on the yard.
  const makes = [
    ...new Map(cars.map((car) => [makeSlug(car.make), car.make])).entries(),
  ]
    .map(([slug, name]) => ({
      slug,
      name,
      count: cars.filter((car) => makeSlug(car.make) === slug).length,
    }))
    .filter((make) => make.slug)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  const activeMake = makes.some((make) => make.slug === one(params.make))
    ? one(params.make)
    : "";
  const shown = activeMake
    ? cars.filter((car) => makeSlug(car.make) === activeMake)
    : cars;

  const pageCount = Math.max(1, Math.ceil(shown.length / PER_PAGE));
  const page = Math.min(Math.max(1, Number(one(params.page)) || 1), pageCount);
  const onThisPage = shown.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const chip = (active: boolean) =>
    `rounded-control inline-flex h-10 items-center px-4 text-sm font-semibold transition-colors ${
      active
        ? "bg-brand text-white"
        : "bg-white/[0.07] text-gray-300 hover:bg-white/[0.13] hover:text-white"
    }`;

  return (
    <>
      <PageHero
        eyebrow="Berkeley Vale NSW"
        title="Cars on the Yard"
        subtitle={`Every car we are dismantling right now, newest first: ${cars.length.toLocaleString()} of them. Open a car to see every part we have listed from it, or call us and we will check the shelf.`}
        photo={PAGE_PHOTOS.wreckersHub}
        actions={[
          { href: "/products", label: "Browse all parts" },
          { href: "/contact", label: "Ask about a car" },
        ]}
        trust
      />

      <section className="bg-night font-body py-12 text-white md:py-16">
        <Container>
          {makes.length > 1 && (
            <nav
              aria-label="Filter cars by make"
              className="mb-8 flex flex-wrap gap-2"
            >
              <Link
                href="/on-the-yard"
                aria-current={activeMake ? undefined : "page"}
                className={chip(!activeMake)}
              >
                All makes
                <span className="ml-2 opacity-70">{cars.length}</span>
              </Link>
              {makes.map((make) => (
                <Link
                  key={make.slug}
                  href={`/on-the-yard?make=${make.slug}`}
                  aria-current={activeMake === make.slug ? "page" : undefined}
                  className={chip(activeMake === make.slug)}
                >
                  {make.name}
                  <span className="ml-2 opacity-70">{make.count}</span>
                </Link>
              ))}
            </nav>
          )}

          {onThisPage.length > 0 ? (
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {onThisPage.map((car) => (
                <li key={car.stockNo}>
                  <StockCarCard car={car} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-haze py-12 text-center">
              The yard list is updating. Please check back shortly, or browse
              every part in the meantime.
            </p>
          )}

          <Pagination
            page={page}
            pageCount={pageCount}
            totalResults={shown.length}
            shown={onThisPage.length}
            perPage={PER_PAGE}
            noun="cars"
            label="Car pages"
            hrefForPage={(target) => {
              const query = viewQuery(activeMake, target);
              return query ? `/on-the-yard?${query}` : "/on-the-yard";
            }}
          />
        </Container>
      </section>
    </>
  );
}
