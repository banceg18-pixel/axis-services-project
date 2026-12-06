// Money helpers shared by the server, the admin and the public site.
// Customer prices are integers in minor units (cents).

export const CURRENCIES = ["EUR", "USD"] as const;
export type Currency = (typeof CURRENCIES)[number];

/** Cookie remembering the currency chosen on the site (read by the order funnel). */
export const CURRENCY_COOKIE = "rdpflex_currency";

export function isCurrency(value: unknown): value is Currency {
  return typeof value === "string" && (CURRENCIES as readonly string[]).includes(value);
}

/** 2310 → 2399, 2399 → 2399, 2400 → 2499: always rounds up to the next ",99". */
export function roundUpTo99(minor: number): number {
  return Math.ceil((Math.ceil(minor) + 1) / 100) * 100 - 1;
}

/** Major units (12.345) → minor units, rounded half up (1235). */
export function toMinor(major: number): number {
  return Math.round(major * 100 + Number.EPSILON);
}

const formatters = new Map<string, Intl.NumberFormat>();

/** 1990 → « 19,90 € » (fr-FR) or « $19.90 » (en-US). Always two decimals. */
export function formatMoney(minor: number, currency: Currency, locale = "fr-FR"): string {
  const key = `${locale}:${currency}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    formatters.set(key, formatter);
  }
  return formatter.format(minor / 100);
}

/** 36.3 → « 36,3 % » (fr-FR). */
export function formatPercent(value: number, locale = "fr-FR"): string {
  return `${value.toLocaleString(locale, { maximumFractionDigits: 1 })} %`;
}

/** Exchange rates: rates[`${base}:${quote}`] = units of quote for 1 unit of base. */
export type FxRates = Record<string, number>;

export class MissingFxRateError extends Error {
  constructor(from: string, to: string) {
    super(`No exchange rate from ${from} to ${to}`);
    this.name = "MissingFxRateError";
  }
}

/** Converts major units between currencies, using the direct rate or the inverse one. */
export function convert(amount: number, from: string, to: string, rates: FxRates): number {
  if (from === to) return amount;
  const direct = rates[`${from}:${to}`];
  if (direct && direct > 0) return amount * direct;
  const inverse = rates[`${to}:${from}`];
  if (inverse && inverse > 0) return amount / inverse;
  throw new MissingFxRateError(from, to);
}
