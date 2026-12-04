import { describe, expect, it } from "vitest";
import { stockCarsFrom } from "./stock-cars";
import type { CatalogPart } from "./types";

const part = (stockNo: string | null, manufacturer = "KIA", model = "SORENTO", year: string | number = "2025"): CatalogPart => ({
  urgId: "nw42",
  invNumber: Math.random().toString(),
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
  images: null,
});

describe("stockCarsFrom", () => {
  it("groups parts by the car they came off and counts them", () => {
    const parts = [part("CC0487"), part("CC0487"), part("CC0300", "HYUNDAI", "STARIA", 2024)];
    expect(stockCarsFrom(parts, ["CC0300", "CC0487"])).toEqual([
      { stockNo: "CC0300", year: "2024", make: "Hyundai", model: "Staria", partCount: 1 },
      { stockNo: "CC0487", year: "2025", make: "Kia", model: "Sorento", partCount: 2 },
    ]);
  });

  it("keeps the order asked for, not the feed's", () => {
    const parts = [part("CC0001"), part("CC0002")];
    expect(stockCarsFrom(parts, ["CC0002", "CC0001"]).map((car) => car.stockNo)).toEqual([
      "CC0002",
      "CC0001",
    ]);
  });

  it("leaves out a car with nothing left for sale", () => {
    expect(stockCarsFrom([part("CC0001")], ["CC0001", "CC0999"])).toHaveLength(1);
  });

  it("matches stock numbers whatever their case, and ignores parts with none", () => {
    expect(stockCarsFrom([part("cc0415"), part(null)], ["CC0415"])[0].partCount).toBe(1);
  });

  it("title-cases the feed's capitals, slashes included", () => {
    const [car] = stockCarsFrom([part("CC0437", "KIA", "CARNIVAL/GRAND CARNIVAL")], ["CC0437"]);
    expect(car.model).toBe("Carnival/Grand Carnival");
  });

  it("keeps model names that have their own spelling", () => {
    const parts = [part("CC0486", "HYUNDAI", "ILOAD/IMAX"), part("CC0497", "TOYOTA", "HIACE")];
    expect(stockCarsFrom(parts, ["CC0486", "CC0497"]).map((car) => car.model)).toEqual([
      "iLoad/iMax",
      "HiAce",
    ]);
  });
});
