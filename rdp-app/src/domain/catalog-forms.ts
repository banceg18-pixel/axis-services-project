import { z } from "zod";
import { CURRENCIES } from "./money";
import { settingSchemas, type SettingKey } from "./settings";

// Validation of the admin catalog forms (FormData → typed values). Server
// Actions call these schemas; the error messages are shown next to fields.

z.config(z.locales.fr());

export const WINDOWS_VERSIONS = ["2022", "2025"] as const;

/** FormData → plain object; repeated keys (multi checkboxes) become arrays. */
export function formToObject(form: FormData): Record<string, string | string[]> {
  const out: Record<string, string | string[]> = {};
  for (const [key, raw] of form.entries()) {
    if (typeof raw !== "string") continue;
    const existing = out[key];
    if (existing === undefined) out[key] = raw;
    else out[key] = Array.isArray(existing) ? [...existing, raw] : [existing, raw];
  }
  return out;
}

const trimmed = z.string().trim();
const optionalText = z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? undefined : v), trimmed.optional());
const checkbox = z.preprocess((v) => v === "on" || v === "true" || v === true, z.boolean());
const int = (min: number, max: number) =>
  z.preprocess((v) => (typeof v === "string" && v.trim() !== "" ? Number(v) : v), z.number().int().min(min).max(max));
/** Accepts "12,5" as well as "12.5". */
const decimal = (min: number, max: number) =>
  z.preprocess(
    (v) => (typeof v === "string" && v.trim() !== "" ? Number(v.replace(",", ".").replace(/\s/g, "")) : v),
    z.number().min(min).max(max),
  );
const optionalDecimal = (min: number, max: number) =>
  z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? undefined : v), decimal(min, max).optional());
const slug = trimmed.min(2).max(60).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Lettres minuscules, chiffres et tirets uniquement");

export const offerFormSchema = z.object({
  slug,
  name_fr: trimmed.min(1).max(60),
  name_en: optionalText,
  description_fr: trimmed.min(1).max(300),
  description_en: optionalText,
  badge_fr: optionalText,
  badge_en: optionalText,
  minVcpu: int(1, 128),
  minRamGb: int(1, 1024),
  minDiskGb: int(10, 10_000),
  highlighted: checkbox,
  active: checkbox,
  sortOrder: int(0, 1000),
});

export const locationFormSchema = z.object({
  slug,
  countryCode: trimmed.toUpperCase().regex(/^[A-Z]{2}$/, "Code pays ISO à 2 lettres (FR, DE, US…)"),
  city_fr: trimmed.min(1).max(80),
  city_en: optionalText,
  latitude: optionalDecimal(-90, 90),
  longitude: optionalDecimal(-180, 180),
  active: checkbox,
  sortOrder: int(0, 1000),
});

export const planFormSchema = z.object({
  providerCode: z.enum(["vultr", "contabo", "ovh"]),
  planCode: trimmed.min(1).max(100),
  regionCode: trimmed.min(1).max(60),
  locationId: trimmed.min(1),
  vcpu: int(1, 256),
  ramGb: int(1, 2048),
  diskGb: int(10, 20_000),
  billingUnit: z.enum(["hourly", "monthly"]),
  costCurrency: z.enum(CURRENCIES),
  planCost: decimal(0, 100_000),
  windowsLicenseCost: decimal(0, 100_000),
  locationFee: decimal(0, 100_000),
  windowsVersions: z.preprocess(
    (v) => (v === undefined ? [] : Array.isArray(v) ? v : [v]),
    z.array(z.enum(WINDOWS_VERSIONS)).min(1, "Choisissez au moins une version de Windows"),
  ),
  available: checkbox,
  active: checkbox,
});

export const durationFormSchema = z.object({
  days: int(1, 365),
  discountPercent: decimal(0, 90),
  active: checkbox,
  sortOrder: int(0, 1000),
});

export const priceOverrideFormSchema = z.object({
  offerId: trimmed.min(1),
  locationId: trimmed.min(1),
  durationId: trimmed.min(1),
  currency: z.enum(CURRENCIES),
  /** Major units typed by the admin, stored in minor units. */
  amount: decimal(0.5, 100_000).transform((v) => Math.round(v * 100)),
});

export const fxRateFormSchema = z.object({
  rate: decimal(0.0001, 10_000),
});

/** Settings form: one field per key, numbers and booleans typed like the stored values. */
export const settingsFormSchema = z
  .object({
    coefficient: decimal(1, 10),
    minMarginEUR: decimal(0, 10_000),
    minMarginUSD: decimal(0, 10_000),
    feePercent: decimal(0, 20),
    feeFixedEUR: decimal(0, 100),
    feeFixedUSD: decimal(0, 100),
    marginAlertPercent: decimal(0, 100),
    defaultCurrency: z.enum(CURRENCIES),
    quoteValidityMinutes: int(5, 240),
    gracePeriodDays: int(0, 60),
    reminderDays: trimmed.regex(/^\s*\d+(\s*,\s*\d+)*\s*$/, "Liste de jours séparés par des virgules, par exemple 7, 3, 1"),
    maxDeliveryMinutes: int(5, 240),
    maxAttempts: int(1, 10),
    lowBalanceAlert: decimal(0, 100_000),
    newAccountMaxActive: int(1, 100),
    newAccountAgeDays: int(0, 365),
    passwordInEmail: checkbox,
    maintenance: checkbox,
    sellerName: trimmed.min(1, "Nom obligatoire").max(120),
    sellerAddress: trimmed.max(300),
    sellerRegistration: trimmed.max(120),
    sellerVat: trimmed.max(60),
  })
  .transform((f) => {
    const values: { [K in SettingKey]?: unknown } = {
      "pricing.coefficient": f.coefficient,
      "pricing.minMargin": { EUR: Math.round(f.minMarginEUR * 100), USD: Math.round(f.minMarginUSD * 100) },
      "pricing.paymentFee": {
        percent: f.feePercent,
        fixed: { EUR: Math.round(f.feeFixedEUR * 100), USD: Math.round(f.feeFixedUSD * 100) },
      },
      "pricing.marginAlertPercent": f.marginAlertPercent,
      "pricing.defaultCurrency": f.defaultCurrency,
      "orders.quoteValidityMinutes": f.quoteValidityMinutes,
      "lifecycle.gracePeriodDays": f.gracePeriodDays,
      "lifecycle.reminderDays": f.reminderDays
        .split(",")
        .map((s) => Number(s.trim()))
        .sort((a, b) => b - a),
      "provisioning.maxDeliveryMinutes": f.maxDeliveryMinutes,
      "provisioning.maxAttempts": f.maxAttempts,
      "providers.lowBalanceAlert": f.lowBalanceAlert,
      "abuse.newAccount": { maxActiveServers: f.newAccountMaxActive, accountAgeDays: f.newAccountAgeDays },
      "emails.passwordInEmail": f.passwordInEmail,
      "site.maintenance": f.maintenance,
      "billing.seller": { name: f.sellerName, address: f.sellerAddress, registration: f.sellerRegistration, vatNumber: f.sellerVat },
    };
    return values;
  })
  .superRefine((values, ctx) => {
    // Final check with the storage schemas (e.g. at most 5 reminders).
    for (const [key, value] of Object.entries(values)) {
      const parsed = settingSchemas[key as SettingKey].safeParse(value);
      if (!parsed.success) ctx.addIssue({ code: "custom", message: `${key} : ${parsed.error.issues[0]?.message}` });
    }
  });

export type FieldErrors = Record<string, string>;

/** First message per field, for display next to inputs. */
export function fieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? String(issue.path[0]) : "_form";
    out[key] ??= issue.message;
  }
  return out;
}
