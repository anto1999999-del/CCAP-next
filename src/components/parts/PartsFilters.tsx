"use client";

import Link from "next/link";
import { useRef } from "react";
import {
  ArrowCounterClockwise,
  CaretDown,
  SlidersHorizontal,
} from "@phosphor-icons/react/dist/ssr";
import type { FilterOptions, PartFilters } from "@/lib/parts/types";
import PartTypePicker from "./PartTypePicker";

/**
 * Widest choice first. Everything after a changed control is cleared.
 *
 * Part type is not in this list. It is not narrower than a model, it is a
 * different question: "door mirror" then "Holden" then "Colorado" should narrow
 * step by step, not throw the part away each time the vehicle changes.
 */
const CASCADE = ["year", "make", "model"] as const;

/**
 * The year, make, model and part type controls.
 *
 * This is a plain GET form pointed at /products, which means the filters work
 * with JavaScript switched off, every filtered view has a URL that can be
 * shared and indexed, and the back button behaves. The old page did all of this
 * with four chained requests from the browser, so a filtered catalogue was
 * invisible to search engines and to anyone whose scripts had not loaded yet.
 *
 * Changing a select submits the form. That is what makes the lists cascade: the
 * server knows which makes exist in the chosen year, and it answers with them.
 * The button stays because it is what the page has always shown, and because
 * without JavaScript it is the only way to submit.
 */
export default function PartsFilters({
  filters,
  options,
  query,
}: {
  filters: PartFilters;
  options: FilterOptions;
  query: string;
}) {
  const form = useRef<HTMLFormElement>(null);

  /**
   * Narrower choices are cleared when a wider one changes: a model chosen for
   * a Toyota means nothing once the make is Mazda, and submitting it would ask
   * for a combination that cannot exist.
   *
   * `page` is not in this form at all, so changing a filter always lands on
   * page one, which is where the results now start.
   */
  const submit = (changed?: (typeof CASCADE)[number]) => {
    const element = form.current;
    if (!element) return;

    if (changed) {
      for (const name of CASCADE.slice(CASCADE.indexOf(changed) + 1)) {
        const select = element.elements.namedItem(name);
        if (select instanceof HTMLSelectElement) select.value = "";
      }
    }

    element.requestSubmit();
  };

  return (
    <form
      /*
        Remounted whenever the filters in the URL change. The selects are
        uncontrolled and "Reset filters" is a client-side link, so without this
        the results reset while the boxes went on showing the old make.
      */
      key={[
        filters.year,
        filters.make,
        filters.model,
        filters.partType,
        query,
      ].join("|")}
      ref={form}
      action="/products"
      method="GET"
      className="w-full text-white"
    >
      {query && <input type="hidden" name="q" value={query} />}

      <h2 className="font-display mb-6 flex items-center gap-3 text-lg font-semibold tracking-tight text-white">
        <span className="bg-brand/15 text-brand-text rounded-control inline-flex h-10 w-10 items-center justify-center">
          <SlidersHorizontal size={20} weight="duotone" aria-hidden="true" />
        </span>
        Filters
      </h2>

      <div className="space-y-5">
        <Select
          name="year"
          label="Year"
          placeholder="Select Year"
          value={filters.year}
          options={options.years}
          onChange={() => submit("year")}
        />
        <Select
          name="make"
          label="Make"
          placeholder="Select Make"
          value={filters.make}
          options={options.makes}
          onChange={() => submit("make")}
        />
        <Select
          name="model"
          label="Model"
          placeholder="Select Model"
          value={filters.model}
          options={options.models}
          onChange={() => submit("model")}
        />
        <PartTypePicker
          value={filters.partType}
          codes={options.partTypes}
          onPick={() => submit()}
        />
      </div>

      <div className="mt-7 space-y-2.5">
        <button
          type="submit"
          className="bg-brand hover:bg-brand-hover focus-visible:ring-brand focus-visible:ring-offset-night-raised rounded-control inline-flex h-11 w-full items-center justify-center px-5 text-sm font-semibold text-white transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none active:translate-y-px"
        >
          Apply filters
        </button>
        <Link
          href="/products"
          className="focus-visible:ring-offset-night-raised rounded-control inline-flex h-11 w-full items-center justify-center gap-2 bg-white/[0.07] px-5 text-sm font-semibold text-white transition-colors hover:bg-white/[0.13] focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          <ArrowCounterClockwise size={16} weight="bold" aria-hidden="true" />
          Reset filters
        </Link>
      </div>
    </form>
  );
}

function Select({
  name,
  label,
  placeholder,
  value,
  options,
  onChange,
}: {
  name: string;
  label: string;
  placeholder: string;
  value: string;
  options: string[];
  onChange: () => void;
}) {
  // A select with nothing behind it yet is disabled rather than hidden, so the
  // shape of the panel does not jump as choices are made.
  const empty = options.length === 0;

  return (
    <div>
      <label
        htmlFor={`filter-${name}`}
        className="text-haze mb-2 block text-[13px] font-medium"
      >
        {label}
      </label>
      {/*
        `appearance-none` removes the browser's own arrow so the box matches
        the other fields, so the caret is drawn back in. Without it nothing
        said these were dropdowns rather than read-only boxes.
      */}
      <div className="relative">
        <select
          id={`filter-${name}`}
          name={name}
          defaultValue={value}
          disabled={empty}
          onChange={onChange}
          className="focus:border-brand focus:ring-brand rounded-control border-night-line bg-field h-11 w-full cursor-pointer appearance-none border pr-10 pl-4 text-sm text-white transition-colors focus:ring-1 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <CaretDown
          size={14}
          weight="bold"
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-gray-500"
        />
      </div>
    </div>
  );
}
