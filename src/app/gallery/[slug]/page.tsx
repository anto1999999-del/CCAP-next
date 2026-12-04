import type { Metadata } from "next";
import { withSeoOverride } from "@/lib/seo/override-store";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Clock, Phone } from "@phosphor-icons/react/dist/ssr";
import JsonLd from "@/components/JsonLd";
import Container from "@/components/layout/Container";
import PageHero from "@/components/layout/PageHero";
import ContactFormSection from "@/components/ContactFormSection";
import VehiclePhotos from "@/components/gallery/VehiclePhotos";
import VehicleCard from "@/components/gallery/VehicleCard";
import {
  getRelatedVehicles,
  getVehicle,
  listVehicleSlugs,
} from "@/lib/blog/gallery";
import { breadcrumbSchema } from "@/lib/schema/breadcrumbs";
import { absoluteUrl, site } from "@/lib/site";

/** Every vehicle is known at build time, so every page is static. */
export async function generateStaticParams() {
  return (await listVehicleSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const vehicle = await getVehicle(slug);
  if (!vehicle) return {};

  /*
    Written here rather than carried from Yoast. The 26 vehicle descriptions
    were auto-generated on WordPress: four repeat themselves mid-sentence, some
    run to 465 characters, and two titles contain the vehicle name twice. The
    87 articles have hand-written meta and keep theirs untouched.
  */
  const title = `${vehicle.title} | Used Parts | ${site.name}`;
  const description = `Used parts from a ${vehicle.title} dismantled at our Berkeley Vale yard. Call ${site.contact.phone} and we will check the part you need.`;

  return withSeoOverride(`/gallery/${vehicle.slug}`, {
    title,
    description,
    alternates: { canonical: `/gallery/${vehicle.slug}` },
    openGraph: {
      title,
      description,
      type: "article",
      url: `${site.url}/gallery/${vehicle.slug}`,
      images: vehicle.photos[0] ? [{ url: vehicle.photos[0].url }] : undefined,
    },
  });
}

export default async function VehiclePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const vehicle = await getVehicle(slug);
  if (!vehicle) notFound();

  const related = await getRelatedVehicles(slug);

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Gallery", path: "/gallery" },
          { name: vehicle.title, path: `/gallery/${vehicle.slug}` },
        ])}
      />
      {/*
        Described as a Vehicle rather than an Article. It is a car in the yard,
        not something written, and the make and model are the parts of it worth
        making machine readable.
      */}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Vehicle",
          name: vehicle.title,
          url: `${site.url}/gallery/${vehicle.slug}`,
          image: vehicle.photos.map((photo) => absoluteUrl(photo.url)),
          ...(vehicle.make
            ? { brand: { "@type": "Brand", name: vehicle.make } }
            : {}),
          ...(vehicle.model ? { model: vehicle.model } : {}),
          ...(vehicle.year ? { vehicleModelDate: String(vehicle.year) } : {}),
          offers: {
            "@type": "Offer",
            availability: "https://schema.org/InStock",
            seller: { "@id": `${site.url}/#organization` },
          },
        }}
      />

      <PageHero
        eyebrow={[vehicle.year, vehicle.make].filter(Boolean).join(" ")}
        title={vehicle.model || vehicle.title}
        subtitle={`Dismantled at our Berkeley Vale yard. If you need something off this car, or off one like it, call ${site.contact.phone} and we will check for you.`}
        actions={[
          { href: "/contact", label: "Ask about a part" },
          { href: "/gallery", label: "Back to gallery" },
        ]}
      />

      <div className="bg-night font-body py-14 text-white md:py-20">
        <Container>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[3fr_2fr] lg:gap-12">
            <VehiclePhotos photos={vehicle.photos} title={vehicle.title} />

            <div>
              {/*
                The description is WordPress HTML, cleaned on the way in by
                cleanPostHtml. .blog-body carries the article typography so
                headings and paragraphs read the same here as on a post.
              */}
              <div
                className="blog-body"
                dangerouslySetInnerHTML={{ __html: vehicle.bodyHtml }}
              />

              {/*
                A way into the catalogue, not just a phone number.

                These twenty-six pages were a dead end: somebody who searched
                for their own car, found it here and wanted a part off it had
                nothing to click. Now the car's own make and model go straight
                into the catalogue filter, which is both the journey a visitor
                wants and a link from a page about a vehicle to the pages
                selling its parts.
              */}
              <div className="border-night-line bg-night-raised rounded-tile mt-8 border p-6">
                <h2 className="font-display mb-4 text-lg font-semibold tracking-tight text-white">
                  Looking for a part off this car?
                </h2>

                <div className="mb-6 flex flex-wrap gap-3">
                  {vehicle.make && vehicle.model && (
                    <Link
                      href={`/products?make=${encodeURIComponent(vehicle.make)}&model=${encodeURIComponent(vehicle.model)}`}
                      className="group bg-brand hover:bg-brand-hover rounded-control inline-flex h-11 items-center gap-2 px-5 text-sm font-semibold text-white transition-colors"
                    >
                      {vehicle.make} {vehicle.model} parts in stock
                      <ArrowRight
                        size={16}
                        weight="bold"
                        aria-hidden="true"
                        className="transition-transform group-hover:translate-x-0.5"
                      />
                    </Link>
                  )}
                  {vehicle.make && (
                    <Link
                      href={`/products?make=${encodeURIComponent(vehicle.make)}`}
                      className="rounded-control inline-flex h-11 items-center bg-white/[0.07] px-5 text-sm font-semibold text-white transition-colors hover:bg-white/[0.13]"
                    >
                      All {vehicle.make} parts
                    </Link>
                  )}
                </div>

                <p className="text-haze mb-3 text-[0.9rem]">
                  Cannot see it listed? We hold far more than we photograph.
                </p>
                <a
                  href={`tel:${site.contact.phoneE164}`}
                  className="group rounded-control -mx-2 flex items-center gap-3 p-2 transition-colors hover:bg-white/[0.05]"
                >
                  <span className="bg-brand/15 text-brand-text rounded-control inline-flex h-10 w-10 shrink-0 items-center justify-center">
                    <Phone size={19} weight="duotone" aria-hidden="true" />
                  </span>
                  <span className="font-display text-xl font-semibold tracking-tight text-white">
                    {site.contact.phone}
                  </span>
                </a>
                <p className="text-haze mt-1 flex items-center gap-3 text-[13px]">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center">
                    <Clock size={18} weight="duotone" aria-hidden="true" />
                  </span>
                  {site.hours.displayLine}
                </p>
              </div>
            </div>
          </div>

          {related.length > 0 && (
            <div className="mt-16 md:mt-20">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <h2 className="font-display text-[clamp(1.7rem,2.5vw,2.2rem)] leading-[1.08] font-semibold tracking-[-0.03em]">
                  More from the gallery
                </h2>
                <Link
                  href="/gallery"
                  className="group text-brand-text inline-flex items-center gap-1.5 text-sm font-semibold"
                >
                  See more of the gallery
                  <ArrowRight
                    size={15}
                    weight="bold"
                    aria-hidden="true"
                    className="transition-transform group-hover:translate-x-1"
                  />
                </Link>
              </div>
              <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((other, index) => (
                  <li
                    key={other.slug}
                    className="home-reveal"
                    style={{ "--i": index % 3 } as React.CSSProperties}
                  >
                    <VehicleCard vehicle={other} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Container>
      </div>

      <ContactFormSection />
    </>
  );
}
