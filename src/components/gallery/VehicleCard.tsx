import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import type { GalleryVehicle } from "@/lib/blog/gallery";

/**
 * One vehicle in a grid.
 *
 * Shared by the gallery index and the "more from the gallery" strip on a vehicle
 * page, so the two cannot drift apart the way the heroes did.
 */
export default function VehicleCard({
  vehicle,
  tone = "dark",
}: {
  vehicle: GalleryVehicle;
  /** The gallery index sits on the light band; the vehicle page strip on dark. */
  tone?: "dark" | "light";
}) {
  const light = tone === "light";
  return (
    <Link
      href={`/gallery/${vehicle.slug}`}
      className={`group rounded-tile flex h-full flex-col overflow-hidden border transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 ${
        light
          ? "border-snow-line bg-white hover:shadow-[0_18px_40px_-20px_rgb(0_0_0/0.35)]"
          : "border-night-line bg-night-raised hover:border-white/20"
      }`}
    >
      {vehicle.image ? (
        <div className="bg-tile-well relative aspect-[4/3] overflow-hidden">
          <Image
            src={vehicle.image.url}
            alt={vehicle.image.alt || vehicle.title}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      ) : (
        <div className="bg-tile-well text-haze flex aspect-[4/3] items-center justify-center text-sm">
          No photo
        </div>
      )}

      <div className="flex flex-1 items-end justify-between gap-4 p-5">
        <div>
          {(vehicle.year || vehicle.make) && (
            <p
              className={`mb-1 text-sm font-semibold ${light ? "text-brand" : "text-brand-text"}`}
            >
              {[vehicle.year, vehicle.make].filter(Boolean).join(" ")}
            </p>
          )}
          <p
            className={`font-display text-lg font-semibold tracking-tight ${light ? "text-black" : "text-white"}`}
          >
            {vehicle.model || vehicle.title}
          </p>
        </div>
        <ArrowRight
          size={18}
          weight="bold"
          aria-hidden="true"
          className={`mb-1 shrink-0 transition-[transform,color] group-hover:translate-x-1 ${
            light
              ? "text-graphite group-hover:text-black"
              : "text-haze group-hover:text-white"
          }`}
        />
      </div>
    </Link>
  );
}
