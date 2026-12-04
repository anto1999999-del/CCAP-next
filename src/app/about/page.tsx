import type { Metadata } from "next";
import { withSeoOverride } from "@/lib/seo/override-store";
import Image from "next/image";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import {
  ArrowRight,
  Certificate,
  MapPin,
  Truck,
} from "@phosphor-icons/react/dist/ssr";
import Container from "@/components/layout/Container";
import ContactFormSection from "@/components/ContactFormSection";
import {
  WhatWeSupply,
  WhyChooseUs,
  WhyUsedParts,
  YardHero,
} from "@/components/sections/MarketingSections";
import { ABOUT_SUPPLY_CARDS, SERVICE_AREAS } from "@/lib/content/sections";
import { breadcrumbSchema } from "@/lib/schema/breadcrumbs";
import { site } from "@/lib/site";

const BASE_METADATA: Metadata = {
  title: "Car Wreckers Berkeley Vale NSW | Central Coast Auto Parts",
  description:
    "A licensed auto dismantler in Berkeley Vale NSW. We supply used engines, gearboxes, panels and electrical parts, all tested and sold with warranty.",
  alternates: { canonical: "/about" },
};

/** Category links used in the opening paragraph. */
const PART_LINKS = [
  { href: "/parts/engines", label: "engines" },
  { href: "/parts/gearboxes", label: "gearboxes" },
  { href: "/parts/body-panels", label: "body panels" },
  { href: "/parts/electrical", label: "electrical components" },
  { href: "/parts/suspension", label: "suspension" },
] as const;

export default function AboutPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "About Us", path: "/about" },
        ])}
      />

      <YardHero
        eyebrow="Berkeley Vale NSW"
        title="About us"
        subtitle="A licensed auto dismantler on the Central Coast, supplying used engines, gearboxes, panels and electrical parts. Inspected before they leave the yard and shipped Australia-wide."
        image={{
          src: "/images/12.webp",
          alt: "A Subaru XV in the Central Coast Auto Parts yard at Berkeley Vale",
        }}
        actions={[
          { href: "/products", label: "Browse parts" },
          { href: "/contact", label: "Contact us" },
        ]}
        proof={[
          { icon: Certificate, label: "Licensed NSW auto dismantler" },
          { icon: Truck, label: "Freight Australia-wide" },
        ]}
      />

      {/*
        The story beside the yard itself. These were a business-card graphic
        with the phone number set in an image; the yard's own photographs say
        more about a wrecker than its letterhead does.
      */}
      <section className="bg-snow font-body py-14 text-black md:py-20">
        <Container className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="order-2 grid grid-cols-2 gap-4 lg:order-1 lg:col-span-6">
            <div className="rounded-tile relative col-span-2 aspect-[16/10] overflow-hidden">
              <Image
                src="/images/16.webp"
                alt="The Central Coast Auto Parts yard at Berkeley Vale"
                fill
                sizes="(min-width: 1024px) 600px, 100vw"
                className="object-cover"
              />
            </div>
            <div className="rounded-tile relative aspect-[4/3] overflow-hidden">
              <Image
                src="/images/5.webp"
                alt="A Holden Colorado 7 under cover at the yard"
                fill
                sizes="(min-width: 1024px) 300px, 50vw"
                className="object-cover"
              />
            </div>
            <div className="rounded-tile relative aspect-[4/3] overflow-hidden">
              <Image
                src="/images/3.webp"
                alt="A Lexus IS with its stock details on the windscreen"
                fill
                sizes="(min-width: 1024px) 300px, 50vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-6">
            <h2 className="font-display mb-6 text-[clamp(1.7rem,2.5vw,2.2rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance">
              Central Coast&apos;s Trusted Car Wreckers &amp; Used Auto Parts
              Supplier, Berkeley Vale NSW
            </h2>

            <div className="text-graphite space-y-4 text-[0.95rem] leading-relaxed">
              <p>
                Central Coast Auto Parts is a licensed auto dismantler and used
                car parts supplier based in{" "}
                <span className="font-semibold text-black">
                  Berkeley Vale, NSW
                </span>
                . We supply quality second-hand{" "}
                {PART_LINKS.map((link, index) => (
                  <span key={link.href}>
                    <Link
                      href={link.href}
                      className="text-brand font-medium underline-offset-2 hover:underline"
                    >
                      {link.label}
                    </Link>
                    {index < PART_LINKS.length - 1 ? ", " : ""}
                  </span>
                ))}{" "}
                and more, for cars, 4WDs, vans and light commercials across all
                major Japanese, Korean, European and Australian makes and
                models.
              </p>
              <p>
                Every part is carefully inspected before sale and all major
                components are sold with a{" "}
                <span className="text-brand font-semibold">warranty</span> for
                your peace of mind. We are a fully licensed operation (Licence
                No. {site.contact.licence}) committed to quality and honest
                service on every job.
              </p>
              <p>
                We supply smash repairers, mechanics, insurance companies and
                everyday customers across the Central Coast (Gosford, Wyong,
                Tuggerah and beyond) as well as Newcastle, Sydney and
                Australia-wide with fast freight and same-day dispatch where
                possible. Can&apos;t find what you need? Call us on{" "}
                <a
                  href={`tel:${site.contact.phoneE164}`}
                  className="text-brand font-semibold underline-offset-2 hover:underline"
                >
                  {site.contact.phone}
                </a>{" "}
                and we&apos;ll check our full stock for you.
              </p>
            </div>

            <Link
              href="/contact"
              className="group bg-brand hover:bg-brand-hover rounded-control mt-8 inline-flex h-11 items-center gap-2 px-5 text-sm font-semibold text-white transition-colors active:translate-y-px"
            >
              Contact Us
              <ArrowRight
                size={16}
                weight="bold"
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </Container>
      </section>

      {/*
        About lists the same categories as Home but without linking them. On
        the dark ground here because the sections either side are light.
      */}
      <WhatWeSupply cards={ABOUT_SUPPLY_CARDS} linked={false} ground="dark" />

      <section className="bg-snow font-body py-14 text-black md:py-20">
        <Container>
          <div className="mb-9 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-brand mb-3 text-sm font-semibold">
                Local and nationwide
              </p>
              <h2 className="font-display text-[clamp(1.7rem,2.5vw,2.2rem)] leading-[1.08] font-semibold tracking-[-0.03em]">
                Areas We Serve
              </h2>
            </div>
            <p className="text-graphite max-w-[46ch] text-[0.95rem] leading-relaxed">
              Based in Berkeley Vale, we supply used car parts locally and ship
              Australia-wide every business day.
            </p>
          </div>

          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {SERVICE_AREAS.map((location, index) => (
              <li
                key={location.area}
                className="home-reveal border-snow-line rounded-control flex items-center gap-3 border bg-white p-3"
                style={{ "--i": index % 6 } as React.CSSProperties}
              >
                <span className="bg-brand/10 text-brand rounded-control inline-flex h-9 w-9 shrink-0 items-center justify-center">
                  <MapPin size={18} weight="duotone" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">
                    {location.area}
                  </span>
                  <span className="text-graphite block text-xs">
                    {location.note}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <WhyUsedParts />
      <WhyChooseUs
        closing={
          <>
            Whether you need a used engine, a replacement panel or want to sell
            your car fast,{" "}
            <span className="text-brand-text font-semibold">
              Central Coast Auto Parts has you covered.
            </span>
          </>
        }
      />

      <ContactFormSection />
    </>
  );
}

/** The title agent's override for this page, when it has set one. */
export function generateMetadata(): Promise<Metadata> {
  return withSeoOverride("/about", BASE_METADATA);
}
