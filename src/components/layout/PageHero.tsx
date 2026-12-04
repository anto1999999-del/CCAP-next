import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import Container from "./Container";
import TrustLine, {
  DEFAULT_TRUST,
  type TrustItem,
} from "@/components/ui/TrustLine";
import { stagger } from "@/components/ui/motion";
import type { YardPhoto } from "@/lib/content/yard-photos";

/**
 * The first screen of every page, home included.
 *
 * One component because there were four (home, the "yard" pages, the category
 * and make pages, and the plain pages), each a copy of the last with small
 * drift. They share the layout the owner approved on the home page: the
 * headline straight on the dark ground, a yard photograph in a rounded frame
 * beside it, and the proof as one quiet line rather than a row of boxes.
 *
 * On a phone the photograph comes first, at a wide crop, and the headline,
 * buttons and proof follow it in reading order. With the photo below, a phone
 * showed the stars and then a large picture after the buttons, which read as
 * the page starting twice.
 *
 * The photograph does not animate in. It is usually the largest thing on the
 * screen, and holding it back would hold back the moment the page looks loaded.
 */

export type HeroAction = { href: string; label: string };

/** The two ways on from a category or make page's first screen. */
export const PARTS_HERO_ACTIONS: readonly HeroAction[] = [
  { href: "/products", label: "Browse all parts" },
  { href: "/contact", label: "Request a part" },
];

export default function PageHero({
  eyebrow,
  title,
  subtitle,
  photo,
  actions = [],
  trust,
  children,
  footer,
}: {
  /** Short line above the title, in sentence case. */
  eyebrow?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  photo?: YardPhoto;
  /** The first is the red action; the rest are quiet. */
  actions?: readonly HeroAction[];
  /** `true` for the rating plus the usual claims, or the claims to show. */
  trust?: boolean | readonly TrustItem[];
  /** Anything that belongs under the subtitle, such as a search box. */
  children?: ReactNode;
  /** Full-width content under the hero, such as the home category row. */
  footer?: ReactNode;
}) {
  const trustItems = trust === true ? DEFAULT_TRUST : trust || null;

  return (
    <section className="bg-night border-night-line font-body border-b text-white">
      <Container
        className={`grid items-center gap-7 pt-5 pb-10 sm:pt-8 lg:gap-12 lg:pt-14 lg:pb-14 ${photo ? "lg:grid-cols-12" : ""}`}
      >
        <div className={photo ? "lg:col-span-6" : "max-w-3xl lg:py-2"}>
          {eyebrow && (
            <p
              className="home-enter text-haze mb-4 inline-flex items-center gap-2 text-[13px] font-medium"
              style={stagger(0)}
            >
              <span
                className="bg-brand h-1.5 w-1.5 rounded-full"
                aria-hidden="true"
              />
              {eyebrow}
            </p>
          )}

          <h1 className="home-enter heading-page mb-4" style={stagger(1)}>
            {title}
          </h1>

          {subtitle && (
            <div
              className="home-enter text-haze max-w-[56ch] text-[0.95rem] leading-relaxed"
              style={stagger(2)}
            >
              {subtitle}
            </div>
          )}

          {children}

          {actions.length > 0 && (
            <div
              className="home-enter mt-7 flex flex-wrap gap-3"
              style={stagger(3)}
            >
              {actions.map((action, index) =>
                index === 0 ? (
                  <Link
                    key={action.href}
                    href={action.href}
                    className="group btn-primary"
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
                    className="btn-quiet"
                  >
                    {action.label}
                  </Link>
                ),
              )}
            </div>
          )}

          {trustItems && (
            <TrustLine items={trustItems} className="home-enter mt-7" />
          )}
        </div>

        {photo && (
          <div className="rounded-tile relative order-first aspect-[16/10] overflow-hidden lg:order-none lg:col-span-6 lg:aspect-[5/4]">
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              preload
              sizes="(min-width: 1280px) 560px, (min-width: 1024px) 45vw, 100vw"
              className="object-cover"
            />
            <p className="absolute bottom-3 left-3 rounded-full bg-black/55 px-3 py-1 text-xs font-medium backdrop-blur-md">
              On the yard in Berkeley Vale
            </p>
          </div>
        )}
      </Container>

      {footer}
    </section>
  );
}
