import Link from "next/link";
import { CaretLeft, CaretRight } from "@phosphor-icons/react/dist/ssr";

/**
 * Paging through a list, anywhere on the site.
 *
 * Real links, not buttons: each page has its own URL, so it can be shared,
 * crawled, opened in a new tab and reached with the back button. The old
 * catalogue kept the page number in component state, which meant page seven of
 * a filtered catalogue could not be linked to at all.
 *
 * Written for the catalogue and now used by the blog, the gallery and the admin
 * lists as well, because eighty-seven articles in one column is a page nobody
 * reaches the bottom of.
 */

/** Page numbers to show around the current one, with gaps marked null. */
function pageWindow(current: number, total: number): (number | null)[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const pages = new Set([1, total, current]);
  for (const offset of [-2, -1, 1, 2]) {
    const page = current + offset;
    if (page > 1 && page < total) pages.add(page);
  }

  const sorted = [...pages].sort((a, b) => a - b);
  const withGaps: (number | null)[] = [];
  let previous = 0;
  for (const page of sorted) {
    if (page - previous > 1) withGaps.push(null);
    withGaps.push(page);
    previous = page;
  }
  return withGaps;
}

export default function Pagination({
  page,
  pageCount,
  totalResults,
  shown,
  perPage,
  noun = "results",
  label,
  hrefForPage,
  tone = "dark",
}: {
  page: number;
  pageCount: number;
  totalResults: number;
  /** How many results are on this page, for the count line. */
  shown: number;
  /** Needed to work out which result this page starts at. */
  perPage: number;
  /** What is being counted, plural: "parts", "articles", "vehicles". */
  noun?: string;
  /** Names the nav for a screen reader, e.g. "Article pages". */
  label?: string;
  hrefForPage: (page: number) => string;
  /** The ground it sits on: the blog list is on the light band, the rest dark. */
  tone?: "dark" | "light";
}) {
  if (totalResults === 0) return null;
  const light = tone === "light";
  const idle = light
    ? "border border-snow-line bg-white text-graphite hover:border-black/30 hover:text-black"
    : "bg-white/[0.07] text-gray-300 hover:bg-white/[0.13] hover:text-white";

  const first = (page - 1) * perPage + 1;

  return (
    <nav
      aria-label={label ?? `${noun} pages`}
      className="mt-10 flex flex-col items-center gap-4"
    >
      <p className={`text-[13px] ${light ? "text-graphite" : "text-haze"}`}>
        Showing {first.toLocaleString()} to{" "}
        {(first + shown - 1).toLocaleString()} of{" "}
        {totalResults.toLocaleString()} {noun}
      </p>

      {pageCount > 1 && (
        <ul className="flex flex-wrap items-center justify-center gap-1.5">
          <li>
            <Step
              href={hrefForPage(page - 1)}
              disabled={page === 1}
              label="Previous page"
              idle={idle}
              light={light}
            >
              <CaretLeft size={14} weight="bold" aria-hidden="true" />
              Prev
            </Step>
          </li>

          {pageWindow(page, pageCount).map((entry, index) =>
            entry === null ? (
              <li
                key={`gap-${index}`}
                aria-hidden="true"
                className="px-1 text-gray-500"
              >
                ...
              </li>
            ) : (
              <li key={entry}>
                <Link
                  href={hrefForPage(entry)}
                  aria-label={`Page ${entry}`}
                  aria-current={entry === page ? "page" : undefined}
                  className={
                    entry === page
                      ? "bg-brand rounded-control flex h-10 min-w-10 items-center justify-center px-3 text-sm font-semibold text-white tabular-nums"
                      : `rounded-control flex h-10 min-w-10 items-center justify-center px-3 text-sm font-semibold tabular-nums transition-colors ${idle}`
                  }
                >
                  {entry}
                </Link>
              </li>
            ),
          )}

          <li>
            <Step
              href={hrefForPage(page + 1)}
              disabled={page === pageCount}
              label="Next page"
              idle={idle}
              light={light}
            >
              Next
              <CaretRight size={14} weight="bold" aria-hidden="true" />
            </Step>
          </li>
        </ul>
      )}
    </nav>
  );
}

function Step({
  href,
  disabled,
  label,
  idle,
  light,
  children,
}: {
  href: string;
  disabled: boolean;
  label: string;
  /** Classes for an active step on this ground. */
  idle: string;
  light: boolean;
  children: React.ReactNode;
}) {
  const className =
    "rounded-control flex h-10 items-center gap-1.5 px-3.5 text-sm font-semibold transition-colors";

  if (disabled) {
    return (
      <span
        aria-disabled="true"
        className={`${className} cursor-not-allowed ${light ? "text-gray-400" : "bg-white/[0.03] text-gray-600"}`}
      >
        {children}
      </span>
    );
  }

  return (
    <Link href={href} aria-label={label} className={`${className} ${idle}`}>
      {children}
    </Link>
  );
}
