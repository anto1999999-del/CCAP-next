import type { Metadata } from "next";
import { withSeoOverride } from "@/lib/seo/override-store";
import JsonLd from "@/components/JsonLd";
import HomeHero from "@/components/home/HomeHero";
import YardCars from "@/components/home/YardCars";
import SupplyTags from "@/components/home/SupplyTags";
import { WhyChooseUs, WhyUsedParts } from "@/components/home/WhySections";
import HomeReviews from "@/components/home/HomeReviews";
import HomeFaq from "@/components/home/HomeFaq";
import HomeContact from "@/components/home/HomeContact";
import { HOMEPAGE_FAQS, faqSchema } from "@/lib/faqs";
import { homeBusinessSchema } from "@/lib/schema/business";

/*
  Rebuilt daily, like the category and make pages, so "On the yard now"
  follows the nightly parts sync: part counts stay current and a car whose
  last part sold drops off. The rest of the page does not change between builds.
*/
export const revalidate = 86400;

const BASE_METADATA: Metadata = {
  /*
    Set here rather than inherited from the layout. A canonical on the layout
    is handed to every page that does not set its own, and four of them did
    not: the cart, the checkout, the order confirmation and the sign-in page
    were all naming the home page as their canonical address.

    The bare origin is what the current site emits with a trailing slash. An
    empty path normalises to "/" so crawlers treat them identically and no
    value is lost.

    Do NOT reach for `trailingSlash: true` in next.config to close that gap: it
    redirects every route on the site (/about -> /about/), which would change
    all ~32k product URLs and is precisely the risk this migration exists to
    avoid.
  */
  alternates: { canonical: "/" },
};

/**
 * Home page.
 *
 * Redesigned in December 2026 so the site no longer looks like the competing
 * yards (see the home section of globals.css for what they share and what this
 * does instead). Front end only: the same headings, copy, links and
 * structured data as before, so nothing the page ranks for is lost.
 *
 * Everything here is a server component. The page ships no JavaScript of its
 * own; the FAQ opens with <details>, and the cards animate with CSS.
 */
export default function HomePage() {
  return (
    <div className="bg-night font-body">
      <JsonLd data={homeBusinessSchema()} />
      <JsonLd data={faqSchema(HOMEPAGE_FAQS)} />

      <HomeHero />
      <YardCars />
      <SupplyTags />
      <WhyUsedParts />
      <WhyChooseUs />
      <HomeReviews />
      <HomeFaq faqs={HOMEPAGE_FAQS} />
      <HomeContact />
    </div>
  );
}

/** The title agent's override for this page, when it has set one. */
export function generateMetadata(): Promise<Metadata> {
  return withSeoOverride("/", BASE_METADATA);
}
