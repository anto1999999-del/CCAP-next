import { describe, expect, it } from "vitest";
import {
  MIN_PARTS_ON_YARD,
  makeSlug,
  newestStockCars,
  yardCars,
} from "./stock-cars";
import type { CatalogPart, PartImage } from "./types";

const VEHICLE: PartImage = {
  type: "Vehicle",
  img: "/v1/image/m/car.jpeg",
  thumb: null,
};
const PART_PHOTO: PartImage = {
  type: "Part",
  img: "/v1/image/m/door.jpeg",
  thumb: null,
};

let next = 0;
const part = (
  stockNo: string | null,
  images: PartImage[] | null = [VEHICLE],
  manufacturer = "KIA",
  model = "SORENTO",
  year: string | number = "2025",
): CatalogPart => ({
  urgId: "nw42",
  invNumber: String((next += 1)),
  stockNo,
  itemName: "Door",
  manufacturer,
  model,
  year,
  longIcYear: null,
  itemTypeCode: null,
  icDesc: null,
  price: 100,
  tag: null,
  odoReading: null,
  comments: null,
  images,
});

/** A car with enough parts listed to count as on the yard. */
const car = (
  stockNo: string,
  images: PartImage[] | null = [VEHICLE],
  ...rest: [string?, string?, (string | number)?]
) =>
  Array.from({ length: MIN_PARTS_ON_YARD }, () =>
    part(stockNo, images, ...(rest.filter((x) => x !== undefined) as [])),
  );

describe("yardCars", () => {
  it("groups parts by the car they came off and counts them", () => {
    const parts = [
      ...car("CC0487"),
      part("CC0487"),
      ...car("CC0300", [VEHICLE], "HYUNDAI", "STARIA", 2024),
    ];
    expect(yardCars(parts)).toEqual([
      {
        stockNo: "CC0487",
        year: "2025",
        make: "Kia",
        model: "Sorento",
        partCount: MIN_PARTS_ON_YARD + 1,
        photo: VEHICLE,
      },
      {
        stockNo: "CC0300",
        year: "2024",
        make: "Hyundai",
        model: "Staria",
        partCount: MIN_PARTS_ON_YARD,
        photo: VEHICLE,
      },
    ]);
  });

  it("leaves out a car that is nearly stripped", () => {
    const parts = [...car("CC0001"), part("CC0002"), part("CC0002")];
    expect(yardCars(parts).map((c) => c.stockNo)).toEqual(["CC0001"]);
  });

  it("uses the car's own photo, found on any of its parts", () => {
    const parts = [
      part("CC0001", [PART_PHOTO]),
      ...car("CC0001", [PART_PHOTO, VEHICLE]),
    ];
    expect(yardCars(parts)[0].photo).toEqual(VEHICLE);
  });

  it("leaves out cars with no photo of the car, and stray stock numbers", () => {
    const parts = [
      ...car("CC0002", [PART_PHOTO]),
      ...car("GUARD"),
      ...car("CC0001"),
    ];
    expect(yardCars(parts).map((c) => c.stockNo)).toEqual(["CC0001"]);
  });
});

describe("newestStockCars", () => {
  it("puts the newest stock numbers first and stops at the count", () => {
    const parts = [...car("CC0100"), ...car("CC0510"), ...car("CC0300")];
    expect(newestStockCars(parts, 2).map((c) => c.stockNo)).toEqual([
      "CC0510",
      "CC0300",
    ]);
  });
});

describe("names", () => {
  it("keeps model names and initials that have their own spelling", () => {
    const parts = [
      ...car("CC0486", [VEHICLE], "HYUNDAI", "ILOAD/IMAX"),
      ...car("CC0497", [VEHICLE], "TOYOTA", "HIACE"),
      ...car("CC0400", [VEHICLE], "MG", "HS"),
      ...car("CC0401", [VEHICLE], "MAZDA", "CX9"),
    ];
    const names = yardCars(parts).map((c) => `${c.make} ${c.model}`);
    expect(names).toEqual([
      "Toyota HiAce",
      "Hyundai iLoad/iMax",
      "Mazda CX-9",
      "MG HS",
    ]);
  });

  it("turns a make into its filter form", () => {
    expect(makeSlug("Mercedes-Benz")).toBe("mercedes-benz");
    expect(makeSlug("Land Rover")).toBe("land-rover");
  });
});
