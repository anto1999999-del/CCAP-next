import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  Car,
  Check,
  Info,
  MagnifyingGlass,
  Phone,
  Plus,
  ShieldCheck,
  Truck,
} from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import Container from "@/components/layout/Container";
import AddToCartButton from "@/components/parts/AddToCartButton";
import PriceRequestForm from "@/components/parts/PriceRequestForm";
import PartCard from "@/components/parts/PartCard";
import PartGallery from "@/components/parts/PartGallery";
import { hasPrice } from "@/lib/parts/arrange";
import { loadCatalog, loadGallery } from "@/lib/parts/catalog";
import {
  descriptionText,
  formatItemName,
  formatOdometer,
  orNotRecorded,
  vehicleLabel,
  yearLabel,
} from "@/lib/parts/format";
import { canonicalPathFor, partKey } from "@/lib/parts/identity";
import {
  STILL_FITTED_NOTICE,
  VEHICLE_PHOTOS_NOTICE,
  onlyVehiclePhotos,
  stillOnDonorVehicle,
} from "@/lib/parts/donor";
import { coverImage, fullImageUrl, thumbnailUrl } from "@/lib/parts/images";
import { formatPrice } from "@/lib/parts/price";
import { partTypeLabel } from "@/lib/parts/part-type-names";
import { findPart } from "@/lib/parts/query";
import { relatedParts } from "@/lib/parts/related";
import { partTemplate } from "@/lib/seo/override-store";
import { partMeta } from "@/lib/seo/overrides";
import { SHIPPING, WARRANTY } from "@/lib/content/part-terms";
import { breadcrumbSchema } from "@/lib/schema/breadcrumbs";
import { absoluteUrl, site } from "@/lib/site";
import type { CatalogPart, PartImage } from "@/lib/parts/types";

type Params = Promise<{ urgId: string; invNumber: string }>;

async function lookup(params: Params): Promise<CatalogPart | null> {
  const { urgId, invNumber } = await params;
  const { parts } = await loadCatalog();
  return findPart(parts, urgId, invNumber);
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const part = await lookup(params);
  if (!part) return { title: `Part not found | ${site.name}` };

  const name = formatItemName(part.itemName);
  const vehicle = vehicleLabel(part);

  const builtInTitle = vehicle
    ? `Used ${name} for ${vehicle} | ${site.name}`
    : `Used ${name} | ${site.name} Berkeley Vale NSW`;

  /*
    Where several identical parts exist, one of them owns the address and the
    rest point here. Sixty-two per cent of the catalogue has a twin, and
    without this they compete with each other in search results instead of
    with other wreckers.
  */
  const { parts: catalogue } = await loadCatalog();
  const canonical = canonicalPathFor(part, catalogue);

  const builtInDescription = [
    `Quality used ${name}`,
    vehicle ? `for ${vehicle}` : null,
    part.stockNo ? `, stock ${part.stockNo}.` : ".",
    "Sold with warranty. Fast Australia-wide delivery from Central Coast Auto Parts, Berkeley Vale NSW.",
  ]
    .filter(Boolean)
    .join(" ")
    .replace(" ,", ",");

  /*
    One pattern for every part page, set by the title agent. It applies only
    where the part has everything the pattern names: a part with no vehicle
    keeps the wording above, which has a form of its own for that case.
  */
  const { title, description } = partMeta(
    await partTemplate(),
    { part: name, vehicle, stockNo: part.stockNo ?? "" },
    { title: builtInTitle, description: builtInDescription },
  );

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      type: "website",
      images: [{ url: thumbnailUrl(part) }],
    },
  };
}

/**
 * Photographs of the part first, then anything else, with the yard's business
 * card last. Some feeds lead with a branded card, and a customer opening a part
 * should see the part.
 */
function orderImages(images: readonly PartImage[]): PartImage[] {
  const isPartPhoto = (image: PartImage) =>
    (image.type ?? "").toLowerCase().includes("part");

  const looksPromotional = (image: PartImage) => {
    const text = `${image.img ?? ""}${image.thumb ?? ""}`.toLowerCase();
    return [
      "centralcoast",
      "central_coast",
      "ccautoparts",
      "hereford",
      "business",
      "card",
      "contact",
      "logo",
    ].some((marker) => text.includes(marker));
  };

  const photos = images.filter(isPartPhoto);
  const rest = images.filter((image) => !isPartPhoto(image));

  return [
    ...photos,
    ...rest.filter((image) => !looksPromotional(image)),
    ...rest.filter(looksPromotional),
  ];
}

export default async function ProductPage({ params }: { params: Params }) {
  const { urgId, invNumber } = await params;
  const { parts } = await loadCatalog();
  const part = findPart(parts, urgId, invNumber);

  // A part that has sold is gone from the catalogue on the next sync, so this
  // is the ordinary case rather than an error. not-found.tsx handles the wording.
  if (!part) notFound();

  const key = partKey(part);
  const gallery = key ? await loadGallery(key) : [];
  // The catalogue keeps one image per part; the full set is stored separately.
  const images = orderImages(
    gallery.length > 0 ? gallery : (part.images ?? []),
  );

  const name = formatItemName(part.itemName);
  const sellable = hasPrice(part);
  const description = descriptionText(part);
  const vehicle = vehicleLabel(part);
  const stillFitted = stillOnDonorVehicle(part);
  const vehiclePhotos = onlyVehiclePhotos(images);

  const related = relatedParts(part, parts);

  return (
    <div className="bg-night font-body min-h-screen text-white">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Used Auto Parts", path: "/products" },
          { name, path: `/product/${urgId}/${invNumber}` },
        ])}
      />
      {/*
        Product markup only for a part with a price and a photograph. Google's
        merchant listings reject an offer with no price and a product with no
        image (13 invalid items in Search Console, Oct 2026), and an invalid item
        is worse than none: it is reported as an error against the whole site.
        A price-on-request part keeps its page, its breadcrumb and its enquiry
        form; it just makes no product claim Google would have to discard.
      */}
      {sellable && images[0] ? (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Product",
            /*
              The same words as the page title, not the bare part type. "Reverse
              Camera" alone matches nothing anyone searches for; Google uses this
              name to decide which searches the listing answers.
            */
            name: vehicle ? `Used ${name} for ${vehicle}` : name,
            brand: { "@type": "Brand", name: part.manufacturer ?? site.name },
            /*
              The inventory number, not the stock number.

              `stockNo` is the donor vehicle: stock CC0342 is one 2014 Hyundai
              IX35 and 147 parts carry it. Publishing that as the SKU told Google
              those 147 pages were all the same product. `urgId` with `invNumber`
              is the supplier's own key for one physical part, and it is what the
              page's own address is built from.
            */
            sku: `${urgId}-${invNumber}`,
            image: images[0] ? [absoluteUrl(fullImageUrl(images[0]))] : [],
            description: description || `Used ${name}`,
            /*
              Second-hand, stated rather than assumed. Google treats a Product
              with no `itemCondition` as new, which for a wrecker is the one thing
              every listing is not, and it is the difference between appearing in
              a search for a used part and being judged against dealer pricing for
              a new one.
            */
            itemCondition: "https://schema.org/UsedCondition",
            offers: {
              "@type": "Offer",
              priceCurrency: "AUD",
              // Only claim a price when there is one. An unpriced part offered at
              // $0 is a rich result promising something the yard will not honour.
              ...(sellable ? { price: Number(part.price).toFixed(2) } : {}),
              availability: "https://schema.org/InStock",
              itemCondition: "https://schema.org/UsedCondition",
              url: absoluteUrl(`/product/${urgId}/${invNumber}`),
              seller: { "@id": `${site.url}/#organization` },
              /*
                The returns window from the terms page, said once here so the
                two can never drift apart. Google shows this in a product result
                and holds the business to it, so it is deliberately the
                conservative reading of what the terms already promise.
              */
              hasMerchantReturnPolicy: {
                "@type": "MerchantReturnPolicy",
                applicableCountry: "AU",
                returnPolicyCategory:
                  "https://schema.org/MerchantReturnFiniteReturnWindow",
                merchantReturnDays: 14,
                returnMethod: "https://schema.org/ReturnByMail",
                returnFees: "https://schema.org/ReturnShippingFees",
              },
            },
          }}
        />
      ) : null}

      {/*
        The site's container, like every other page.

        This was `max-w-6xl px-4`, which is 1152 wide with a 16px gutter, where
        the header and footer are 1280 with a 40px one. Every edge on the page
        was a few pixels off the edge above it, which reads as sloppy without
        being obviously wrong.

        The two columns are also no longer `flex-1` each. A photograph and a
        spec table are not the same kind of thing and do not want the same
        width: the picture is what somebody is here to look at, so it takes the
        room and the details column is sized to its content.
      */}
      <Container className="flex flex-col gap-8 py-10 lg:flex-row lg:gap-12 lg:py-14">
        <div className="min-w-0 flex-1">
          <PartGallery images={images} name={name} />
          {/*
            Said under the photos because that is where the question comes up:
            somebody who opened a page for a mirror and is looking at a whole
            car needs to know that is deliberate.
          */}
          {vehiclePhotos && (
            <Notice icon="camera">{VEHICLE_PHOTOS_NOTICE}</Notice>
          )}
        </div>

        <div className="w-full self-start lg:sticky lg:top-24 lg:w-[24rem] lg:shrink-0">
          {/*
            The vehicle first, then the part.

            Somebody reaches this page searching for a part for their own car,
            so the car is the thing that tells them in one line whether they are
            in the right place. It used to be four rows down a grey table.
          */}
          {vehicle && (
            <p className="text-brand-text mb-3 text-sm font-semibold">
              {vehicle}
            </p>
          )}

          <h1 className="font-display mb-6 text-[clamp(2rem,3.3vw,2.8rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance break-words">
            {name}
          </h1>

          <div className="border-night-line bg-night-raised rounded-tile border p-6">
            {/*
              First in the box, before the price and the button, so nobody
              pays expecting a part to leave today that is still on the car.
            */}
            {stillFitted && (
              <div className="mb-5">
                <Notice icon="car">
                  {STILL_FITTED_NOTICE}
                  {/*
                    Both of the owner's lines together, as he wrote them: a
                    part still on the car only ever has photos of the car.
                  */}
                  {vehiclePhotos && (
                    <>
                      <br />
                      {VEHICLE_PHOTOS_NOTICE}
                    </>
                  )}
                </Notice>
              </div>
            )}

            {sellable ? (
              <>
                <p className="font-display text-[2.4rem] leading-none font-semibold tracking-[-0.03em] text-white tabular-nums">
                  {formatPrice(part.price)}
                </p>
                <p className="text-haze mt-2.5 mb-5 text-[13px]">
                  Delivery calculated at checkout, or collect from Berkeley Vale
                </p>

                <AddToCartButton
                  className="bg-brand hover:bg-brand-hover rounded-control inline-flex h-12 w-full items-center justify-center gap-2 px-6 text-[0.95rem] font-semibold text-white transition-colors active:translate-y-px"
                  line={{
                    urgId: String(part.urgId),
                    invNumber: String(part.invNumber),
                    itemName: name,
                    manufacturer: part.manufacturer ?? undefined,
                    model: part.model ?? undefined,
                    year: part.year == null ? undefined : String(part.year),
                    stockNo: part.stockNo ?? undefined,
                    price: Number(part.price),
                    thumbnail: coverImage(part)
                      ? thumbnailUrl(part)
                      : undefined,
                  }}
                />
              </>
            ) : (
              <>
                <p className="font-display text-[1.9rem] leading-tight font-semibold tracking-[-0.03em] text-white">
                  Price on request
                </p>
                {/*
                  Says we have the part and how to ask. It used to explain that
                  the supplier had not priced it, which is our business, not the
                  customer's, and reads as a yard that does not know its own
                  stock.
                */}
                <p className="text-haze mt-2.5 mb-5 text-[13px] leading-relaxed">
                  We have this one in the yard. Call us or send a request and we
                  will price it for you, quoting stock{" "}
                  {part.stockNo ?? "number"}.
                </p>

                <a
                  href={`tel:${site.contact.phoneE164}`}
                  className="bg-brand hover:bg-brand-hover rounded-control mb-2.5 inline-flex h-12 w-full items-center justify-center gap-2 px-6 text-[0.95rem] font-semibold text-white transition-colors active:translate-y-px"
                >
                  <Phone size={18} weight="bold" aria-hidden="true" />
                  Call {site.contact.phone}
                </a>

                {/*
                  For everyone who will not ring. The enquiry reaches sales
                  already naming this part, so the first reply is the price.
                */}
                <PriceRequestForm
                  urgId={String(part.urgId)}
                  invNumber={String(part.invNumber)}
                  itemName={name}
                />
              </>
            )}

            {/*
              What every buyer of a second-hand part wants to know before they
              press the button, on three lines rather than in three tall boxes
              further down the page.
            */}
            <ul className="border-night-line text-haze mt-6 space-y-3 border-t pt-5 text-[0.9rem]">
              <Assurance icon={ShieldCheck}>3 month parts warranty</Assurance>
              <Assurance icon={Truck}>
                Ships Australia-wide, or pick up free
              </Assurance>
              <Assurance icon={MagnifyingGlass}>
                Inspected before it leaves the yard
              </Assurance>
            </ul>
          </div>

          {/*
            The specification, as a list rather than a boxed table. Hairlines
            between rows do the same job as a border round the whole thing
            without making it look like a form.
          */}
          <dl className="divide-night-line border-night-line bg-night-raised rounded-tile mt-3 divide-y border px-6 py-1.5 text-[0.9rem]">
            <Row label="Make" value={orNotRecorded(part.manufacturer)} />
            <Row label="Model" value={orNotRecorded(part.model)} />
            <Row label="Fits" value={yearLabel(part)} />
            <Row label="Stock number" value={orNotRecorded(part.stockNo)} />
            <Row label="Tag number" value={orNotRecorded(part.tag)} />
            <Row label="Odometer" value={formatOdometer(part.odoReading)} />
            <Row
              label="Item type"
              value={orNotRecorded(
                part.itemTypeCode ? partTypeLabel(part.itemTypeCode) : null,
              )}
            />
          </dl>
        </div>
      </Container>

      {/*
        The one light band on the page, the way the home page alternates
        grounds. It marks the change from buying (photos, price, button) to
        reading (description and terms), and gives the long dark page a break
        before the related parts.
      */}
      <section className="bg-snow text-night py-14 md:py-20">
        <Container>
          {/*
            The description leads, and the warranty and shipping sit beside it.

            These were three boxes of equal weight across the page, which said
            the terms mattered as much as the part. They are identical on all
            32,000 parts; the description is the only thing on this page that is
            about the part in front of you.
          */}
          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-6">
            <div className="border-snow-line rounded-tile border bg-white p-6 sm:p-8">
              <span className="bg-brand/10 text-brand rounded-control mb-5 inline-flex h-10 w-10 items-center justify-center">
                <Info size={20} weight="duotone" aria-hidden="true" />
              </span>
              <h2 className="font-display mb-3 text-[clamp(1.5rem,2vw,1.8rem)] leading-[1.08] font-semibold tracking-[-0.03em]">
                About this part
              </h2>
              <p className="text-graphite max-w-[68ch] text-[0.95rem] leading-relaxed whitespace-pre-wrap">
                {description ||
                  `${name}.${
                    part.longIcYear?.length
                      ? ` Fits ${part.longIcYear.join(", ")}.`
                      : ""
                  }`}
              </p>
              {part.comments && part.comments !== description && (
                <p className="border-snow-line text-graphite mt-5 max-w-[68ch] border-t pt-5 text-[0.9rem] leading-relaxed">
                  <span className="text-night font-semibold">
                    From the yard:{" "}
                  </span>
                  {part.comments}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Terms
                title="Warranty"
                intro={WARRANTY.intro}
                points={WARRANTY.points}
              />
              <Terms
                title="Shipping and handling"
                intro={SHIPPING.intro}
                points={SHIPPING.points}
              />
            </div>
          </div>
        </Container>
      </section>

      {related.length > 0 && (
        <section className="py-14 md:py-20">
          <Container>
            {/*
              The heading on the left and the way out on the right, the way
              the home page sets a section over a row of cards.
            */}
            <div className="mb-9 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <h2 className="font-display text-[clamp(1.7rem,2.5vw,2.2rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-white">
                More from the same vehicle
              </h2>
              <Link
                href={`/products?make=${encodeURIComponent(part.manufacturer ?? "")}`}
                className="group text-brand-text inline-flex items-center gap-1.5 text-sm font-semibold"
              >
                See every {part.manufacturer ?? "matching"} part we hold
                <ArrowRight
                  size={14}
                  weight="bold"
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((other) => (
                <PartCard key={partKey(other) ?? other.stockNo} part={other} />
              ))}
            </div>
          </Container>
        </section>
      )}
    </div>
  );
}

/**
 * The warranty and the shipping terms, closed by default.
 *
 * The same words on every one of 32,000 parts, so they are reference rather
 * than reading. A native `details` element gives the open and shut behaviour,
 * the keyboard support and the disclosure semantics without a line of
 * JavaScript, and search engines read the contents whether it is open or not.
 */
function Terms({
  title,
  intro,
  points,
}: {
  title: string;
  intro: string;
  points: readonly string[];
}) {
  return (
    <details className="home-faq border-snow-line rounded-control border bg-white transition-colors open:border-gray-300 open:pb-5">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 px-5 py-4 text-[0.98rem] font-medium">
        {title}
        <span className="bg-snow flex h-8 w-8 shrink-0 items-center justify-center rounded-full">
          <Plus
            size={16}
            weight="bold"
            aria-hidden="true"
            className="home-faq-mark transition-transform duration-200"
          />
        </span>
      </summary>

      <div className="px-5">
        <p className="text-graphite mb-3 text-[0.9rem] leading-relaxed">
          {intro}
        </p>
        <Points points={points} />
      </div>
    </details>
  );
}

/** One line of the specification. Label left, value right, on its own row. */
function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-3">
      <dt className="text-haze shrink-0">{label}</dt>
      <dd className="text-right font-medium break-words text-white">{value}</dd>
    </div>
  );
}

/** A short, quiet note about this particular listing. */
function Notice({
  icon,
  children,
}: {
  icon: "car" | "camera";
  children: React.ReactNode;
}) {
  return (
    <p className="border-night-line rounded-control mt-3 flex items-start gap-3 border bg-white/[0.04] px-4 py-3 text-[0.9rem] leading-relaxed text-gray-300">
      {icon === "car" ? (
        <Car
          size={18}
          weight="duotone"
          aria-hidden="true"
          className="text-brand-text mt-0.5 shrink-0"
        />
      ) : (
        <Camera
          size={18}
          weight="duotone"
          aria-hidden="true"
          className="text-brand-text mt-0.5 shrink-0"
        />
      )}
      <span>{children}</span>
    </p>
  );
}

/** One reassurance in the buy panel: what it is about, then the words. */
function Assurance({
  icon: Glyph,
  children,
}: {
  icon: Icon;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-start gap-3">
      <Glyph
        size={18}
        weight="duotone"
        aria-hidden="true"
        className="text-brand-text mt-px shrink-0"
      />
      {children}
    </li>
  );
}

function Points({ points }: { points: readonly string[] }) {
  return (
    <ul className="text-graphite space-y-2 text-[0.9rem] leading-relaxed">
      {points.map((point) => (
        <li key={point} className="flex gap-2.5">
          <Check
            size={15}
            weight="bold"
            aria-hidden="true"
            className="text-brand mt-1 shrink-0"
          />
          <span>{point}</span>
        </li>
      ))}
    </ul>
  );
}
