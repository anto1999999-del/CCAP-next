import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CurrencyDollar,
  ShieldCheck,
  Wrench,
} from "@phosphor-icons/react/dist/ssr";
import Container from "@/components/layout/Container";
import {
  REASONS_TO_CHOOSE,
  SUPPLY_CARDS,
  USED_PART_BENEFITS,
  type SupplyCard,
} from "@/lib/content/sections";
import { stagger } from "@/components/ui/motion";
import {
  BENEFIT_ICONS,
  REASON_ICONS,
  SUPPLY_ICONS,
} from "@/components/ui/icons";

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

const HEADING = "heading-section";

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
                style={stagger(index % 4)}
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
                style={stagger(index)}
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
                    style={stagger(index)}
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
