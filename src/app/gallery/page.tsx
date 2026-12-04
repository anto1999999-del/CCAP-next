import type { Metadata } from "next";
import { withSeoOverride } from "@/lib/seo/override-store";
import JsonLd from "@/components/JsonLd";
import { Certificate, Truck } from "@phosphor-icons/react/dist/ssr";
import Container from "@/components/layout/Container";
import ContactFormSection from "@/components/ContactFormSection";
import GalleryGrid from "@/components/gallery/GalleryGrid";
import { YardHero } from "@/components/sections/MarketingSections";
import { listMakes, listVehicles } from "@/lib/blog/gallery";
import { breadcrumbSchema } from "@/lib/schema/breadcrumbs";
import { site } from "@/lib/site";

const BASE_METADATA: Metadata = {
  title: "Vehicle Gallery | Central Coast Auto Parts Berkeley Vale NSW",
  description:
    "A look at cars we have dismantled at our Berkeley Vale yard. Filter by make, then call us to check the part you need. We hold far more stock than we photograph.",
  alternates: { canonical: "/gallery" },
};

export default async function GalleryPage() {
  const [vehicles, makes] = await Promise.all([listVehicles(), listMakes()]);

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Gallery", path: "/gallery" },
        ])}
      />
      {/*
        Listed as an ItemList so the yard's stock is legible to search engines
        as a collection rather than as a page of unrelated images.
      */}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Vehicle gallery at Central Coast Auto Parts",
          numberOfItems: vehicles.length,
          itemListElement: vehicles.map((vehicle, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: vehicle.title,
            image: vehicle.image?.url,
          })),
        }}
      />

      {/*
        A car from the yard itself beside the heading, as on the home page.
        The old hero image had "EXPLORE OUR SALVAGE VEHICLES" burnt into it,
        which is why this page went without a photograph for a while.
      */}
      <YardHero
        eyebrow="Vehicle gallery"
        title="Gallery"
        subtitle={`A showcase of cars we have dismantled at Berkeley Vale. We hold far more stock than we photograph, so call us on ${site.contact.phone} and we will check the part you need.`}
        image={{
          src: "/images/2.webp",
          alt: "A Nissan Elgrand in the Central Coast Auto Parts yard",
        }}
        actions={[
          { href: "/products", label: "Browse parts" },
          { href: "/contact", label: "Ask about a part" },
        ]}
        proof={[
          { icon: Certificate, label: "Licensed NSW auto dismantler" },
          { icon: Truck, label: "Freight Australia-wide" },
        ]}
      />

      <div className="bg-snow font-body py-14 text-black md:py-20">
        <Container>
          <GalleryGrid vehicles={vehicles} makes={makes} tone="light" />
        </Container>
      </div>

      <ContactFormSection />
    </>
  );
}

/** The title agent's override for this page, when it has set one. */
export function generateMetadata(): Promise<Metadata> {
  return withSeoOverride("/gallery", BASE_METADATA);
}
