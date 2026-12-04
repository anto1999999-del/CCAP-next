import { ArrowUpRight, Star } from "@phosphor-icons/react/dist/ssr";
import Container from "@/components/layout/Container";
import { GOOGLE_REVIEWS } from "@/lib/content/reviews";

/**
 * What customers say, and the rating that says it.
 *
 * This exists because the home page already told Google the business has a
 * rating and showed the visitor nothing. Rating markup is meant to describe
 * something on the page; this is that something.
 *
 * It renders quotes when there are quotes and the rating on its own when there
 * are not. An empty testimonial section with placeholder text would be worse
 * than no section, and invented quotes would be worse than both.
 *
 * Drawn the same way as the home page's reviews (light ground, the rating as
 * a card that links out) so a page that adds it does not look like a
 * different site.
 */
export default function Reviews() {
  const { ratingValue, reviewCount, profileUrl, quotes } = GOOGLE_REVIEWS;
  const filled = Math.round(ratingValue);

  return (
    <section className="bg-snow font-body py-14 text-black md:py-20">
      <Container>
        <div className="mb-9 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-brand mb-3 text-sm font-semibold">Reviews</p>
            <h2 className="font-display text-[clamp(1.7rem,2.5vw,2.2rem)] leading-[1.08] font-semibold tracking-[-0.03em]">
              What our customers say
            </h2>
            <p className="text-graphite mt-3 max-w-[52ch] text-[0.95rem] leading-relaxed">
              Every review is on our Google Business Profile, written by the
              people who bought the parts.
            </p>
          </div>

          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="border-snow-line rounded-tile group flex items-center gap-5 border bg-white py-4 pr-5 pl-6 transition-shadow hover:shadow-[0_18px_40px_-24px_rgb(0_0_0/0.4)]"
          >
            <span className="font-display text-3xl font-semibold tracking-tight tabular-nums">
              {ratingValue.toFixed(1)}
            </span>
            <span>
              <span
                className="text-brand flex gap-0.5"
                aria-label={`${ratingValue} out of 5`}
              >
                {Array.from({ length: 5 }, (_, index) => (
                  <Star
                    key={index}
                    size={16}
                    weight={index < filled ? "fill" : "regular"}
                    aria-hidden="true"
                  />
                ))}
              </span>
              <span className="text-graphite mt-1 block text-sm">
                from {reviewCount.toLocaleString()} Google reviews
              </span>
            </span>
            <ArrowUpRight
              size={18}
              aria-hidden="true"
              className="text-graphite transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
            <span className="sr-only">Read the reviews on Google</span>
          </a>
        </div>

        {quotes.length > 0 && (
          <ul className="columns-1 gap-4 md:columns-2 lg:columns-3">
            {quotes.map((entry, index) => (
              <li
                key={entry.quote}
                className="home-reveal border-snow-line rounded-tile mb-4 break-inside-avoid border bg-white p-6"
                style={{ "--i": index % 3 } as React.CSSProperties}
              >
                <blockquote className="text-[0.95rem] leading-relaxed">
                  {entry.quote}
                </blockquote>
                <p className="mt-6 flex items-center gap-3 text-sm font-semibold">
                  <span
                    aria-hidden="true"
                    className="bg-brand/10 text-brand flex h-9 w-9 items-center justify-center rounded-full text-sm"
                  >
                    {entry.name.charAt(0).toUpperCase()}
                  </span>
                  <span>
                    {entry.name}
                    {entry.location && (
                      <span className="text-graphite font-normal">
                        , {entry.location}
                      </span>
                    )}
                  </span>
                </p>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </section>
  );
}
