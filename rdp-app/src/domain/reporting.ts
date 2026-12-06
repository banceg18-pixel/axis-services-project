// Pure helpers of the back-office reporting (docs/RDPFLEX_SPEC.md §9):
// calendar boundaries in the business time zone, currency totals and CSV
// export. Unit-tested.

import { convert, type FxRates } from "./money";

export const BUSINESS_TIME_ZONE = "Europe/Paris";

/** Offset of a time zone from UTC at a given instant, in minutes (e.g. +120 in Paris in summer). */
export function zoneOffsetMinutes(at: Date, timeZone = BUSINESS_TIME_ZONE): number {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" })
      .formatToParts(at)
      .map((p) => [p.type, p.value]),
  );
  const asUtc = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day), Number(parts.hour), Number(parts.minute), Number(parts.second));
  return Math.round((asUtc - Math.floor(at.getTime() / 1000) * 1000) / 60_000);
}

function localMidnight(year: number, month: number, day: number, timeZone: string): Date {
  // Midnight local = midnight UTC minus the offset; the offset is read at that instant (DST-safe).
  const guess = new Date(Date.UTC(year, month, day));
  return new Date(guess.getTime() - zoneOffsetMinutes(guess, timeZone) * 60_000);
}

function localDate(at: Date, timeZone: string) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(at).map((p) => [p.type, p.value]),
  );
  return { year: Number(parts.year), month: Number(parts.month) - 1, day: Number(parts.day) };
}

export function startOfDay(at: Date, timeZone = BUSINESS_TIME_ZONE): Date {
  const { year, month, day } = localDate(at, timeZone);
  return localMidnight(year, month, day, timeZone);
}

export function startOfMonth(at: Date, timeZone = BUSINESS_TIME_ZONE): Date {
  const { year, month } = localDate(at, timeZone);
  return localMidnight(year, month, 1, timeZone);
}

/** Sum of amounts in several currencies, in one currency (minor units, rounded). */
export function totalIn(target: string, amounts: Array<{ amount: number; currency: string }>, fx: FxRates): number {
  return Math.round(amounts.reduce((sum, a) => sum + convert(a.amount, a.currency, target, fx), 0));
}

/** CSV for spreadsheets in French: ";" separator, quoted when needed, BOM so Excel reads UTF-8. */
export function toCsv(header: string[], rows: Array<Array<string | number | null | undefined>>): string {
  const cell = (value: string | number | null | undefined) => {
    if (value === null || value === undefined) return "";
    const text = String(value);
    // Formula injection: a cell starting with = + - @ is prefixed so spreadsheets do not run it.
    const safe = /^[=+\-@\t\r]/.test(text) && typeof value !== "number" ? `'${text}` : text;
    return /[;"\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  return `﻿${[header, ...rows].map((r) => r.map(cell).join(";")).join("\r\n")}\r\n`;
}

/** Minor units as a decimal with a comma (French spreadsheets). */
export function csvAmount(minor: number): string {
  return (minor / 100).toFixed(2).replace(".", ",");
}
