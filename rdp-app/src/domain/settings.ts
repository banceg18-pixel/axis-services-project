import { z } from "zod";

// Typed platform settings, stored as JSON rows in the `settings` table and
// edited from the admin. Every key has a schema and a default value; a row
// that is missing or invalid falls back to the default.

const minorByCurrency = z.object({
  EUR: z.number().int().min(0),
  USD: z.number().int().min(0),
});

export const settingSchemas = {
  /** Selling price = max(cost × coefficient, cost + minimum margin). */
  "pricing.coefficient": z.number().min(1).max(10),
  /** Minimum gross margin per order, in minor units. */
  "pricing.minMargin": minorByCurrency,
  /** Payment fee provision: percent of the price + fixed amount (minor units). */
  "pricing.paymentFee": z.object({
    percent: z.number().min(0).max(20),
    fixed: minorByCurrency,
  }),
  /** Alert in the admin when the estimated gross margin falls below this percentage. */
  "pricing.marginAlertPercent": z.number().min(0).max(100),
  /** Currency shown by default on the public site. */
  "pricing.defaultCurrency": z.enum(["EUR", "USD"]),
  /** Validity of a frozen quote, in minutes. */
  "orders.quoteValidityMinutes": z.number().int().min(5).max(240),
  /** Days between suspension and deletion at the provider. */
  "lifecycle.gracePeriodDays": z.number().int().min(0).max(60),
  /** Expiration reminders, in days before the end date. */
  "lifecycle.reminderDays": z.array(z.number().int().min(1).max(60)).max(5),
  /** Maximum time for a delivery before trying the next provider, in minutes. */
  "provisioning.maxDeliveryMinutes": z.number().int().min(5).max(240),
  /** Retries of a background job before it is marked as failed. */
  "provisioning.maxAttempts": z.number().int().min(1).max(10),
  /** Alert when a provider account balance falls below this amount (provider currency, major units). */
  "providers.lowBalanceAlert": z.number().min(0).max(100000),
  /** Anti-abuse limit for recent accounts. */
  "abuse.newAccount": z.object({
    maxActiveServers: z.number().int().min(1).max(100),
    accountAgeDays: z.number().int().min(0).max(365),
  }),
  /** Send the RDP password in the "ready" email (otherwise a secure link). */
  "emails.passwordInEmail": z.boolean(),
  /** Maintenance mode: the order funnel is closed. */
  "site.maintenance": z.boolean(),
  /** Seller shown on the payment receipts (the legal entity is not chosen yet). */
  "billing.seller": z.object({
    name: z.string().trim().min(1).max(120),
    address: z.string().trim().max(300),
    registration: z.string().trim().max(120),
    vatNumber: z.string().trim().max(60),
  }),
  /**
   * Behaviour of the simulated providers (PROVIDERS_MODE=mock only): delays
   * of each delivery stage and providers forced to fail or to be unavailable.
   */
  "simulation.mockProvider": z.object({
    createSeconds: z.number().int().min(0).max(3600),
    configureSeconds: z.number().int().min(0).max(3600),
    verifySeconds: z.number().int().min(0).max(3600),
    failingProviders: z.array(z.enum(["vultr", "contabo", "ovh"])),
    unavailableProviders: z.array(z.enum(["vultr", "contabo", "ovh"])),
  }),
  /** Simulated clock (never in production): hours added to the real time. */
  "simulation.clockOffsetHours": z.number().min(0).max(24 * 400),
} as const;

export type SettingKey = keyof typeof settingSchemas;
export type SettingValue<K extends SettingKey> = z.infer<(typeof settingSchemas)[K]>;
export type Settings = { [K in SettingKey]: SettingValue<K> };

export const SETTING_KEYS = Object.keys(settingSchemas) as SettingKey[];

/**
 * Starting values. Pricing figures are EXAMPLES chosen without the real cost
 * file: the seed flags them `isExample` until an admin saves them.
 */
export const defaultSettings: Settings = {
  "pricing.coefficient": 1.6,
  "pricing.minMargin": { EUR: 400, USD: 450 },
  "pricing.paymentFee": { percent: 3, fixed: { EUR: 30, USD: 35 } },
  "pricing.marginAlertPercent": 25,
  "pricing.defaultCurrency": "EUR",
  "orders.quoteValidityMinutes": 30,
  "lifecycle.gracePeriodDays": 3,
  "lifecycle.reminderDays": [7, 3, 1],
  "provisioning.maxDeliveryMinutes": 45,
  "provisioning.maxAttempts": 3,
  "providers.lowBalanceAlert": 50,
  "abuse.newAccount": { maxActiveServers: 2, accountAgeDays: 7 },
  "emails.passwordInEmail": true,
  "site.maintenance": false,
  "billing.seller": { name: "RDPFlex", address: "", registration: "", vatNumber: "" },
  "simulation.mockProvider": { createSeconds: 20, configureSeconds: 15, verifySeconds: 10, failingProviders: [], unavailableProviders: [] },
  "simulation.clockOffsetHours": 0,
};

/** Keys whose seeded value is a business assumption to be confirmed. */
export const EXAMPLE_SETTING_KEYS: SettingKey[] = [
  "pricing.coefficient",
  "pricing.minMargin",
  "pricing.paymentFee",
  "pricing.marginAlertPercent",
  "lifecycle.gracePeriodDays",
  "billing.seller",
];

export function isSettingKey(key: string): key is SettingKey {
  return key in settingSchemas;
}

/** Validates one stored value; returns the default when it is missing or invalid. */
export function parseSetting<K extends SettingKey>(key: K, raw: unknown): SettingValue<K> {
  const parsed = settingSchemas[key].safeParse(raw);
  return parsed.success ? (parsed.data as SettingValue<K>) : defaultSettings[key];
}

/** Builds the full settings object from stored rows. */
export function resolveSettings(rows: Array<{ key: string; value: unknown }>): Settings {
  const stored = new Map(rows.map((r) => [r.key, r.value]));
  const result = { ...defaultSettings } as Record<SettingKey, unknown>;
  for (const key of SETTING_KEYS) {
    if (stored.has(key)) result[key] = parseSetting(key, stored.get(key));
  }
  return result as Settings;
}
