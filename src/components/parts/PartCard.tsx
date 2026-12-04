import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import AddToCartButton from "./AddToCartButton";
import PartThumbnail from "./PartThumbnail";
import { hasPrice } from "@/lib/parts/arrange";
import { partPath } from "@/lib/parts/identity";
import { gridImageUrl, thumbnailUrl } from "@/lib/parts/images";
import { formatPrice } from "@/lib/parts/price";
import { partTypeLabel } from "@/lib/parts/part-type-names";
import type { CatalogPart } from "@/lib/parts/types";

/**
 * One part in the grid.
 *
 * A part with no price is not hidden. The yard holds plenty of stock the
 * supplier has not priced -- a quarter of the catalogue -- and a customer who
 * can see it exists will ask about it, which is what "price on request" is
 * for. The part page carries a form that reaches sales already naming the
 * part, so asking costs a click rather than a phone call.
 *
 * The price is white, not red. Twenty red prices above twenty red buttons left
 * nothing on the page for red to point at; the button is the one thing on the
 * card that asks for an action, so it is the one thing in red.
 */
export default function PartCard({ part }: { part: CatalogPart }) {
  const href = partPath(part);
  const sellable = hasPrice(part);
  const name = part.itemName ?? "Used part";

  return (
    <article className="group border-night-line bg-night-raised rounded-tile flex h-full flex-col overflow-hidden border transition-[border-color,translate,box-shadow] duration-300 hover:-translate-y-1 hover:border-white/20 hover:shadow-2xl hover:shadow-black/40">
      <Link
        href={href}
        className="bg-tile-well block overflow-hidden"
        tabIndex={-1}
        aria-hidden="true"
      >
        <PartThumbnail
          src={gridImageUrl(part)}
          fallbackSrc={thumbnailUrl(part)}
          alt={name}
          className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex flex-1 flex-col px-5 pt-5">
        <h3 className="font-display mb-3 line-clamp-2 sm:min-h-[3rem] text-lg leading-snug font-semibold tracking-tight text-white">
          <Link href={href} className="hover:text-brand-text transition-colors">
            {name}
          </Link>
        </h3>

        <dl className="text-haze mb-4 space-y-1 text-[0.85rem]">
          <Detail label="Manufacturer" value={part.manufacturer} />
          <Detail
            label="Item Type"
            value={part.itemTypeCode ? partTypeLabel(part.itemTypeCode) : null}
          />
          <Detail label="Model" value={part.model} />
          <Detail
            label="Year"
            value={part.year == null ? null : String(part.year)}
          />
        </dl>

        {sellable ? (
          <p className="font-display mt-auto text-xl font-semibold tracking-tight text-white tabular-nums">
            {formatPrice(part.price)}
          </p>
        ) : (
          <p className="font-display mt-auto text-lg font-semibold tracking-tight text-white">
            Price on request
          </p>
        )}
      </div>

      <div className="p-5 pt-4">
        {sellable ? (
          <AddToCartButton
            className="bg-brand hover:bg-brand-hover rounded-control inline-flex h-11 w-full items-center justify-center gap-2 px-5 text-sm font-semibold text-white transition-colors active:translate-y-px"
            line={{
              urgId: String(part.urgId),
              invNumber: String(part.invNumber),
              itemName: name,
              manufacturer: part.manufacturer ?? undefined,
              model: part.model ?? undefined,
              year: part.year == null ? undefined : String(part.year),
              stockNo: part.stockNo ?? undefined,
              price: Number(part.price),
              thumbnail: thumbnailUrl(part),
            }}
          />
        ) : (
          <Link
            href={href}
            className="group/ask rounded-control inline-flex h-11 w-full items-center justify-center gap-2 bg-white/[0.07] px-5 text-sm font-semibold text-white transition-colors hover:bg-white/[0.13]"
          >
            Ask for a price
            <ArrowRight
              size={16}
              weight="bold"
              aria-hidden="true"
              className="transition-transform group-hover/ask:translate-x-0.5"
            />
          </Link>
        )}
      </div>
    </article>
  );
}

function Detail({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="truncate">
      <dt className="inline text-gray-500">{label}:</dt>{" "}
      <dd className="inline text-gray-300">{value || "N/A"}</dd>
    </div>
  );
}
