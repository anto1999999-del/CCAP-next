import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import Container from "@/components/layout/Container";
import StockCarCard from "@/components/parts/StockCarCard";
import { loadCatalog } from "@/lib/parts/catalog";
import { yardCars, newestStockCars } from "@/lib/parts/stock-cars";

/**
 * "On the yard now": the newest cars the yard is dismantling, straight from
 * Pinnacle, with the way through to every car on /on-the-yard.
 *
 * The owner asked for the stock cars to come from the system rather than be
 * typed into the site. Everything on a card is read from the nightly parts
 * feed by stock number (see stock-cars.ts).
 */
export default async function YardCars() {
  const { parts, available } = await loadCatalog();
  if (!available) return null;

  const cars = newestStockCars(parts, 8);
  if (cars.length === 0) return null;
  const total = yardCars(parts).length;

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
          {cars.map((car) => (
            <li key={car.stockNo}>
              <StockCarCard car={car} />
            </li>
          ))}
        </ul>

        <div className="mt-8 flex justify-center">
          <Link href="/on-the-yard" className="group btn-primary">
            View all {total.toLocaleString()} cars on the yard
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
  );
}
