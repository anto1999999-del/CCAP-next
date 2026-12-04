import Link from "next/link";
import { MagnifyingGlass } from "@phosphor-icons/react/dist/ssr";
import type { SearchSuggestion } from "@/lib/parts/query";
import type { PartFilters } from "@/lib/parts/types";

/**
 * Search the catalogue.
 *
 * There has never been a working one. The old codebase carries a SearchBar
 * component that only renders when the path contains "collection", and no such
 * path exists on this site, so 32,698 parts have only ever been reachable by
 * paging through them or narrowing the four dropdowns.
 *
 * A plain GET form, like the filters, so it works without JavaScript and every
 * search has a URL that can be shared. The filters travel with it as hidden
 * fields: searching inside a chosen make should narrow that make, not throw the
 * choice away.
 */
export default function PartsSearch({
  query,
  filters,
  resultCount,
  correctedQuery = null,
  suggestions = [],
}: {
  query: string;
  filters: PartFilters;
  /** Shown once a search has been made, so an empty result reads as an answer. */
  resultCount: number | null;
  /** The search that was run instead, when the words as typed found nothing. */
  correctedQuery?: string | null;
  /** Narrower searches that do find parts, when nothing was found. */
  suggestions?: readonly SearchSuggestion[];
}) {
  const hidden: [string, string][] = [
    ["year", filters.year],
    ["make", filters.make],
    ["model", filters.model],
    ["part_type", filters.partType],
  ];

  /** The same filters, a different search. */
  const searchHref = (q: string) => {
    const params = new URLSearchParams();
    for (const [name, value] of hidden) if (value) params.set(name, value);
    params.set("q", q);
    return `/products?${params.toString()}`;
  };

  return (
    <div className="w-full lg:max-w-md">
      <form
        action="/products"
        method="GET"
        role="search"
        className="flex gap-2"
      >
        {hidden.map(([name, value]) =>
          value ? (
            <input key={name} type="hidden" name={name} value={value} />
          ) : null,
        )}

        <label htmlFor="parts-search" className="sr-only">
          Search parts by name, make or model
        </label>
        <div className="relative min-w-0 flex-1">
          <MagnifyingGlass
            size={16}
            weight="bold"
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-gray-500"
          />
          <input
            // Uncontrolled, and "Clear" is a client-side link: without the key
            // the results cleared while the box kept the old search in it.
            key={query}
            id="parts-search"
            name="q"
            type="search"
            defaultValue={query}
            placeholder="Search parts, e.g. hilux alternator"
            className="focus:border-brand rounded-control border-night-line bg-field h-11 w-full border pr-4 pl-10 text-sm text-white placeholder-gray-500 transition-colors focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="bg-brand hover:bg-brand-hover rounded-control inline-flex h-11 shrink-0 items-center px-5 text-sm font-semibold text-white transition-colors active:translate-y-px"
        >
          Search
        </button>
      </form>

      {query && (
        <p className="text-haze mt-2.5 text-[13px]">
          {resultCount === 0
            ? `Nothing matches "${query}".`
            : correctedQuery
              ? `No parts match "${query}". Showing ${resultCount?.toLocaleString()} ${resultCount === 1 ? "part" : "parts"} for "${correctedQuery}".`
              : `${resultCount?.toLocaleString()} ${resultCount === 1 ? "part" : "parts"} matching "${query}".`}{" "}
          <Link
            href="/products"
            className="text-brand-text font-semibold hover:underline"
          >
            Clear
          </Link>
        </p>
      )}

      {query && resultCount === 0 && suggestions.length > 0 && (
        <p className="text-haze mt-1 text-[13px]">
          In stock now:{" "}
          {suggestions.map((suggestion, at) => (
            <span key={suggestion.query}>
              {at > 0 && " · "}
              <Link
                href={searchHref(suggestion.query)}
                className="text-brand-text font-semibold hover:underline"
              >
                {suggestion.query}
              </Link>{" "}
              ({suggestion.count.toLocaleString()})
            </span>
          ))}
        </p>
      )}
    </div>
  );
}
