import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import PageHero from "@/components/layout/PageHero";
import { CATEGORY_ICONS, FALLBACK_ICON } from "@/components/ui/icons";
import { PART_CATEGORIES } from "@/lib/content/part-categories";
import { PAGE_PHOTOS } from "@/lib/content/yard-photos";

/**
 * The home page's first screen: the shared hero, with every part category one
 * tap away underneath it.
 *
 * The headline keeps the exact wording the page has ranked with; only its
 * second half is set in the quieter colour.
 */

/** Short labels so the whole row fits one line; the pages carry the full names. */
const SHORT_LABEL: Record<string, string> = {
  engines: "Engines",
  gearboxes: "Gearboxes",
  "body-panels": "Body panels",
  electrical: "Electrical",
  suspension: "Suspension",
  cooling: "Cooling",
  interior: "Interior",
};

function CategoryRow() {
  return (
    <nav aria-label="Shop by part type" className="border-night-line border-t">
      <ul className="mx-auto flex w-full max-w-[1280px] gap-1 overflow-x-auto px-3 py-3 lg:justify-between lg:px-7">
        {PART_CATEGORIES.map(({ slug, label }) => {
          const Glyph = CATEGORY_ICONS[slug] ?? FALLBACK_ICON;
          return (
            <li key={slug} className="shrink-0">
              <Link
                href={`/parts/${slug}`}
                className="group text-haze rounded-control flex h-11 items-center gap-2 px-3 text-[13px] font-medium whitespace-nowrap transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                <Glyph
                  size={17}
                  weight="duotone"
                  aria-hidden="true"
                  className="group-hover:text-brand-text transition-colors"
                />
                {SHORT_LABEL[slug] ?? label}
              </Link>
            </li>
          );
        })}
        <li className="shrink-0">
          <Link
            href="/parts"
            className="group text-brand-text rounded-control flex h-11 items-center gap-1.5 px-3 text-[13px] font-semibold whitespace-nowrap hover:bg-white/[0.06]"
          >
            All part categories
            <ArrowRight
              size={14}
              weight="bold"
              aria-hidden="true"
              className="transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        </li>
      </ul>
    </nav>
  );
}

export default function HomeHero() {
  return (
    <PageHero
      eyebrow="Central Coast Auto Parts, Berkeley Vale NSW"
      title={
        <>
          Used Car Parts Central Coast NSW:{" "}
          <span className="text-haze">Engines, Gearboxes, Panels & More</span>
        </>
      }
      subtitle="Central Coast Auto Parts is a trusted used auto parts supplier and car wrecker based in Berkeley Vale, NSW. We stock quality second-hand engines, gearboxes, body panels, electrical components and mechanical parts for everyday cars, 4x4s, vans and light commercials, all tested, warranted and ready to ship Australia-wide."
      photo={PAGE_PHOTOS.home}
      actions={[
        { href: "/products", label: "Browse used parts" },
        { href: "/contact", label: "Contact us" },
      ]}
      trust
      footer={<CategoryRow />}
    />
  );
}
