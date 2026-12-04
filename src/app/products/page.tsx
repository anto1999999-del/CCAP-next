import type { Metadata } from "next";
import { withSeoOverride } from "@/lib/seo/override-store";
import JsonLd from "@/components/JsonLd";
import FaqSection from "@/components/FaqSection";
import PartCard from "@/components/parts/PartCard";
import PartsFilters from "@/components/parts/PartsFilters";
import Pagination from "@/components/layout/Pagination";
import PartsSearch from "@/components/parts/PartsSearch";
import Container from "@/components/layout/Container";
import PageHero from "@/components/layout/PageHero";
import { MagnifyingGlass } from "@phosphor-icons/react/dist/ssr";
import { getCatalogPage } from "@/lib/parts/repository";
import { partKey } from "@/lib/parts/identity";
import { productsListSchema } from "@/lib/schema/products";
import { breadcrumbSchema } from "@/lib/schema/breadcrumbs";
import { HOMEPAGE_FAQS } from "@/lib/faqs";
import type { PartFilters } from "@/lib/parts/types";

const BASE_METADATA: Metadata = {
  title: "Used Car Parts for Sale NSW | Central Coast Auto Parts",
  description:
    "Browse used car parts from Central Coast Auto Parts, Berkeley Vale NSW. Engines, gearboxes, panels and electrical, all tested and warranted.",
  alternates: { canonical: "/products" },
};

type SearchParams = Record<string, string | string[] | undefined>;

function one(params: SearchParams, key: string): string {
  const value = params[key];
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

/** The filters as the URL states them. */
function readFilters(params: SearchParams): PartFilters {
  return {
    year: one(params, "year"),
    make: one(params, "make"),
    model: one(params, "model"),
    partType: one(params, "part_type"),
  };
}

/**
 * The query string for one view of the catalogue, built one way.
 *
 * `encodeURIComponent`, not `URLSearchParams`, which spells a space as "+"
 * where every other link on the site spells it "%20". Both are the same
 * address, but a page whose links use one spelling and whose canonical uses the
 * other tells a crawler that two addresses exist where there is one.
 *
 * The order is fixed, so a set of filters always produces the same string
 * rather than one per order the parameters happened to arrive in.
 */
function viewQuery(params: SearchParams, page: number): string {
  const parts: string[] = [];

  for (const key of ["year", "make", "model", "part_type", "q"]) {
    const value = one(params, key);
    if (value) parts.push(`${key}=${encodeURIComponent(value)}`);
  }

  if (page > 1) parts.push(`page=${page}`);

  return parts.join("&");
}

/** Keep the filters and search on a link, change only the page. */
function buildHref(params: SearchParams, page: number): string {
  const query = viewQuery(params, page);
  return query ? `/products?${query}` : "/products";
}

/**
 * The catalogue's own address is indexable. Its filtered and paginated views
 * are not.
 *
 * Two separate problems were being solved with one wrong answer. Every
 * parameterised view declared `/products` as its canonical, which tells Google
 * that page 47 of the gearboxes is a duplicate of page one. It is not: it holds
 * twenty different parts. That instruction is why none of them would ever be
 * indexed.
 *
 * But there are 1,635 pages of pagination and a filter combination for every
 * make, model, year and part type, and putting that in the index is the
 * textbook faceted-navigation problem: thousands of near-identical pages
 * competing with each other and burning the crawl budget that should be going
 * to products.
 *
 * So each view now canonicalises to itself, which is the truth, and carries
 * `noindex, follow`, which is the instruction. Follow matters: Googlebot still
 * walks these pages to reach all 32,000 product pages, and those are the ones
 * in the sitemap and the ones that rank.
 */
export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}): Promise<Metadata> {
  const params = await searchParams;
  const base = await withSeoOverride("/products", BASE_METADATA);

  // The same builder the links use, and the page number the URL states, so the
  // canonical is the address that was followed rather than a second spelling
  // of it.
  const search = viewQuery(params, Number(one(params, "page")) || 1);
  if (!search) return base;

  return {
    ...base,
    alternates: { canonical: `/products?${search}` },
    robots: { index: false, follow: true },
  };
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const filters = readFilters(params);
  const query = one(params, "q");

  /*
    The whole catalogue is in memory on the server, so filtering, counting and
    paging all happen before anything is sent. That is what lets this page be
    server rendered: the old one fetched its parts from the browser, so a
    crawler, and anyone whose scripts had not loaded, saw a spinner.
  */
  const { page, options, available, syncedAt, search } = await getCatalogPage({
    filters,
    query,
    page: Number(one(params, "page")) || 1,
  });

  const stockDate = syncedAt
    ? new Date(syncedAt).toLocaleDateString("en-AU", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;

  return (
    <div className="bg-night font-body min-h-screen text-white">
      <JsonLd data={productsListSchema} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Used Auto Parts", path: "/products" },
        ])}
      />

      {/*
        The same banner every interior page opens with, so the catalogue reads
        as part of the site rather than a separate shop bolted onto it. The
        search sits under the heading, where the eye already is, instead of
        floating at the far right of the bar.
      */}
      <PageHero
        title="Explore Our Parts"
        subtitle={`Filter by year, make, model and part type${
          stockDate ? `. Stock as at ${stockDate}.` : "."
        }`}
      >
        <div className="mt-7">
          <PartsSearch
            query={query}
            filters={filters}
            resultCount={available ? page.totalResults : null}
            correctedQuery={search.correctedQuery}
            suggestions={search.suggestions}
          />
        </div>
      </PageHero>

      <Container className="flex flex-col gap-6 py-10 md:flex-row md:gap-8 lg:py-12">
        {/*
          The panel is only as tall as the filters and travels with the page.
          Stretched to the height of the results, as it was, it became a long
          empty box beside twenty cards.
        */}
        <aside className="w-full shrink-0 md:max-w-[272px] md:self-start md:sticky md:top-24">
          <div className="border-night-line bg-night-raised rounded-tile border p-6">
            <PartsFilters filters={filters} options={options} query={query} />
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          {!available ? (
            <Empty
              heading="The parts catalogue is not loaded"
              body="Run the catalogue sync, then reload this page."
            />
          ) : page.totalResults === 0 ? (
            <Empty
              heading="No parts match that combination"
              body="Try a wider search: fewer filters, or the same make without the year."
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {page.parts.map((part) => (
                  <PartCard key={partKey(part) ?? part.stockNo} part={part} />
                ))}
              </div>

              <Pagination
                perPage={20}
                noun="parts"
                page={page.page}
                pageCount={page.pageCount}
                totalResults={page.totalResults}
                shown={page.parts.length}
                hrefForPage={(target) => buildHref(params, target)}
              />
            </>
          )}
        </main>
      </Container>

      <FaqSection faqs={HOMEPAGE_FAQS} />
    </div>
  );
}

function Empty({ heading, body }: { heading: string; body: string }) {
  return (
    <div className="border-night-line bg-night-raised rounded-tile flex min-h-[320px] flex-col items-center justify-center border px-6 py-12 text-center">
      <span className="bg-brand/15 text-brand-text rounded-control mb-5 inline-flex h-10 w-10 items-center justify-center">
        <MagnifyingGlass size={20} weight="duotone" aria-hidden="true" />
      </span>
      <p className="font-display text-lg font-semibold tracking-tight text-white">
        {heading}
      </p>
      <p className="text-haze mt-2 max-w-md text-[0.9rem] leading-relaxed">
        {body}
      </p>
    </div>
  );
}
