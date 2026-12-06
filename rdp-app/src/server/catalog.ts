import "server-only";
import type { Duration, Location, Offer, ProviderPlan } from "@prisma/client";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";
import { providerAutomation } from "@/server/infra";
import type { PlanShape } from "@/domain/configurator";
import { countryFlag, countryName, localize, type Locale } from "@/domain/localized";
import { CURRENCIES, type Currency, type FxRates } from "@/domain/money";
import { computePrice, type PriceBreakdown } from "@/domain/pricing";
import { regionOf, type Region } from "@/domain/regions";
import {
  rankPlansInCity,
  type CandidatePlan,
  type ProviderState,
  type RankedPlan,
  type ResourceRequest,
} from "@/domain/selection";
import { resolveSettings, type Settings } from "@/domain/settings";

/** Cache tag of every public catalog read; admin mutations call updateTag(CATALOG_TAG). */
export const CATALOG_TAG = "catalog";

// Catalog reads and price computation. Database rows are converted into the
// plain domain types, then priced by src/domain (unit-tested).

/** Windows version used for offer prices (both versions are offered). */
export const REFERENCE_WINDOWS_VERSION = "2022";

export type CatalogPlan = CandidatePlan & { planCode: string; regionCode: string; isExample: boolean };

export type PricingContext = {
  settings: Settings;
  fx: FxRates;
  providers: ProviderState[];
  plans: CatalogPlan[];
  locations: Location[];
  durations: Duration[];
  offers: Offer[];
  /** key: offerId:locationId:durationId:currency → forced price (minor units) */
  overrides: Map<string, { id: string; amount: number }>;
};

export function overrideKey(offerId: string, locationId: string, durationId: string, currency: string): string {
  return `${offerId}:${locationId}:${durationId}:${currency}`;
}

function toCandidate(plan: ProviderPlan & { location: Location }): CatalogPlan {
  return {
    id: plan.id,
    providerCode: plan.providerCode,
    planCode: plan.planCode,
    regionCode: plan.regionCode,
    locationId: plan.locationId,
    countryCode: plan.location.countryCode,
    vcpu: plan.vcpu,
    ramGb: plan.ramGb,
    diskGb: plan.diskGb,
    windowsVersions: plan.windowsVersions,
    active: plan.active && plan.location.active,
    available: plan.available,
    billingUnit: plan.billingUnit,
    costCurrency: plan.costCurrency,
    planCost: Number(plan.planCost),
    windowsLicenseCost: Number(plan.windowsLicenseCost),
    locationFee: Number(plan.locationFee),
    isExample: plan.isExample,
  };
}

/** Everything needed to price the catalog, loaded in one round of queries. */
export async function loadPricingContext(): Promise<PricingContext> {
  const [settingRows, fxRows, providers, plans, locations, durations, offers, overrides] = await Promise.all([
    prisma.setting.findMany(),
    prisma.fxRate.findMany(),
    prisma.provider.findMany(),
    prisma.providerPlan.findMany({ include: { location: true } }),
    prisma.location.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.duration.findMany({ orderBy: { days: "asc" } }),
    prisma.offer.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.priceOverride.findMany(),
  ]);

  return {
    settings: resolveSettings(settingRows),
    fx: Object.fromEntries(fxRows.map((r) => [`${r.base}:${r.quote}`, Number(r.rate)])),
    // A provider that cannot deliver automatically (or is not configured) sells nothing.
    providers: providers.map((p) => ({ code: p.code, enabled: p.enabled && providerAutomation(p.code).automatic, avgDeliveryMinutes: p.avgDeliveryMinutes })),
    plans: plans.map(toCandidate),
    locations,
    durations,
    offers,
    overrides: new Map(
      overrides.map((o) => [overrideKey(o.offerId, o.locationId, o.durationId, o.currency), { id: o.id, amount: o.amount }]),
    ),
  };
}

export type OfferQuote = {
  ranked: RankedPlan<CatalogPlan>[];
  price: PriceBreakdown;
};

export function offerRequest(offer: Offer, windowsVersion = REFERENCE_WINDOWS_VERSION): ResourceRequest {
  return { vcpu: offer.minVcpu, ramGb: offer.minRamGb, diskGb: offer.minDiskGb, windowsVersion };
}

/**
 * Price of a resource request in one city for one duration, based on the plan
 * the selection would deliver first. Admin overrides only exist for offers
 * (`offerId`). Null when no plan can serve it.
 */
export function priceRequest(
  ctx: PricingContext,
  request: ResourceRequest,
  location: Location,
  duration: Duration,
  currency: Currency,
  offerId: string | null = null,
): OfferQuote | null {
  const ranked = rankPlansInCity({
    plans: ctx.plans,
    providers: ctx.providers,
    request,
    durationDays: duration.days,
    fx: ctx.fx,
    locationId: location.id,
  });
  const best = ranked[0];
  if (!best) return null;
  const override = offerId ? ctx.overrides.get(overrideKey(offerId, location.id, duration.id, currency)) : undefined;
  const price = computePrice({
    plan: best.plan,
    durationDays: duration.days,
    currency,
    fx: ctx.fx,
    settings: ctx.settings,
    discountPercent: Number(duration.discountPercent),
    overrideAmount: override?.amount ?? null,
  });
  return { ranked, price };
}

export function priceOffer(
  ctx: PricingContext,
  offer: Offer,
  location: Location,
  duration: Duration,
  currency: Currency,
  windowsVersion = REFERENCE_WINDOWS_VERSION,
): OfferQuote | null {
  return priceRequest(ctx, offerRequest(offer, windowsVersion), location, duration, currency, offer.id);
}

/** Distinct sellable plan shapes (active, available, enabled provider, active city). */
export function sellableShapes(ctx: PricingContext): PlanShape[] {
  const enabled = new Set(ctx.providers.filter((p) => p.enabled).map((p) => p.code));
  const seen = new Map<string, PlanShape>();
  for (const plan of ctx.plans) {
    if (!plan.active || !plan.available || !enabled.has(plan.providerCode)) continue;
    const key = `${plan.vcpu}-${plan.ramGb}-${plan.diskGb}`;
    const existing = seen.get(key);
    if (existing) existing.windowsVersions = [...new Set([...existing.windowsVersions, ...plan.windowsVersions])];
    else seen.set(key, { vcpu: plan.vcpu, ramGb: plan.ramGb, diskGb: plan.diskGb, windowsVersions: [...plan.windowsVersions] });
  }
  return [...seen.values()];
}

// ------------------------------------------------------------------
// Admin price grid
// ------------------------------------------------------------------

export type PriceGridRow = {
  offer: Offer;
  location: Location;
  duration: Duration;
  currency: Currency;
  /** Null when no active plan can deliver this combination. */
  quote: OfferQuote | null;
  override: { id: string; amount: number } | null;
};

/** Prices of every active offer × active city × active duration, for the requested currencies. */
export function priceGrid(
  ctx: PricingContext,
  filter: { offerId?: string; durationId?: string; currencies: Currency[] },
): PriceGridRow[] {
  const rows: PriceGridRow[] = [];
  const offers = ctx.offers.filter((o) => o.active && (!filter.offerId || o.id === filter.offerId));
  const durations = ctx.durations.filter((d) => d.active && (!filter.durationId || d.id === filter.durationId));
  const locations = ctx.locations.filter((l) => l.active);
  for (const offer of offers) {
    for (const duration of durations) {
      for (const location of locations) {
        for (const currency of filter.currencies) {
          rows.push({
            offer,
            location,
            duration,
            currency,
            quote: priceOffer(ctx, offer, location, duration, currency),
            override: ctx.overrides.get(overrideKey(offer.id, location.id, duration.id, currency)) ?? null,
          });
        }
      }
    }
  }
  return rows;
}


// ------------------------------------------------------------------
// Public site (cached, invalidated by admin mutations)
// ------------------------------------------------------------------

export type PublicDuration = { id: string; days: number };

/** Minor units per currency, null when the combination cannot be sold. */
export type PricePerCurrency = Record<Currency, number | null>;

export type PublicOffer = {
  slug: string;
  name: string;
  description: string;
  badge: string | null;
  highlighted: boolean;
  minVcpu: number;
  minRamGb: number;
  minDiskGb: number;
  /** Lowest price over all cities, per duration id. */
  fromPrice: Record<string, PricePerCurrency>;
};

export type PublicLocation = {
  slug: string;
  city: string;
  countryCode: string;
  countryName: string;
  flag: string;
  region: Region;
  /** Rentals under 30 days are possible (an hourly provider serves the city). */
  shortRentals: boolean;
};

export type PublicCatalog = {
  offers: PublicOffer[];
  durations: PublicDuration[];
  locations: PublicLocation[];
  defaultCurrency: Currency;
  /** Values quoted in the FAQ. */
  lifecycle: { graceDays: number; reminderDays: number[] };
};

/** Active cities where at least one sellable plan exists. */
export function sellableLocations(ctx: PricingContext, locale: Locale = "fr"): PublicLocation[] {
  const enabled = new Set(ctx.providers.filter((p) => p.enabled).map((p) => p.code));
  const sellable = ctx.plans.filter((p) => p.active && p.available && enabled.has(p.providerCode));
  return ctx.locations
    .filter((l) => l.active && sellable.some((p) => p.locationId === l.id))
    .map((l) => ({
      slug: l.slug,
      city: localize(l.city, locale),
      countryCode: l.countryCode,
      countryName: countryName(l.countryCode, locale),
      flag: countryFlag(l.countryCode),
      region: regionOf(l.countryCode),
      shortRentals: sellable.some((p) => p.locationId === l.id && p.billingUnit === "hourly"),
    }));
}

async function buildPublicCatalog(locale: Locale): Promise<PublicCatalog> {
  const ctx = await loadPricingContext();
  const durations = ctx.durations.filter((d) => d.active);
  const locations = ctx.locations.filter((l) => l.active);

  const offers = ctx.offers
    .filter((o) => o.active)
    .map((offer) => {
      const fromPrice: Record<string, PricePerCurrency> = {};
      for (const duration of durations) {
        const min = { EUR: null, USD: null } as PricePerCurrency;
        for (const currency of CURRENCIES) {
          for (const location of locations) {
            const quote = priceOffer(ctx, offer, location, duration, currency);
            const current = min[currency];
            if (quote && (current === null || quote.price.amount < current)) min[currency] = quote.price.amount;
          }
        }
        fromPrice[duration.id] = min;
      }
      return {
        slug: offer.slug,
        name: localize(offer.name, locale),
        description: localize(offer.description, locale),
        badge: offer.badge ? localize(offer.badge, locale) || null : null,
        highlighted: offer.highlighted,
        minVcpu: offer.minVcpu,
        minRamGb: offer.minRamGb,
        minDiskGb: offer.minDiskGb,
        fromPrice,
      };
    });

  return {
    offers,
    durations: durations.map((d) => ({ id: d.id, days: d.days })),
    locations: sellableLocations(ctx, locale),
    defaultCurrency: ctx.settings["pricing.defaultCurrency"],
    lifecycle: { graceDays: ctx.settings["lifecycle.gracePeriodDays"], reminderDays: ctx.settings["lifecycle.reminderDays"] },
  };
}

/** Offers, "from" prices (EUR and USD) and cities for the public pages. */
export const getPublicCatalog = unstable_cache(buildPublicCatalog, ["public-catalog"], {
  tags: [CATALOG_TAG],
  revalidate: 600,
});
