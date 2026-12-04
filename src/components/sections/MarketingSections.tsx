import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRight,
  Car,
  CurrencyDollar,
  Engine,
  GearSix,
  Handshake,
  Lightning,
  Package,
  Recycle,
  ShieldCheck,
  Star,
  SteeringWheel,
  Timer,
  Truck,
  Wrench,
} from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";
import Container from "@/components/layout/Container";
import { GOOGLE_REVIEWS } from "@/lib/content/reviews";
import {
  REASONS_TO_CHOOSE,
  SUPPLY_CARDS,
  USED_PART_BENEFITS,
  type SupplyCard,
} from "@/lib/content/sections";

/**
 * The marketing sections About, Contact and Sell your car share.
 *
 * Home has its own versions in `components/home`; these follow the same
 * design so the two pages read as one site, but stay separate because About's
 * wording differs (the fifth supply card's title, the closing line).
 *
 * Icons are mapped by title rather than read from the content file. The
 * content still carries the old emoji, which render differently on every
 * phone, and the same data is shared with pages that have not moved across.
 */

const SUPPLY_ICONS: Record<string, Icon> = {
  "Used Engines": Engine,
  "Gearboxes & Driveline": GearSix,
  "Panels & Body Parts": Car,
  "Electrical Components": Lightning,
  "Suspension & Steering": SteeringWheel,
  // About's name for the same card.
  "Mechanical Components": SteeringWheel,
  "Australia-Wide Delivery": Truck,
  "Trade & Workshop Supply": Handshake,
  "Supply & Fit Available": Wrench,
};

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
  "font-display text-[clamp(1.7rem,2.5vw,2.2rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance";

type HeroAction = { href: string; label: string };
type ProofItem = { icon: Icon; label: string };

/**
 * The first screen of About, Contact and Sell your car, built the way the
 * home page's is: the headline straight on the page, a photograph of the yard
 * in a rounded frame beside it, and the proof as a quiet line rather than a
 * row of boxes.
 *
 * Not the shared PageHero, which is text-first and quieter, because the owner
 * wanted these three pages to open exactly as Home does. The photographs are
 * the yard's own; stock imagery of a headlight said nothing about the place.
 */
export function YardHero({
  eyebrow,
  title,
  subtitle,
  image,
  actions = [],
  proof,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle: ReactNode;
  image: { src: string; alt: string };
  actions?: readonly HeroAction[];
  /** Shown after the Google rating, which leads because it is the fact a buyer weighs. */
  proof?: readonly ProofItem[];
  children?: ReactNode;
}) {
  const { ratingValue, reviewCount, profileUrl } = GOOGLE_REVIEWS;

  return (
    <section className="bg-night border-night-line font-body border-b text-white">
      <Container className="grid items-center gap-10 pt-10 pb-12 lg:grid-cols-12 lg:gap-12 lg:pt-14 lg:pb-16">
        <div className="lg:col-span-6">
          <p
            className="home-enter text-haze mb-5 inline-flex items-center gap-2 text-[13px] font-medium"
            style={{ "--i": 0 } as React.CSSProperties}
          >
            <span
              className="bg-brand h-1.5 w-1.5 rounded-full"
              aria-hidden="true"
            />
            {eyebrow}
          </p>

          <h1
            className="home-enter font-display mb-5 text-[clamp(2rem,3.3vw,2.8rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance"
            style={{ "--i": 1 } as React.CSSProperties}
          >
            {title}
          </h1>

          <div
            className="home-enter text-haze max-w-[54ch] text-[0.95rem] leading-relaxed"
            style={{ "--i": 2 } as React.CSSProperties}
          >
            {subtitle}
          </div>

          {children}

          {actions.length > 0 && (
            /* One red action, the rest quiet: two red buttons side by side ask
               the visitor to choose and answer neither. */
            <div
              className="home-enter mt-8 flex flex-wrap gap-3"
              style={{ "--i": 3 } as React.CSSProperties}
            >
              {actions.map((action, index) =>
                index === 0 ? (
                  <Link
                    key={action.href}
                    href={action.href}
                    className="group bg-brand hover:bg-brand-hover rounded-control inline-flex h-11 items-center gap-2 px-5 text-sm font-semibold transition-colors active:translate-y-px"
                  >
                    {action.label}
                    <ArrowRight
                      size={16}
                      weight="bold"
                      aria-hidden="true"
                      className="transition-transform group-hover:translate-x-0.5"
                    />
                  </Link>
                ) : (
                  <Link
                    key={action.href}
                    href={action.href}
                    className="rounded-control inline-flex h-11 items-center bg-white/[0.07] px-5 text-sm font-semibold transition-colors hover:bg-white/[0.13]"
                  >
                    {action.label}
                  </Link>
                ),
              )}
            </div>
          )}

          {proof && (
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
              {proof.map(({ icon: Glyph, label }) => (
                <li key={label} className="inline-flex items-center gap-1.5">
                  <Glyph size={15} weight="duotone" aria-hidden="true" />
                  {label}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div
          className="home-enter rounded-tile relative aspect-[5/4] overflow-hidden lg:col-span-6"
          style={{ "--i": 2 } as React.CSSProperties}
        >
          <Image
            src={image.src}
            alt={image.alt}
            fill
            priority
            sizes="(min-width: 1024px) 560px, 100vw"
            className="object-cover"
          />
          <p className="absolute bottom-3 left-3 rounded-full bg-black/55 px-3 py-1 text-xs font-medium backdrop-blur-md">
            On the yard in Berkeley Vale
          </p>
        </div>
      </Container>
    </section>
  );
}

/** The look of one card: on light or dark ground, product or service. */
type CardTone =
  "light-product" | "light-service" | "dark-product" | "dark-service";

const CARD_SHELL: Record<CardTone, string> = {
  "light-product": "border-snow-line border bg-white text-black",
  "light-service": "bg-night text-white",
  "dark-product": "border-night-line bg-night-raised border text-white",
  // Outlined only, so on the dark ground "a thing we do" still reads apart.
  "dark-service": "border-night-line border text-white",
};

const CARD_WELL: Record<CardTone, string> = {
  "light-product": "bg-brand/10 text-brand",
  "light-service": "bg-white/[0.07] text-white",
  "dark-product": "bg-brand/15 text-brand-text",
  "dark-service": "bg-white/[0.07] text-white",
};

function SupplyCardBody({
  card,
  tone,
  linked,
}: {
  card: SupplyCard;
  tone: CardTone;
  linked: boolean;
}) {
  const Glyph = SUPPLY_ICONS[card.title] ?? Wrench;
  const dark = tone !== "light-product";
  return (
    <>
      <span
        className={`rounded-control mb-6 inline-flex h-10 w-10 items-center justify-center ${CARD_WELL[tone]}`}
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
      {linked && card.slug && (
        <span
          className={`mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold ${
            dark ? "text-brand-text" : "text-brand"
          }`}
        >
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

/**
 * Category cards and service cards are drawn differently, so "a thing you can
 * buy" and "a thing we do" differ before a word is read, whether or not the
 * cards link anywhere.
 *
 * @param linked Home links each category card to its parts page; About shows
 *   the same cards as plain text, which is how both pages read today.
 * @param ground Light, as on Home, unless the section either side of it is
 *   already light; a page alternates dark and light rather than stacking two.
 */
export function WhatWeSupply({
  cards = SUPPLY_CARDS,
  linked = true,
  ground = "light",
  className = "",
}: {
  cards?: readonly SupplyCard[];
  linked?: boolean;
  ground?: "light" | "dark";
  className?: string;
}) {
  const light = ground === "light";
  return (
    <section
      className={`font-body py-14 md:py-20 ${
        light ? "bg-snow text-black" : "bg-night text-white"
      } ${className}`}
    >
      <Container>
        <div className="mb-9">
          <p
            className={`mb-3 text-sm font-semibold ${light ? "text-brand" : "text-brand-text"}`}
          >
            Used auto parts NSW
          </p>
          <h2 className={HEADING}>What We Supply</h2>
        </div>

        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card, index) => {
            const tone: CardTone = `${ground}-${card.slug ? "product" : "service"}`;
            const shell = `rounded-tile flex h-full min-h-[230px] flex-col p-6 ${CARD_SHELL[tone]}`;
            return (
              <li
                key={card.title}
                className="home-reveal"
                style={{ "--i": index % 4 } as React.CSSProperties}
              >
                {linked && card.slug ? (
                  <Link
                    href={`/parts/${card.slug}`}
                    className={`${shell} group transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-20px_rgb(0_0_0/0.35)]`}
                  >
                    <SupplyCardBody card={card} tone={tone} linked />
                  </Link>
                ) : (
                  <div className={shell}>
                    <SupplyCardBody card={card} tone={tone} linked={false} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}

export function WhyUsedParts({ className = "" }: { className?: string }) {
  return (
    <section
      className={`bg-night font-body pt-14 text-white md:pt-20 ${className}`}
    >
      <Container>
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
      </Container>
    </section>
  );
}

/**
 * The reasons in one panel beside a photograph of the yard, as on Home. A
 * different car from Home's, so a visitor moving between the two pages does
 * not see the same picture twice.
 *
 * @param closing The final line differs between the two pages, Home ends "or
 *   have a question", About "or want to sell your car fast".
 */
export function WhyChooseUs({
  closing,
  className = "",
}: {
  closing: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`bg-night font-body py-14 text-white md:py-20 ${className}`}
    >
      <Container>
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="rounded-tile relative min-h-[260px] overflow-hidden lg:col-span-5">
            <Image
              src="/images/2.webp"
              alt="A Nissan Elgrand under cover at the Central Coast Auto Parts yard"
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
          and all of Australia. {closing}
        </p>
      </Container>
    </section>
  );
}
