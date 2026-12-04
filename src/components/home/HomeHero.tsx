import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Armchair,
  Car,
  Engine,
  GearSix,
  Lightning,
  ShieldCheck,
  Snowflake,
  Star,
  SteeringWheel,
  Truck,
} from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";
import { PART_CATEGORIES } from "@/lib/content/part-categories";
import { GOOGLE_REVIEWS } from "@/lib/content/reviews";

/**
 * The first screen: the headline and a photograph of the yard, then every part
 * category one tap away.
 *
 * Deliberately few boxes. The headline sits straight on the page, the proof
 * (rating, freight, warranty) is a quiet line under the buttons, and the
 * categories are a row of links rather than a wall of tiles. The headline
 * keeps the exact wording the page has ranked with.
 *
 * The photograph is the yard's own: a car on the concrete in Berkeley Vale
 * with its stock details still written on the glass.
 */

/** Short labels so the whole row fits one line; the pages carry the full names. */
const SHORT_LABEL: Record<string, string> = {
  engines: "Engines",
  gearboxes: "Gearboxes",
  "body-panels": "Body panels",
  electrical: "Electrical",
  suspension: "Suspension",
  cooling: "Cooling",
  interior: "Interior",
};

const CATEGORY_ICONS: Record<string, Icon> = {
  engines: Engine,
  gearboxes: GearSix,
  "body-panels": Car,
  electrical: Lightning,
  suspension: SteeringWheel,
  cooling: Snowflake,
  interior: Armchair,
};

export default function HomeHero() {
  const { ratingValue, reviewCount, profileUrl } = GOOGLE_REVIEWS;

  return (
    <section className="bg-night font-body text-white">
      <div className="mx-auto grid w-full max-w-[1280px] items-center gap-10 px-6 pt-10 pb-12 lg:grid-cols-12 lg:gap-12 lg:px-10 lg:pt-14 lg:pb-14">
        <div className="lg:col-span-6">
          <p
            className="home-enter text-haze mb-5 inline-flex items-center gap-2 text-[13px] font-medium"
            style={{ "--i": 0 } as React.CSSProperties}
          >
            <span className="bg-brand h-1.5 w-1.5 rounded-full" aria-hidden="true" />
            Central Coast Auto Parts, Berkeley Vale NSW
          </p>

          <h1
            className="home-enter font-display mb-5 text-[clamp(2rem,3.3vw,2.8rem)] leading-[1.08] font-semibold tracking-[-0.03em]"
            style={{ "--i": 1 } as React.CSSProperties}
          >
            Used Car Parts Central Coast NSW:{" "}
            <span className="text-haze">Engines, Gearboxes, Panels & More</span>
          </h1>

          <p
            className="home-enter text-haze mb-8 max-w-[54ch] text-[0.95rem] leading-relaxed"
            style={{ "--i": 2 } as React.CSSProperties}
          >
            Central Coast Auto Parts is a trusted used auto parts supplier and
            car wrecker based in Berkeley Vale, NSW. We stock quality second-hand
            engines, gearboxes, body panels, electrical components and mechanical
            parts for everyday cars, 4x4s, vans and light commercials, all
            tested, warranted and ready to ship Australia-wide.
          </p>

          <div
            className="home-enter flex flex-wrap gap-3"
            style={{ "--i": 3 } as React.CSSProperties}
          >
            <Link
              href="/products"
              className="group bg-brand hover:bg-brand-hover rounded-control inline-flex h-11 items-center gap-2 px-5 text-sm font-semibold transition-colors active:translate-y-px"
            >
              Browse used parts
              <ArrowRight
                size={16}
                weight="bold"
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-0.5"
              />
            </Link>
            <Link
              href="/contact"
              className="rounded-control inline-flex h-11 items-center bg-white/[0.07] px-5 text-sm font-semibold transition-colors hover:bg-white/[0.13]"
            >
              Contact us
            </Link>
          </div>

          <ul
            className="home-enter text-haze mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[13px]"
            style={{ "--i": 4 } as React.CSSProperties}
          >
            <li>
              <a
                href={profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-white"
              >
                <span className="text-brand-text flex" aria-hidden="true">
                  {Array.from({ length: 5 }, (_, index) => (
                    <Star key={index} size={13} weight="fill" />
                  ))}
                </span>
                <span>
                  <span className="font-semibold text-white">
                    {ratingValue.toFixed(1)}
                  </span>{" "}
                  from {reviewCount} Google reviews
                </span>
              </a>
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Truck size={15} weight="duotone" aria-hidden="true" />
              Freight Australia-wide
            </li>
            <li className="inline-flex items-center gap-1.5">
              <ShieldCheck size={15} weight="duotone" aria-hidden="true" />
              Warranty on major components
            </li>
          </ul>
        </div>

        <div
          className="home-enter rounded-tile relative aspect-[5/4] overflow-hidden lg:col-span-6"
          style={{ "--i": 2 } as React.CSSProperties}
        >
          <Image
            src="/images/1.webp"
            alt="A Mitsubishi Outlander in the Central Coast Auto Parts yard, its stock details written on the windscreen"
            fill
            priority
            sizes="(min-width: 1024px) 560px, 100vw"
            className="object-cover"
          />
          <p className="absolute bottom-3 left-3 rounded-full bg-black/55 px-3 py-1 text-xs font-medium backdrop-blur-md">
            On the yard in Berkeley Vale
          </p>
        </div>
      </div>

      {/* Every category, one tap away. */}
      <nav aria-label="Shop by part type" className="border-night-line border-t">
        <ul className="mx-auto flex w-full max-w-[1280px] gap-1 overflow-x-auto px-3 py-3 lg:justify-between lg:px-7">
          {PART_CATEGORIES.map(({ slug, label }) => {
            const Glyph = CATEGORY_ICONS[slug] ?? Car;
            return (
              <li key={slug} className="shrink-0">
                <Link
                  href={`/parts/${slug}`}
                  className="group text-haze rounded-control flex h-11 items-center gap-2 px-3 text-[13px] font-medium whitespace-nowrap transition-colors hover:bg-white/[0.06] hover:text-white"
                >
                  <Glyph
                    size={17}
                    weight="duotone"
                    aria-hidden="true"
                    className="group-hover:text-brand-text transition-colors"
                  />
                  {SHORT_LABEL[slug] ?? label}
                </Link>
              </li>
            );
          })}
          <li className="shrink-0">
            <Link
              href="/parts"
              className="group text-brand-text rounded-control flex h-11 items-center gap-1.5 px-3 text-[13px] font-semibold whitespace-nowrap hover:bg-white/[0.06]"
            >
              All part categories
              <ArrowRight
                size={14}
                weight="bold"
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </li>
        </ul>
      </nav>
    </section>
  );
}
