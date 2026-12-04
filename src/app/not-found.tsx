import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import Container from "@/components/layout/Container";
import { site } from "@/lib/site";

/**
 * Not-found page.
 *
 * Two improvements over the version it replaces, both of which needed a
 * framework that renders on the server:
 *
 * **It returns a real HTTP 404.** The old single-page app could only ever
 * answer 200 and then ask crawlers not to index the page, because the server
 * had already sent a successful response before the router knew the URL was
 * unknown. A genuine 404 is a far stronger signal, and it is what stops the
 * invented URLs that spam sites link to from being treated as real pages.
 *
 * **The robots directives no longer contradict each other.** The old build
 * shipped `index,follow` statically in index.html and injected `noindex,follow`
 * over the top, leaving the page carrying both an instruction to index it and
 * one not to. Google resolved that in our favour, but a page whose own tags
 * disagree is a bug waiting to be read the other way.
 *
 * Next emits two robots tags here, a bare `noindex`, and `noindex, follow`
 * from overriding the layout's inherited value. Both say the same thing (a bare
 * `noindex` implies `follow`, since following is the default), so there is no
 * conflict to resolve. No `robots` field is set below, because adding one only
 * produces a third tag saying it again.
 */
export const metadata: Metadata = {
  title: "Page Not Found | Central Coast Auto Parts",
  description:
    "The page you are looking for does not exist. Browse used car parts from our Berkeley Vale yard.",
};

export default function NotFound() {
  return (
    <div className="bg-night flex min-h-[60vh] items-center py-16 md:py-24">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          {/*
            The status as the eyebrow rather than as a giant numeral: the
            design system caps display type at about 3rem, and the sentence
            under it says more to a visitor than the code does.
          */}
          <p className="text-haze mb-4 inline-flex items-center gap-2 text-[13px] font-medium">
            <span className="bg-brand h-1.5 w-1.5 rounded-full" aria-hidden="true" />
            404
          </p>

          <h1 className="font-display text-[clamp(2rem,3.3vw,2.8rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance text-white">
            We couldn&apos;t find that page
          </h1>

          {/*
            Deliberately lighter than the original, which used gray-600 on
            black, about 3.2:1, below the 4.5:1 minimum for body text and
            genuinely hard to read. The copy is unchanged; only the contrast is
            corrected.
          */}
          <p className="text-haze mx-auto mt-4 max-w-[58ch] text-[0.95rem] leading-relaxed">
            The link may be out of date, or the page may have been moved. You
            can search our current stock by year, make and model, or call the
            yard on{" "}
            <a
              href={`tel:${site.contact.phoneE164}`}
              className="text-brand-text font-semibold whitespace-nowrap hover:underline"
            >
              (02) 4388 1818
            </a>{" "}
            and we&apos;ll check availability for you.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/products"
              className="group bg-brand hover:bg-brand-hover rounded-control inline-flex h-11 items-center gap-2 px-5 text-sm font-semibold text-white transition-colors"
            >
              Search parts
              <ArrowRight
                size={16}
                weight="bold"
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-0.5"
              />
            </Link>
            <Link
              href="/"
              className="rounded-control inline-flex h-11 items-center bg-white/[0.07] px-5 text-sm font-semibold text-white transition-colors hover:bg-white/[0.13]"
            >
              Back to home
            </Link>
            <Link
              href="/contact"
              className="rounded-control inline-flex h-11 items-center bg-white/[0.07] px-5 text-sm font-semibold text-white transition-colors hover:bg-white/[0.13]"
            >
              Contact us
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
}
