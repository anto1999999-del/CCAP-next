import Link from "next/link";
import {
  ArrowRight,
  Car,
  Engine,
  GearSix,
  Handshake,
  Lightning,
  SteeringWheel,
  Truck,
  Wrench,
} from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";
import { SUPPLY_CARDS, type SupplyCard } from "@/lib/content/sections";

/**
 * "What We Supply", on the light ground.
 *
 * The five cards that open a category are white; the three that describe a
 * service (delivery, trade supply, supply and fit) are dark, so "a thing you
 * can buy" and "a thing we do" look different before a word is read.
 *
 * Drawn icons replace the emoji the old cards used: an emoji renders
 * differently on every phone, and none of them is a gearbox.
 */

/** By title, because the shared card data is also used, unchanged, by About. */
const ICONS: Record<string, Icon> = {
  "Used Engines": Engine,
  "Gearboxes & Driveline": GearSix,
  "Panels & Body Parts": Car,
  "Electrical Components": Lightning,
  "Suspension & Steering": SteeringWheel,
  "Australia-Wide Delivery": Truck,
  "Trade & Workshop Supply": Handshake,
  "Supply & Fit Available": Wrench,
};

function CardBody({ card, dark }: { card: SupplyCard; dark: boolean }) {
  const Glyph = ICONS[card.title] ?? Wrench;
  return (
    <>
      <span
        className={`rounded-control mb-6 inline-flex h-10 w-10 items-center justify-center ${
          dark ? "bg-white/[0.07] text-white" : "bg-brand/10 text-brand"
        }`}
      >
        <Glyph size={20} weight="duotone" aria-hidden="true" />
      </span>
      <h3 className="font-display mb-2 text-lg font-semibold tracking-tight">
        {card.title}
      </h3>
      <p
        className={`text-[0.9rem] leading-relaxed ${dark ? "text-haze" : "text-graphite"}`}
      >
        {card.desc}
      </p>
      {card.slug && (
        <span className="text-brand mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold">
          View {card.title}
          <ArrowRight
            size={15}
            weight="bold"
            aria-hidden="true"
            className="transition-transform group-hover:translate-x-1"
          />
        </span>
      )}
    </>
  );
}

export default function SupplyTags() {
  return (
    <section className="bg-snow font-body py-14 text-black md:py-20">
      <div className="mx-auto w-full max-w-[1280px] px-6 lg:px-10">
        <div className="mb-9 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-brand mb-3 text-sm font-semibold">
              Used auto parts NSW
            </p>
            <h2 className="font-display text-[clamp(1.7rem,2.5vw,2.2rem)] leading-[1.05] font-semibold tracking-[-0.03em]">
              What We Supply
            </h2>
          </div>
          <p className="text-graphite max-w-[46ch] text-[0.95rem] leading-relaxed">
            Engines, gearboxes, panels, electrical and mechanical parts for
            everyday cars, 4x4s, vans and light commercials, plus the services
            that get them to you.
          </p>
        </div>

        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SUPPLY_CARDS.map((card, index) => {
            const dark = !card.slug;
            const shell = `rounded-tile flex h-full min-h-[230px] flex-col p-6 ${
              dark
                ? "bg-night text-white"
                : "bg-white border border-snow-line text-black"
            }`;
            return (
              <li
                key={card.title}
                className="home-reveal"
                style={{ "--i": index % 4 } as React.CSSProperties}
              >
                {card.slug ? (
                  <Link
                    href={`/parts/${card.slug}`}
                    className={`${shell} group transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-20px_rgb(0_0_0/0.35)]`}
                  >
                    <CardBody card={card} dark={dark} />
                  </Link>
                ) : (
                  <div className={shell}>
                    <CardBody card={card} dark={dark} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
