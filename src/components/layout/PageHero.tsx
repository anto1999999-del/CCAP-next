import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import Container from "./Container";

/**
 * The banner at the top of an interior page.
 *
 * One component, so every page opens the same way: a modest sentence-case
 * heading on the dark ground, and, where the page has a photograph that means
 * something, that photograph beside it in a rounded frame, the way the home
 * page does. The December 2026 redesign moved away from full-width photo
 * banners with a scrim and huge capitals, which read as dated.
 */

type HeroAction = { href: string; label: string };

/**
 * The ground behind headings on pages that do not use this component (the
 * part-category landing pages). It was a red wash; since the redesign it is
 * the plain dark ground, kept as a named export so those pages need no edit.
 */
export const BRAND_GRADIENT = {
  backgroundColor: "var(--color-night)",
} as const;

export default function PageHero({
  title,
  eyebrow,
  subtitle,
  image,
  actions = [],
  children,
}: {
  title: string;
  /** Short line above the title. */
  eyebrow?: string;
  subtitle?: string;
  /** Path under /images. Omit for a text-only banner. */
  image?: string;
  actions?: readonly HeroAction[];
  children?: ReactNode;
}) {
  return (
    <div className="bg-night border-night-line border-b">
      <Container
        className={`grid items-center gap-10 py-12 lg:py-16 ${image ? "lg:grid-cols-12" : ""}`}
      >
        <div className={image ? "lg:col-span-7" : "max-w-3xl"}>
          {eyebrow && (
            <p className="text-haze mb-4 inline-flex items-center gap-2 text-[13px] font-medium">
              <span className="bg-brand h-1.5 w-1.5 rounded-full" aria-hidden="true" />
              {eyebrow}
            </p>
          )}

          <h1 className="font-display text-[clamp(2rem,3.3vw,2.8rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance text-white">
            {title}
          </h1>

          {subtitle && (
            <p className="text-haze mt-4 max-w-[58ch] text-[0.95rem] leading-relaxed">
              {subtitle}
            </p>
          )}

          {children}

          {actions.length > 0 && (
            /*
              The first action is red and the rest are quiet. Red means "do
              this" everywhere on this site, so two red buttons side by side
              ask the visitor to choose between them and answer neither.
            */
            <div className="mt-7 flex flex-wrap gap-3">
              {actions.map((action, index) => (
                <Link
                  key={action.href}
                  href={action.href}
                  className={
                    index === 0
                      ? "bg-brand hover:bg-brand-hover rounded-control inline-flex h-11 items-center px-5 text-sm font-semibold text-white transition-colors"
                      : "rounded-control inline-flex h-11 items-center bg-white/[0.07] px-5 text-sm font-semibold text-white transition-colors hover:bg-white/[0.13]"
                  }
                >
                  {action.label}
                </Link>
              ))}
            </div>
          )}
        </div>

        {image && (
          <div className="rounded-tile relative aspect-[16/10] overflow-hidden lg:col-span-5">
            <Image
              src={image}
              alt=""
              fill
              priority
              sizes="(min-width: 1024px) 480px, 100vw"
              className="object-cover"
            />
          </div>
        )}
      </Container>
    </div>
  );
}
