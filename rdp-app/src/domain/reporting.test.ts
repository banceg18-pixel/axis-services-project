import { describe, expect, it } from "vitest";
import { csvAmount, startOfDay, startOfMonth, toCsv, totalIn, zoneOffsetMinutes } from "./reporting";

describe("business calendar (Europe/Paris)", () => {
  it("knows the summer and winter offsets", () => {
    expect(zoneOffsetMinutes(new Date("2026-07-01T12:00:00Z"))).toBe(120);
    expect(zoneOffsetMinutes(new Date("2026-12-01T12:00:00Z"))).toBe(60);
  });

  it("starts the day at local midnight", () => {
    expect(startOfDay(new Date("2026-10-06T09:41:00Z")).toISOString()).toBe("2026-10-05T22:00:00.000Z");
    // 23:30 UTC on Oct 6 is already Oct 7 in Paris.
    expect(startOfDay(new Date("2026-10-06T23:30:00Z")).toISOString()).toBe("2026-10-06T22:00:00.000Z");
  });

  it("starts the month at local midnight, across a DST change", () => {
    expect(startOfMonth(new Date("2026-10-31T23:30:00Z")).toISOString()).toBe("2026-10-31T23:00:00.000Z");
    expect(startOfMonth(new Date("2026-10-15T10:00:00Z")).toISOString()).toBe("2026-09-30T22:00:00.000Z");
  });
});

describe("totals", () => {
  it("adds EUR and USD amounts in euros", () => {
    expect(totalIn("EUR", [{ amount: 1000, currency: "EUR" }, { amount: 1090, currency: "USD" }], { "EUR:USD": 1.09 })).toBe(2000);
  });
});

describe("toCsv", () => {
  it("uses semicolons, quotes when needed and starts with a BOM", () => {
    const csv = toCsv(["Référence", "Client"], [["RDP-AB12CD", 'Dupont; "Jean"'], ["RDP-XY", null]]);
    expect(csv.startsWith("﻿Référence;Client\r\n")).toBe(true);
    expect(csv).toContain('RDP-AB12CD;"Dupont; ""Jean"""\r\n');
    expect(csv).toContain("RDP-XY;\r\n");
  });

  it("neutralizes spreadsheet formulas", () => {
    expect(toCsv(["a"], [["=HYPERLINK(1)"]])).toContain("'=HYPERLINK(1)");
    expect(toCsv(["a"], [[-5]])).toContain("\r\n-5\r\n");
  });

  it("writes amounts with a decimal comma", () => {
    expect(csvAmount(11799)).toBe("117,99");
  });
});
