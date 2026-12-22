import Image from "next/image";
import Link from "next/link";
import {
  Clock,
  EnvelopeSimple,
  FacebookLogo,
  InstagramLogo,
  MapPin,
  Phone,
} from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";
import { MAKE_PAGES } from "@/lib/content/make-pages";
import { PART_CATEGORIES } from "@/lib/content/part-categories";
import { site } from "@/lib/site";
import Container from "./Container";
import HelpBand from "./HelpBand";

/**
 * Site footer.
 *
 * Server-rendered in full, so it ships no JavaScript. It is also the site's
 * main internal-linking hub: the category pages and the make pages both rank
 * for searches the flat catalogue cannot, and every page here links to all of
 * them, which is how a crawler reaches them and how link weight is spread
 * across the set. That is why the columns are what they are.
 *
 * The naming here is deliberate. /products is the whole searchable catalogue,
 * labelled "Browse All Parts"; /parts is the category hub, labelled "Parts by
 * Category". The two used to both read "Parts", which is the kind of thing that
 * makes a visitor click the wrong one.
 *
 * The profile links below and the `sameAs` entries in the Organization schema
 * were reconciled with the owner 2026-08-19; see the note in lib/site.ts.
 */

const SHOP_LINKS = [
  { href: "/products", label: "Browse All Parts" },
  { href: "/parts", label: "Parts by Category" },
  { href: "/wreckers", label: "Wreckers by Make" },
  { href: "/on-the-yard", label: "Cars on the Yard" },
  { href: "/sellyourcar", label: "Sell Your Car" },
] as const;

const COMPANY_LINKS = [
  { href: "/about", label: "About Us" },
  { href: "/blog", label: "Blog" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy & Cookies" },
  { href: "/terms-conditions", label: "Terms & Conditions" },
] as const;

/** Short footer labels; the full names live in the page headings. */
const CATEGORY_LABEL: Record<string, string> = {
  engines: "Engines",
  gearboxes: "Gearboxes",
  "body-panels": "Body Panels",
  electrical: "Electrical",
  suspension: "Suspension",
  cooling: "Cooling",
  interior: "Interior",
};

const PAYMENT_METHODS = [
  { src: "/images/maestro.webp", alt: "Maestro" },
  { src: "/images/mastercard.webp", alt: "Mastercard" },
  { src: "/images/paypal.webp", alt: "PayPal" },
  { src: "/images/visa.webp", alt: "Visa" },
  { src: "/images/express.webp", alt: "American Express" },
] as const;

/**
 * Where else the yard trades. Facebook and Instagram get drawn icons; the
 * marketplaces have no icon of their own, so their logos are shown in white
 * inside the same round-cornered chip and take their colour back on hover.
 * Every chip is the same size, which is what makes the row read as one set.
 */
type Profile = {
  href: string;
  label: string;
} & ({ Glyph: Icon } | { src: string; width: number; height: number });

const PROFILES: readonly Profile[] = [
  {
    // The yard's current Marketplace profile (Anto, 22 Dec 2026).
    href: "https://www.facebook.com/marketplace/profile/100005155590795/",
    label: "Central Coast Auto Parts on Facebook",
    Glyph: FacebookLogo,
  },
  {
    href: "https://www.instagram.com/centralcoastautoparts/",
    label: "Central Coast Auto Parts on Instagram",
    Glyph: InstagramLogo,
  },
  {
    href: "https://www.gumtree.com.au/web/s-user/1499623032693",
    label: "Central Coast Auto Parts on Gumtree",
    src: "/images/kiss.webp",
    width: 80,
    height: 40,
  },
  {
    href: "https://www.ebay.com.au/str/centralcoastautopartsaus",
    label: "Central Coast Auto Parts on eBay",
    src: "/images/ebay.webp",
    width: 68,
    height: 42,
  },
  {
    href: "https://www.partscheck.com.au/global/index.php",
    label: "partscheck.com.au",
    src: "/images/partscheck_logo.png",
    width: 68,
    height: 34,
  },
  {
    href: "https://app.repairconnection.com/",
    label: "Repair Connection",
    src: "/images/repairconnection.svg",
    width: 34,
    height: 34,
  },
];

/** A column heading, quiet so the links carry the column. */
function ColumnHeading({ children }: { children: string }) {
  return <h4 className="mb-4 text-sm font-semibold text-white">{children}</h4>;
}

/** A footer link. */
function FooterLink({ href, label }: { href: string; label: string }) {
  return (
    <li>
      <Link
        href={href}
        className="text-haze inline-block py-0.5 transition-colors hover:text-white"
      >
        {label}
      </Link>
    </li>
  );
}

function ContactRow({
  Glyph,
  children,
}: {
  Glyph: Icon;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-start gap-3">
      <Glyph
        size={18}
        weight="duotone"
        aria-hidden="true"
        className="text-brand-text mt-0.5 shrink-0"
      />
      <span>{children}</span>
    </li>
  );
}

function BrandBlock() {
  const { contact, address } = site;
  return (
    <div>
      <Image
        src="/images/darklogo.png"
        alt={site.name}
        width={210}
        height={66}
        className="mb-5 h-12 w-auto object-contain"
      />

      <p className="text-haze mb-6 max-w-xs leading-relaxed">
        Quality second-hand car parts, inspected and warranted, shipped
        Australia-wide from our yard in Berkeley Vale NSW.
      </p>

      <ul className="space-y-3 text-gray-300">
        <ContactRow Glyph={MapPin}>{address.displayLine}</ContactRow>
        <ContactRow Glyph={Clock}>{site.hours.shortLine}</ContactRow>
        <ContactRow Glyph={Phone}>
          <a
            href={`tel:${contact.phoneE164}`}
            data-phone-location="footer"
            className="font-semibold text-white hover:underline"
          >
            {contact.phone}
          </a>
        </ContactRow>
        <ContactRow Glyph={EnvelopeSimple}>
          <a
            href={`mailto:${contact.email}`}
            className="break-all hover:text-white"
          >
            {contact.email}
          </a>
        </ContactRow>
      </ul>

      <p className="mt-5 text-xs text-gray-500">
        Licensed NSW Auto Dismantler &middot; {contact.licence}
      </p>
    </div>
  );
}

export default function Footer() {
  return (
    <div className="bg-night font-body text-white">
      <HelpBand />

      <Container className="pt-4 pb-12 text-sm">
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 lg:grid-cols-12 lg:gap-12">
          <div className="col-span-2 lg:col-span-4">
            <BrandBlock />
          </div>

          <nav className="lg:col-span-2" aria-label="Shop">
            <ColumnHeading>Shop</ColumnHeading>
            <ul className="space-y-2.5">
              {SHOP_LINKS.map((link) => (
                <FooterLink key={link.href} {...link} />
              ))}
            </ul>
          </nav>

          <nav className="lg:col-span-2" aria-label="Parts by category">
            <ColumnHeading>By Category</ColumnHeading>
            <ul className="space-y-2.5">
              {PART_CATEGORIES.map((category) => (
                <FooterLink
                  key={category.slug}
                  href={`/parts/${category.slug}`}
                  label={CATEGORY_LABEL[category.slug] ?? category.label}
                />
              ))}
            </ul>
          </nav>

          <nav className="lg:col-span-2" aria-label="Wreckers by make">
            <ColumnHeading>By Make</ColumnHeading>
            <ul className="space-y-2.5">
              {MAKE_PAGES.map((page) => (
                <FooterLink
                  key={page.slug}
                  href={`/wreckers/${page.slug}`}
                  label={page.label}
                />
              ))}
            </ul>
          </nav>

          <nav className="lg:col-span-2" aria-label="Company">
            <ColumnHeading>Company</ColumnHeading>
            <ul className="space-y-2.5">
              {COMPANY_LINKS.map((link) => (
                <FooterLink key={link.href} {...link} />
              ))}
            </ul>
          </nav>
        </div>

        {/* Payments and profiles, on their own ruled strip. */}
        <div className="border-night-line mt-12 flex flex-col gap-6 border-t pt-8 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs text-gray-500">We accept</span>
            {PAYMENT_METHODS.map(({ src, alt }) => (
              <Image
                key={alt}
                src={src}
                alt={alt}
                width={40}
                height={26}
                className="h-6 w-auto"
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs text-gray-500">Find us</span>
            {PROFILES.map((profile) => (
              <a
                key={profile.href}
                href={profile.href}
                target="_blank"
                rel="noreferrer"
                aria-label={profile.label}
                className="group border-night-line rounded-control flex h-10 min-w-10 items-center justify-center border bg-white/[0.04] px-2.5 text-white transition-colors hover:border-white/25 hover:bg-white/[0.1]"
              >
                {"Glyph" in profile ? (
                  <profile.Glyph size={19} weight="fill" aria-hidden="true" />
                ) : (
                  <Image
                    src={profile.src}
                    alt=""
                    width={profile.width}
                    height={profile.height}
                    className="h-[18px] w-auto brightness-0 invert transition-[filter] group-hover:filter-none"
                  />
                )}
              </a>
            ))}
          </div>
        </div>
      </Container>

      {/*
        Google requires this notice whenever the reCAPTCHA badge is hidden by
        CSS, which it is in globals.css. Removing one without the other breaches
        their terms, keep the two together.
      */}
      <div className="border-night-line border-t px-4 py-4 text-center text-[11px] text-gray-500">
        &copy; {new Date().getFullYear()} {site.name}. This site is protected by
        reCAPTCHA and the Google{" "}
        <a
          href="https://policies.google.com/privacy"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-white"
        >
          Privacy Policy
        </a>{" "}
        and{" "}
        <a
          href="https://policies.google.com/terms"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-white"
        >
          Terms of Service
        </a>{" "}
        apply.
      </div>
    </div>
  );
}
