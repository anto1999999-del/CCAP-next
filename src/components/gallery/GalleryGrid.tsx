"use client";

import { useMemo, useState } from "react";
import VehicleCard from "./VehicleCard";
import { site } from "@/lib/site";
import type { GalleryMake, GalleryVehicle } from "@/lib/blog/gallery";

/**
 * The vehicle gallery, filterable by make.
 *
 * The WordPress gallery showed six vehicles a page across five numbered pages,
 * with no way to narrow it down: someone after a Kia part had to click through
 * every page looking for one. Here the filter comes first and the paging
 * applies to whatever the filter left, so picking Kia and then turning the page
 * stays inside the Kias.
 *
 * Both are client-side on purpose. Every vehicle is already in the page,
 * server-rendered, so crawlers see all of them whatever page a visitor is
 * looking at; filtering and paging in the browser avoid a round trip and keep
 * every vehicle indexable. If the yard ever holds hundreds, this becomes a
 * server-side filter with the make and the page in the URL.
 */

/** Divides into two and three columns evenly, so no row is left short. */
const PER_PAGE = 12;
export default function GalleryGrid({
  vehicles,
  makes,
  tone = "dark",
}: {
  vehicles: readonly GalleryVehicle[];
  makes: readonly GalleryMake[];
  /** The ground the grid sits on; the gallery page puts it on the light band. */
  tone?: "dark" | "light";
}) {
  const light = tone === "light";
  const muted = light ? "text-graphite" : "text-haze";
  const idle = light
    ? "border border-snow-line bg-white text-graphite hover:border-black/30 hover:text-black"
    : "bg-white/[0.07] text-gray-300 hover:bg-white/[0.13] hover:text-white";
  const [activeMake, setActiveMake] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  /**
   * Choosing a make goes back to page one.
   *
   * Standing on page three of the Hyundais and then picking Kia, which has
   * five, would otherwise show an empty page three and look broken.
   */
  function chooseMake(slug: string | null) {
    setActiveMake(slug);
    setPage(1);
  }

  const shown = useMemo(
    () =>
      activeMake
        ? vehicles.filter((vehicle) => vehicle.makeSlug === activeMake)
        : vehicles,
    [vehicles, activeMake],
  );

  const pageCount = Math.max(1, Math.ceil(shown.length / PER_PAGE));
  const current = Math.min(page, pageCount);
  const first = (current - 1) * PER_PAGE + 1;
  const onThisPage = shown.slice(first - 1, first - 1 + PER_PAGE);

  return (
    <>
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <h2 className="font-display text-[clamp(1.7rem,2.5vw,2.2rem)] leading-[1.08] font-semibold tracking-[-0.03em]">
          Cars we have parted out
        </h2>
        <p className={`${muted} max-w-[46ch] text-[0.95rem] leading-relaxed`}>
          Pick a make to narrow it down. This is a sample of our work, not the
          full list of what we can supply.
        </p>
      </div>

      <div
        role="group"
        aria-label="Filter vehicles by make"
        className="mb-8 flex flex-wrap gap-2"
      >
        <FilterChip
          label="All makes"
          count={vehicles.length}
          active={activeMake === null}
          idle={idle}
          onClick={() => chooseMake(null)}
        />
        {makes.map((make) => (
          <FilterChip
            key={make.slug}
            label={make.name}
            count={make.count}
            active={activeMake === make.slug}
            idle={idle}
            onClick={() => chooseMake(make.slug)}
          />
        ))}
      </div>

      <p aria-live="polite" className="sr-only">
        Showing {onThisPage.length} of {shown.length} vehicles
        {activeMake ? " for that make" : ""}
      </p>

      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {onThisPage.map((vehicle, index) => (
          <li
            key={vehicle.slug}
            className="home-reveal"
            style={{ "--i": index % 3 } as React.CSSProperties}
          >
            <VehicleCard vehicle={vehicle} tone={tone} />
          </li>
        ))}
      </ul>

      {pageCount > 1 && (
        <nav
          aria-label="Gallery pages"
          className="mt-10 flex flex-col items-center gap-4"
        >
          <p className={`${muted} text-[13px]`}>
            Showing {first} to {first + onThisPage.length - 1} of {shown.length}{" "}
            vehicles
          </p>
          <ul className="flex flex-wrap items-center justify-center gap-1.5">
            {Array.from({ length: pageCount }, (_, index) => index + 1).map(
              (number) => (
                <li key={number}>
                  <button
                    type="button"
                    onClick={() => setPage(number)}
                    aria-current={number === current ? "true" : undefined}
                    className={
                      number === current
                        ? "bg-brand rounded-control flex h-10 min-w-10 items-center justify-center px-3 text-sm font-semibold text-white"
                        : `rounded-control flex h-10 min-w-10 items-center justify-center px-3 text-sm font-semibold transition-colors ${idle}`
                    }
                  >
                    {number}
                  </button>
                </li>
              ),
            )}
          </ul>
        </nav>
      )}

      {shown.length === 0 && (
        <p className={`${muted} py-12 text-center`}>
          No photos of that make here yet. We part out far more than we
          photograph, so call us on{" "}
          <span
            className={`font-semibold ${light ? "text-brand" : "text-brand-text"}`}
          >
            {site.contact.phone}
          </span>{" "}
          and we will check for you.
        </p>
      )}
    </>
  );
}

function FilterChip({
  label,
  count,
  active,
  idle,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  /** Classes for an unselected chip on this ground. */
  idle: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-control inline-flex h-10 items-center px-4 text-sm font-semibold transition-colors ${
        active ? "bg-brand text-white" : idle
      }`}
    >
      {label}
      <span className={active ? "ml-2 opacity-80" : "ml-2 text-gray-500"}>
        {count}
      </span>
    </button>
  );
}
