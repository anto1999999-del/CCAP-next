import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import Container from "@/components/layout/Container";
import SectionHeading from "@/components/layout/SectionHeading";
import PartCard from "./PartCard";
import { partKey } from "@/lib/parts/identity";
import { getCatalogPage } from "@/lib/parts/repository";
import { EMPTY_FILTERS, type PartFilters } from "@/lib/parts/types";

/**
 * A grid of real parts on the make and category landing pages.
 *
 * These are the site's strongest indexable pages, and before this they linked
 * to no part at all. The catalogue's filtered and paged views are noindex, so
 * nearly every part page hung off the sitemap alone, and Search Console showed
 * over 13,000 of them as "discovered, currently not indexed": Google knew they
 * existed and saw no reason to crawl them. A plain link from a page Google
 * already crawls is the reason it needs.
 *
 * The parts come from the same ordered query as the catalogue's first page, so
 * priced parts lead and the grid matches what "view all" opens to.
 */
export default async function InStockParts({
  filters,
  heading,
  viewAllHref,
  viewAllLabel,
}: {
  filters: Partial<PartFilters>;
  heading: string;
  viewAllHref: string;
  viewAllLabel: string;
}) {
  const { page, available } = await getCatalogPage({
    filters: { ...EMPTY_FILTERS, ...filters },
  });

  // Nothing to show is better than an empty box with a heading over it.
  if (!available || page.parts.length === 0) return null;

  return (
    <section className="bg-night font-body pb-14 text-white md:pb-20">
      <Container>
        <SectionHeading title={heading} className="mb-9" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {page.parts.map((part) => (
            <PartCard key={partKey(part) ?? part.stockNo} part={part} />
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link
            href={viewAllHref}
            className="group bg-brand hover:bg-brand-hover rounded-control inline-flex h-11 items-center gap-2 px-5 text-sm font-semibold text-white transition-colors active:translate-y-px"
          >
            {viewAllLabel}
            <ArrowRight
              size={16}
              weight="bold"
              aria-hidden="true"
              className="transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        </div>
      </Container>
    </section>
  );
}
