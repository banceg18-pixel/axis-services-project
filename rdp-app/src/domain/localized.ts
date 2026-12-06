import { z } from "zod";

// Catalog texts stored in the database ({ fr, en }). French is mandatory;
// English is optional until the English site exists.

export const LOCALES = ["fr", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "fr";

export const localizedTextSchema = z.object({
  fr: z.string().trim().min(1),
  en: z.string().trim().optional(),
});

export type LocalizedText = z.infer<typeof localizedTextSchema>;

/** Reads a localized JSON value, falling back to French. Unknown shapes give "". */
export function localize(value: unknown, locale: Locale = DEFAULT_LOCALE): string {
  const parsed = localizedTextSchema.safeParse(value);
  if (!parsed.success) return "";
  return (locale === "en" ? parsed.data.en : undefined) || parsed.data.fr;
}

const countryNames = new Map<Locale, Intl.DisplayNames>();

/** "DE" → « Allemagne » (fr) / "Germany" (en). */
export function countryName(countryCode: string, locale: Locale = DEFAULT_LOCALE): string {
  let names = countryNames.get(locale);
  if (!names) {
    names = new Intl.DisplayNames([locale], { type: "region" });
    countryNames.set(locale, names);
  }
  return names.of(countryCode.toUpperCase()) ?? countryCode;
}

/** "FR" → 🇫🇷 (regional indicator symbols). */
export function countryFlag(countryCode: string): string {
  const code = countryCode.toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return "";
  return String.fromCodePoint(...Array.from(code, (c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}
