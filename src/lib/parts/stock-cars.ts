import type { CatalogPart } from "./types";

/**
 * Cars on the yard, read from the parts feed.
 *
 * Pinnacle has no list of cars, only parts, but every part carries the stock
 * number of the car it came off (CC0300 and so on) with that car's year, make
 * and model. Grouping the feed by stock number gives the yard's cars and how
 * many of their parts are still for sale, refreshed with the nightly sync and
 * nothing to maintain by hand. A car whose last part sells simply drops out.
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
};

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
    .map((word) => OWN_SPELLING[word] ?? word.charAt(0).toUpperCase() + word.slice(1))
    .join("");
}

/**
 * The cars with these stock numbers, in the order given, with their live part
 * counts. Numbers not in the feed (every part sold, or a typo) are left out.
 */
export function stockCarsFrom(
  parts: readonly CatalogPart[],
  stockNumbers: readonly string[],
): StockCar[] {
  const wanted = new Set(stockNumbers.map((number) => number.toUpperCase()));
  const found = new Map<string, StockCar>();

  for (const part of parts) {
    const stockNo = part.stockNo?.toUpperCase();
    if (!stockNo || !wanted.has(stockNo)) continue;

    const car = found.get(stockNo);
    if (car) {
      car.partCount += 1;
      continue;
    }
    found.set(stockNo, {
      stockNo,
      year: part.year ? String(part.year) : "",
      make: titleCase(part.manufacturer ?? ""),
      model: titleCase(part.model ?? ""),
      partCount: 1,
    });
  }

  return stockNumbers
    .map((number) => found.get(number.toUpperCase()))
    .filter((car): car is StockCar => Boolean(car));
}
