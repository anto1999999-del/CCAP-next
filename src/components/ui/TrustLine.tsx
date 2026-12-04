import { ShieldCheck, Star, Truck } from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";
import { GOOGLE_REVIEWS } from "@/lib/content/reviews";

export type TrustItem = { icon: Icon; label: string };

/** What most pages back the headline with, after the rating. */
export const DEFAULT_TRUST: readonly TrustItem[] = [
  { icon: Truck, label: "Freight Australia-wide" },
  { icon: ShieldCheck, label: "Warranty on major components" },
];

/**
 * The quiet line of proof under a hero's buttons: the Google rating first,
 * because it is the fact a buyer weighs, then a few short claims.
 *
 * The rating reads the same `GOOGLE_REVIEWS` value as the AggregateRating
 * markup, so what the visitor sees and what Google is told cannot disagree.
 */
export default function TrustLine({
  items = DEFAULT_TRUST,
  className = "",
}: {
  items?: readonly TrustItem[];
  className?: string;
}) {
  const { ratingValue, reviewCount, profileUrl } = GOOGLE_REVIEWS;

  return (
    <ul
      className={`text-haze flex flex-wrap gap-x-6 gap-y-2 text-[13px] ${className}`}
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
      {items.map(({ icon: Glyph, label }) => (
        <li key={label} className="inline-flex items-center gap-1.5">
          <Glyph size={15} weight="duotone" aria-hidden="true" />
          {label}
        </li>
      ))}
    </ul>
  );
}
