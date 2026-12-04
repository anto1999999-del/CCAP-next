import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import Container from "@/components/layout/Container";
import { loadCatalog } from "@/lib/parts/catalog";
import PartThumbnail from "@/components/parts/PartThumbnail";
import { fullImageUrl, thumbUrl } from "@/lib/parts/images";
import { newestStockCars } from "@/lib/parts/stock-cars";

/**
 * "On the yard now": cars the yard is dismantling, straight from Pinnacle.
 *
 * The owner asked for the stock cars to come from the system rather than be
 * typed into the site. The newest cars, their main photo in Pinnacle, year,
 * make, model and how many parts are still for sale are all read from the
 * nightly parts feed by stock number. Each card opens the catalogue searched
 * for that stock number, which lists exactly that car's parts.
 *
 * Not animated in: like every list of stock on the site, it should be there
 * the moment the page is.
 */
export default async function YardCars() {
  const { parts, available } = await loadCatalog();
  if (!available) return null;

  const cars = newestStockCars(parts, 8);
  if (cars.length === 0) return null;

  return (
    <section className="bg-night font-body py-14 text-white md:py-20">
      <Container>
        <div className="mb-9 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-brand-text mb-3 text-sm font-semibold">
              Fresh in the yard
            </p>
            <h2 className="heading-section">On the yard now</h2>
          </div>
          <p className="text-haze max-w-[46ch] text-[0.95rem] leading-relaxed">
            Cars we are dismantling at Berkeley Vale. Open one to see every part
            we have listed from it.
          </p>
        </div>

        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cars.map((car) => {
            return (
              <li key={car.stockNo}>
                <Link
                  href={`/products?q=${encodeURIComponent(car.stockNo)}`}
                  className="group border-night-line bg-night-raised rounded-tile flex h-full flex-col overflow-hidden border transition-[transform,border-color] duration-300 hover:-translate-y-1 hover:border-white/20"
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    {car.photo && (
                      <PartThumbnail
                        src={`${fullImageUrl(car.photo)}?w=600`}
                        fallbackSrc={thumbUrl(car.photo)}
                        alt={`${car.year} ${car.make} ${car.model}, stock number ${car.stockNo}, at the yard`}
                        className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    )}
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
                        {car.partCount.toLocaleString()} parts listed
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
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
