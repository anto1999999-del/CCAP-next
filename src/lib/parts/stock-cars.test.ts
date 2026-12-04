import { describe, expect, it } from "vitest";
import { newestStockCars } from "./stock-cars";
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

describe("newestStockCars", () => {
  it("groups parts by the car they came off and counts them", () => {
    const parts = [
      part("CC0487"),
      part("CC0487"),
      part("CC0300", [VEHICLE], "HYUNDAI", "STARIA", 2024),
    ];
    expect(newestStockCars(parts, 10)).toEqual([
      {
        stockNo: "CC0487",
        year: "2025",
        make: "Kia",
        model: "Sorento",
        partCount: 2,
        photo: VEHICLE,
      },
      {
        stockNo: "CC0300",
        year: "2024",
        make: "Hyundai",
        model: "Staria",
        partCount: 1,
        photo: VEHICLE,
      },
    ]);
  });

  it("puts the newest stock numbers first and stops at the count", () => {
    const parts = [part("CC0100"), part("CC0510"), part("CC0300")];
    expect(newestStockCars(parts, 2).map((car) => car.stockNo)).toEqual([
      "CC0510",
      "CC0300",
    ]);
  });

  it("uses the car's own photo, found on any of its parts", () => {
    const parts = [
      part("CC0001", [PART_PHOTO]),
      part("CC0001", [PART_PHOTO, VEHICLE]),
    ];
    expect(newestStockCars(parts, 1)[0].photo).toEqual(VEHICLE);
  });

  it("leaves out cars with no photo of the car, and stray stock numbers", () => {
    const parts = [
      part("CC0002", [PART_PHOTO]),
      part("GUARD"),
      part(null),
      part("CC0001"),
    ];
    expect(newestStockCars(parts, 10).map((car) => car.stockNo)).toEqual([
      "CC0001",
    ]);
  });

  it("keeps model names that have their own spelling", () => {
    const parts = [
      part("CC0486", [VEHICLE], "HYUNDAI", "ILOAD/IMAX"),
      part("CC0497", [VEHICLE], "TOYOTA", "HIACE"),
    ];
    expect(newestStockCars(parts, 2).map((car) => car.model)).toEqual([
      "HiAce",
      "iLoad/iMax",
    ]);
  });
});
