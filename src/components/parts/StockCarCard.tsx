import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import PartThumbnail from "@/components/parts/PartThumbnail";
import {
  PART_IMAGE_PLACEHOLDER,
  fullImageUrl,
  thumbUrl,
} from "@/lib/parts/images";
import type { StockCar } from "@/lib/parts/stock-cars";

/**
 * One car on the yard: its main photo in Pinnacle, what it is, and how many of
 * its parts are listed. Opens the catalogue searched for its stock number,
 * which lists exactly that car's parts.
 *
 * Shared by the home page's "On the yard now" and the full list, so a car
 * looks the same in both.
 */
export default function StockCarCard({ car }: { car: StockCar }) {
  const name = [car.year, car.make, car.model].filter(Boolean).join(" ");

  return (
    <Link
      href={`/products?q=${encodeURIComponent(car.stockNo)}`}
      className="group border-night-line bg-night-raised rounded-tile flex h-full flex-col overflow-hidden border transition-[transform,border-color] duration-300 hover:-translate-y-1 hover:border-white/20"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <PartThumbnail
          src={
            car.photo
              ? `${fullImageUrl(car.photo)}?w=600`
              : PART_IMAGE_PLACEHOLDER
          }
          fallbackSrc={car.photo ? thumbUrl(car.photo) : undefined}
          alt={`${name}, stock number ${car.stockNo}, at the yard`}
          className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute top-3 left-3 rounded-full bg-black/75 px-2.5 py-1 text-xs font-medium">
          Stock {car.stockNo}
        </span>
      </div>
      <div className="flex flex-1 items-end justify-between gap-4 p-5">
        <div>
          <p className="text-brand-text mb-1 text-sm font-semibold">
            {[car.year, car.make].filter(Boolean).join(" ")}
          </p>
          <p className="font-display text-lg leading-snug font-semibold tracking-tight">
            {car.model}
          </p>
          <p className="text-haze mt-1 text-sm">
            {car.partCount.toLocaleString()}{" "}
            {car.partCount === 1 ? "part" : "parts"} listed
          </p>
        </div>
        <ArrowRight
          size={18}
          weight="bold"
          aria-hidden="true"
          className="text-haze mb-1 shrink-0 transition-[transform,color] group-hover:translate-x-1 group-hover:text-white"
        />
      </div>
    </Link>
  );
}
