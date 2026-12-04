import Image from "next/image";
import Link from "next/link";
import {
  Armchair,
  ArrowRight,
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
import Container from "@/components/layout/Container";
import { BRAND_GRADIENT } from "@/components/layout/PageHero";
import { MAKE_PAGES } from "@/lib/content/make-pages";
import { GOOGLE_REVIEWS } from "@/lib/content/reviews";

/**
 * The yard's own photographs, with what is actually in each.
 *
 * Real cars on the concrete in Berkeley Vale, not stock imagery: the same
 * set the home page and the help band draw from. The alt text names the car
 * that is in the frame, so a make page showing a different make's car still
 * describes it truthfully.
 */
export const YARD_PHOTOS = {
  outlander: {
    src: "/images/1.webp",
    alt: "A Mitsubishi Outlander in the Central Coast Auto Parts yard, its stock details written on the windscreen",
  },
  colorado: {
    src: "/images/5.webp",
    alt: "A Holden Colorado 7 under cover at the Central Coast Auto Parts yard",
  },
  iload: {
    src: "/images/9.webp",
    alt: "A Hyundai iLoad van in the Central Coast Auto Parts yard",
  },
  xv: {
    src: "/images/12.webp",
    alt: "A Subaru XV in the Central Coast Auto Parts yard",
  },
  wrx: {
    src: "/images/16.webp",
    alt: "A Subaru Impreza WRX in the Central Coast Auto Parts yard",
  },
} as const;

export type YardPhoto = (typeof YARD_PHOTOS)[keyof typeof YARD_PHOTOS];

/** For pages with no photo of their own: a fixed pick, so a page never changes picture between visits. */
export const YARD_PHOTO_ROTATION: readonly YardPhoto[] = [
  YARD_PHOTOS.wrx,
  YARD_PHOTOS.xv,
  YARD_PHOTOS.colorado,
  YARD_PHOTOS.iload,
  YARD_PHOTOS.outlander,
];

/**
 * The first screen on /parts, /wreckers and their landing pages.
 *
 * Built the way the home page's first screen is: the headline straight on
 * the dark ground, a photograph of the yard beside it in a rounded frame,
 * and the proof as a quiet line under the buttons rather than as badges.
 * Separate from PageHero because these pages always carry the same two
 * actions and the proof line, and take their eyebrow from content written in
 * capitals.
 */
export default function CategoryHero({
  tagline,
  heading,
  intro,
  photo,
}: {
  tagline: string;
  heading: string;
  intro: string;
  photo: YardPhoto;
}) {
  const { ratingValue, reviewCount, profileUrl } = GOOGLE_REVIEWS;

  return (
    <section className="border-night-line border-b text-white" style={BRAND_GRADIENT}>
      <Container className="grid items-center gap-10 pt-10 pb-12 lg:grid-cols-12 lg:gap-12 lg:pt-14 lg:pb-14">
        <div className="lg:col-span-7">
          <p
            className="home-enter text-haze mb-5 inline-flex items-center gap-2 text-[13px] font-medium"
            style={{ "--i": 0 } as React.CSSProperties}
          >
            <span className="bg-brand h-1.5 w-1.5 rounded-full" aria-hidden="true" />
            {sentenceCase(tagline)}
          </p>

          <h1
            className="home-enter font-display mb-5 text-[clamp(2rem,3.3vw,2.8rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance"
            style={{ "--i": 1 } as React.CSSProperties}
          >
            {heading}
          </h1>

          <p
            className="home-enter text-haze mb-8 max-w-[58ch] text-[0.95rem] leading-relaxed"
            style={{ "--i": 2 } as React.CSSProperties}
          >
            {intro}
          </p>

          <div
            className="home-enter flex flex-wrap gap-3"
            style={{ "--i": 3 } as React.CSSProperties}
          >
            <Link
              href="/products"
              className="group bg-brand hover:bg-brand-hover rounded-control inline-flex h-11 items-center gap-2 px-5 text-sm font-semibold transition-colors active:translate-y-px"
            >
              Browse all parts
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
              Request a part
            </Link>
          </div>

          {/* The home page's proof line, word for word, so the claims match. */}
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
          className="home-enter rounded-tile relative aspect-[5/4] overflow-hidden lg:col-span-5"
          style={{ "--i": 2 } as React.CSSProperties}
        >
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            priority
            sizes="(min-width: 1024px) 480px, 100vw"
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

/**
 * The part-category icons, by slug.
 *
 * The category data carries an emoji for each, which renders differently on
 * every phone and is banned by the design system. The same drawings the home
 * page's category row uses, so a category looks the same wherever it appears.
 */
export const CATEGORY_ICONS: Record<string, Icon> = {
  engines: Engine,
  gearboxes: GearSix,
  "body-panels": Car,
  electrical: Lightning,
  suspension: SteeringWheel,
  cooling: Snowflake,
  interior: Armchair,
};

/*
  Names that keep their capitals once a tagline is lowered: the place, the
  state, and every make with a page. Taken from the make data so a new make
  page cannot come out as "subaru parts".
*/
const PROPER_NOUNS = [
  "Berkeley Vale",
  "Central Coast",
  "NSW",
  ...MAKE_PAGES.map((page) => page.label),
];

/**
 * "ENGINES, BERKELEY VALE NSW" to "Engines, Berkeley Vale NSW".
 *
 * The taglines are stored in capitals because the old design shouted them
 * through CSS anyway. The redesign bans capitalised labels, and CSS has no
 * sentence case, so the words are the same and only their case changes.
 */
function sentenceCase(text: string): string {
  let result = text.toLowerCase();
  for (const noun of PROPER_NOUNS) {
    result = result.replace(
      new RegExp(`\\b${noun.toLowerCase()}\\b`, "g"),
      noun,
    );
  }
  return result.charAt(0).toUpperCase() + result.slice(1);
}
