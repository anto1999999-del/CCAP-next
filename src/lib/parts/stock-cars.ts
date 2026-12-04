import type { CatalogPart, PartImage } from "./types";

/**
 * Cars on the yard, read from the parts feed.
 *
 * Pinnacle has no list of cars, only parts, but every part carries the stock
 * number of the car it came off (CC0300 and so on), that car's year, make and
 * model, and the car's own photos marked "Vehicle". Grouping the feed by stock
 * number gives the yard's cars, their photo and how many of their parts are
 * still for sale, refreshed with the nightly sync and nothing to maintain by
 * hand. A car whose last part sells simply drops out.
 *
 * Pure, so the rule can be checked without the feed.
 */

export type StockCar = {
  stockNo: string;
  year: string;
  make: string;
  model: string;
  /** Parts from this car still listed. */
  partCount: number;
  /** The car's main photo in Pinnacle: the first one marked "Vehicle". */
  photo: PartImage | null;
};

/** The yard's own stock numbers: "CC" and digits. Anything else is a stray. */
const STOCK_NUMBER = /^CC\d+$/;

/*
  The feed writes names in capitals. Title case reads better on a card, but a
  few model names have their own spelling that title case gets wrong.
*/
const OWN_SPELLING: Record<string, string> = {
  iload: "iLoad",
  imax: "iMax",
  i30: "i30",
  i20: "i20",
  ix35: "ix35",
  hiace: "HiAce",
  hilux: "HiLux",
  rav4: "RAV4",
  "cx-5": "CX-5",
  "cx-3": "CX-3",
  "cx-9": "CX-9",
  "bt-50": "BT-50",
  wrx: "WRX",
  brz: "BRZ",
};

function titleCase(text: string): string {
  return text
    .toLowerCase()
    .split(/([\s/])/)
    .map(
      (word) =>
        OWN_SPELLING[word] ?? word.charAt(0).toUpperCase() + word.slice(1),
    )
    .join("");
}

function vehiclePhoto(part: CatalogPart): PartImage | null {
  return (
    part.images?.find(
      (image) => image.type === "Vehicle" && (image.img || image.thumb),
    ) ?? null
  );
}

/** Every car in the feed, keyed by stock number. */
function carsIn(parts: readonly CatalogPart[]): Map<string, StockCar> {
  const cars = new Map<string, StockCar>();

  for (const part of parts) {
    const stockNo = part.stockNo?.trim().toUpperCase();
    if (!stockNo || !STOCK_NUMBER.test(stockNo)) continue;

    const car = cars.get(stockNo);
    if (car) {
      car.partCount += 1;
      car.photo ??= vehiclePhoto(part);
      continue;
    }
    cars.set(stockNo, {
      stockNo,
      year: part.year ? String(part.year) : "",
      make: titleCase(part.manufacturer ?? ""),
      model: titleCase(part.model ?? ""),
      partCount: 1,
      photo: vehiclePhoto(part),
    });
  }

  return cars;
}

/**
 * The cars most recently brought in, newest first.
 *
 * Stock numbers are issued in order, so the highest are the newest arrivals.
 * Only cars with a photo of the car itself are shown: a card without one says
 * nothing a visitor can recognise.
 */
export function newestStockCars(
  parts: readonly CatalogPart[],
  count: number,
): StockCar[] {
  return [...carsIn(parts).values()]
    .filter((car) => car.photo)
    .sort((a, b) => Number(b.stockNo.slice(2)) - Number(a.stockNo.slice(2)))
    .slice(0, count);
}
