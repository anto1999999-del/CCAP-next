import Image from "next/image";
import {
  Car,
  CurrencyDollar,
  Package,
  Recycle,
  ShieldCheck,
  Timer,
  Truck,
} from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";
import { REASONS_TO_CHOOSE, USED_PART_BENEFITS } from "@/lib/content/sections";

/**
 * The two "why" sections, with the wording the page has always carried.
 *
 * Both sit on the dark ground as a pair: the case for a used part in general,
 * then the case for this yard, set beside a photograph of it.
 */

const BENEFIT_ICONS: Record<string, Icon> = {
  "Save Up to 70% vs New": CurrencyDollar,
  "Sell Your Unwanted Vehicle": Car,
  "Faster Turnaround": Timer,
};

const REASON_ICONS: Record<string, Icon> = {
  "Fast Dispatch & Freight Nationwide": Truck,
  "Large Stock of Used Auto Parts": Package,
  "Reputable Car Wreckers NSW": Recycle,
  "Warranty on Major Components": ShieldCheck,
};

const HEADING =
  "font-display text-[clamp(1.7rem,2.5vw,2.2rem)] leading-[1.05] font-semibold tracking-[-0.03em]";

export function WhyUsedParts() {
  return (
    <section className="bg-night font-body pt-14 text-white md:pt-20">
      <div className="mx-auto w-full max-w-[1280px] px-6 lg:px-10">
        <div className="mb-9 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <h2 className={HEADING}>Why Choose a Used Auto Part?</h2>
          <p className="text-haze max-w-[46ch] text-[0.95rem] leading-relaxed">
            Quality second-hand parts save money, reduce waste and get your
            vehicle back on the road faster.
          </p>
        </div>

        <ul className="grid gap-4 md:grid-cols-3">
          {USED_PART_BENEFITS.map((benefit, index) => {
            const Glyph = BENEFIT_ICONS[benefit.title] ?? CurrencyDollar;
            return (
              <li
                key={benefit.title}
                className="home-reveal border-night-line bg-night-raised rounded-tile border p-6"
                style={{ "--i": index } as React.CSSProperties}
              >
                <span className="bg-brand/15 text-brand-text rounded-control mb-6 inline-flex h-10 w-10 items-center justify-center">
                  <Glyph size={20} weight="duotone" aria-hidden="true" />
                </span>
                <h3 className="font-display mb-2 text-lg font-semibold tracking-tight">
                  {benefit.title}
                </h3>
                <p className="text-haze text-[0.9rem] leading-relaxed">
                  {benefit.desc}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function WhyChooseUs() {
  return (
    <section className="bg-night font-body py-14 text-white md:py-20">
      <div className="mx-auto w-full max-w-[1280px] px-6 lg:px-10">
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="rounded-tile relative min-h-[260px] overflow-hidden lg:col-span-5">
            <Image
              src="/images/5.webp"
              alt="A Holden Colorado 7 under cover at the Central Coast Auto Parts yard"
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover"
            />
          </div>

          <div className="border-night-line bg-night-raised rounded-tile border p-6 sm:p-8 lg:col-span-7">
            <h2 className={`${HEADING} mb-8 max-w-[22ch]`}>
              Why Customers Choose Central Coast Auto Parts
            </h2>

            <ul className="grid gap-x-8 gap-y-8 sm:grid-cols-2">
              {REASONS_TO_CHOOSE.map((reason, index) => {
                const Glyph = REASON_ICONS[reason.title] ?? ShieldCheck;
                return (
                  <li
                    key={reason.title}
                    className="home-reveal flex gap-4"
                    style={{ "--i": index } as React.CSSProperties}
                  >
                    <Glyph
                      size={24}
                      weight="duotone"
                      aria-hidden="true"
                      className="text-brand-text mt-0.5 shrink-0"
                    />
                    <div>
                      <h3 className="mb-1.5 font-semibold">{reason.title}</h3>
                      <p className="text-haze text-[0.9rem] leading-relaxed">
                        {reason.desc}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <p className="text-haze mt-8 max-w-4xl text-[0.95rem] leading-relaxed">
          Serving customers across the{" "}
          <span className="font-semibold text-white">
            Central Coast, Sydney, Newcastle
          </span>{" "}
          and all of Australia. Whether you need a used engine, a replacement
          panel or have a question,{" "}
          <span className="text-brand-text font-semibold">
            Central Coast Auto Parts has you covered.
          </span>
        </p>
      </div>
    </section>
  );
}
