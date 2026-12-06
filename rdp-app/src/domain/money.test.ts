import { describe, expect, it } from "vitest";
import { MissingFxRateError, convert, formatMoney, isCurrency, roundUpTo99, toMinor } from "./money";

const normalizeSpaces = (s: string) => s.replace(/\s/g, " ");

describe("roundUpTo99", () => {
  it.each([
    [2310, 2399],
    [2398.2, 2399],
    [2399, 2399],
    [2400, 2499],
    [100, 199],
    [99, 99],
    [0, 99],
  ])("%d → %d", (input, expected) => {
    expect(roundUpTo99(input)).toBe(expected);
  });
});

describe("formatMoney", () => {
  it("always shows two decimals (the prototype displayed « 19,9 € »)", () => {
    expect(normalizeSpaces(formatMoney(1990, "EUR"))).toBe("19,90 €");
    expect(normalizeSpaces(formatMoney(2499, "EUR"))).toBe("24,99 €");
  });

  it("formats USD for an English locale", () => {
    expect(formatMoney(1990, "USD", "en-US")).toBe("$19.90");
  });
});

describe("convert", () => {
  const rates = { "USD:EUR": 0.9 };

  it("returns the amount unchanged for the same currency", () => {
    expect(convert(12.5, "EUR", "EUR", rates)).toBe(12.5);
  });

  it("uses the direct rate", () => {
    expect(convert(10, "USD", "EUR", rates)).toBeCloseTo(9, 10);
  });

  it("uses the inverse rate when only the opposite pair exists", () => {
    expect(convert(9, "EUR", "USD", rates)).toBeCloseTo(10, 10);
  });

  it("throws when no rate is known", () => {
    expect(() => convert(1, "EUR", "GBP", rates)).toThrow(MissingFxRateError);
  });
});

describe("helpers", () => {
  it("toMinor rounds half up", () => {
    expect(toMinor(12.345)).toBe(1235);
    expect(toMinor(19.9)).toBe(1990);
  });

  it("isCurrency accepts only supported currencies", () => {
    expect(isCurrency("EUR")).toBe(true);
    expect(isCurrency("USD")).toBe(true);
    expect(isCurrency("XOF")).toBe(false);
    expect(isCurrency(42)).toBe(false);
  });
});
