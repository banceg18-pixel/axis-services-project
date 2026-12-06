import "server-only";
import type { Duration, Location, Offer } from "@prisma/client";
import { cookies } from "next/headers";
import { configuratorOptions, type ConfiguratorOptions, type PlanShape } from "@/domain/configurator";
import { resolveStep, type FunnelState, type FunnelStep, type StepCompletion } from "@/domain/funnel";
import { countryFlag, countryName, localize, type Locale } from "@/domain/localized";
import { CURRENCY_COOKIE, isCurrency, type Currency } from "@/domain/money";
import type { ResourceRequest } from "@/domain/selection";
import {
  REFERENCE_WINDOWS_VERSION,
  loadPricingContext,
  offerRequest,
  priceRequest,
  sellableShapes,
  type OfferQuote,
  type PricingContext,
} from "@/server/catalog";

// Server side of the order funnel: from the URL state, works out what the
// customer can choose at each step (only sellable combinations) and the
// prices, always computed here — never trusted from the browser.

/** Duration used to compare offers and cities ("from … for 30 days"). */
const REFERENCE_DAYS = 30;

export type FunnelOffer = {
  slug: string;
  name: string;
  description: string;
  badge: string | null;
  highlighted: boolean;
  minVcpu: number;
  minRamGb: number;
  minDiskGb: number;
  /** Lowest price for the reference duration over all cities (minor units). */
  fromAmount: number | null;
};

export type FunnelDuration = { id: string; days: number; amount: number };

export type FunnelCity = {
  slug: string;
  city: string;
  countryCode: string;
  countryName: string;
  flag: string;
  durations: FunnelDuration[];
  /** Price shown in the city list: selected duration, else 30 days, else the shortest. */
  shownAmount: number;
  shownDays: number;
};

export type FunnelRequest = ResourceRequest & { offerName: string | null };

export type FunnelView = {
  currency: Currency;
  step: FunnelStep;
  completion: StepCompletion;
  /** The URL state with invalid values removed and defaults applied. */
  state: FunnelState;
  maintenance: boolean;
  offers: FunnelOffer[];
  /** Free configuration tiers (door B). */
  configurator: ConfiguratorOptions | null;
  /** Sellable plan shapes, so the browser can cascade the free configuration instantly. */
  shapes: PlanShape[];
  /** Lowest price for the reference duration per free configuration, keyed by customKey() (minor units). */
  customFromPrices: Record<string, number | null>;
  /** Windows versions available for the chosen offer (door A). */
  offerWindowsVersions: string[];
  request: FunnelRequest | null;
  cities: FunnelCity[];
  city: FunnelCity | null;
  duration: FunnelDuration | null;
};

/** Internal result, with the database rows needed to freeze a quote. */
export type ResolvedFunnel = {
  view: FunnelView;
  offer: Offer | null;
  location: Location | null;
  durationRow: Duration | null;
  quote: OfferQuote | null;
};

/** Key of a free configuration in `customFromPrices`. */
export function customKey(vcpu: number, ramGb: number, diskGb: number): string {
  return `${vcpu}-${ramGb}-${diskGb}`;
}

/** "From" price of every reachable free configuration (vCPU × memory × storage). */
function customFromPriceTable(
  ctx: PricingContext,
  shapes: PlanShape[],
  locations: Location[],
  reference: Duration | undefined,
  currency: Currency,
): Record<string, number | null> {
  const table: Record<string, number | null> = {};
  if (!reference) return table;
  for (const vcpu of configuratorOptions(shapes).vcpu) {
    for (const ramGb of configuratorOptions(shapes, { vcpu }).ramGb) {
      for (const diskGb of configuratorOptions(shapes, { vcpu, ramGb }).diskGb) {
        let min: number | null = null;
        for (const location of locations) {
          const q = priceRequest(ctx, { vcpu, ramGb, diskGb, windowsVersion: REFERENCE_WINDOWS_VERSION }, location, reference, currency);
          if (q && (min === null || q.price.amount < min)) min = q.price.amount;
        }
        table[customKey(vcpu, ramGb, diskGb)] = min;
      }
    }
  }
  return table;
}

export async function preferredCurrency(explicit: Currency | undefined, fallback: Currency): Promise<Currency> {
  if (explicit) return explicit;
  const cookie = (await cookies()).get(CURRENCY_COOKIE)?.value;
  return isCurrency(cookie) ? cookie : fallback;
}

export async function resolveFunnel(state: FunnelState, locale: Locale = "fr", ctxArg?: PricingContext): Promise<ResolvedFunnel> {
  const ctx = ctxArg ?? (await loadPricingContext());
  const currency = await preferredCurrency(state.currency, ctx.settings["pricing.defaultCurrency"]);
  const activeOffers = ctx.offers.filter((o) => o.active);
  const locations = ctx.locations.filter((l) => l.active);
  const durations = ctx.durations.filter((d) => d.active);
  const shapes = sellableShapes(ctx);
  const reference = durations.find((d) => d.days === REFERENCE_DAYS) ?? durations[0];

  // --- Step 1: configuration -------------------------------------------------
  const offers: FunnelOffer[] = activeOffers.map((offer) => {
    let fromAmount: number | null = null;
    if (reference) {
      for (const location of locations) {
        const q = priceRequest(ctx, offerRequest(offer), location, reference, currency, offer.id);
        if (q && (fromAmount === null || q.price.amount < fromAmount)) fromAmount = q.price.amount;
      }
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
      fromAmount,
    };
  });

  let offer: Offer | null = null;
  let configurator: ConfiguratorOptions | null = null;
  let offerWindowsVersions: string[] = [];
  let customFromPrices: Record<string, number | null> = {};
  let request: FunnelRequest | null = null;
  const normalized: FunnelState = { ...state, currency, custom: {} };

  if (state.mode === "offer") {
    offer = activeOffers.find((o) => o.slug === state.offerSlug) ?? null;
    if (offer) {
      const base = offerRequest(offer);
      offerWindowsVersions = [
        ...new Set(
          shapes.filter((s) => s.vcpu >= base.vcpu && s.ramGb >= base.ramGb && s.diskGb >= base.diskGb).flatMap((s) => s.windowsVersions),
        ),
      ].sort();
      const windowsVersion = offerWindowsVersions.includes(state.windowsVersion ?? "")
        ? (state.windowsVersion as string)
        : offerWindowsVersions.includes(REFERENCE_WINDOWS_VERSION)
          ? REFERENCE_WINDOWS_VERSION
          : offerWindowsVersions[0];
      if (windowsVersion) {
        request = { ...offerRequest(offer, windowsVersion), offerName: localize(offer.name, locale) };
        Object.assign(normalized, { offerSlug: offer.slug, windowsVersion });
      }
    } else {
      Object.assign(normalized, { mode: null, offerSlug: undefined });
    }
  } else if (state.mode === "custom") {
    configurator = configuratorOptions(shapes, { ...state.custom, windowsVersion: state.windowsVersion });
    // The configuration is only "chosen" once the customer submitted step 1.
    if (configurator.choice && state.custom.vcpu) {
      const { windowsVersion, ...resources } = configurator.choice;
      request = { ...configurator.choice, offerName: null };
      Object.assign(normalized, { custom: resources, windowsVersion });
    }
  }

  // --- Step 2: city ------------------------------------------------------------
  const cities: Array<FunnelCity & { location: Location }> = [];
  if (request) {
    for (const location of locations) {
      const options: FunnelDuration[] = [];
      for (const duration of durations) {
        const q = priceRequest(ctx, request, location, duration, currency, offer?.id ?? null);
        if (q) options.push({ id: duration.id, days: duration.days, amount: q.price.amount });
      }
      if (options.length === 0) continue;
      const shown =
        options.find((d) => d.days === state.durationDays) ?? options.find((d) => d.days === REFERENCE_DAYS) ?? options[0];
      cities.push({
        location,
        slug: location.slug,
        city: localize(location.city, locale),
        countryCode: location.countryCode,
        countryName: countryName(location.countryCode, locale),
        flag: countryFlag(location.countryCode),
        durations: options,
        shownAmount: shown.amount,
        shownDays: shown.days,
      });
    }
  }
  const selectedCity = cities.find((c) => c.slug === state.citySlug) ?? null;
  if (!selectedCity) normalized.citySlug = undefined;

  // --- Step 3: duration ----------------------------------------------------------
  const duration = selectedCity?.durations.find((d) => d.days === state.durationDays) ?? null;
  if (!duration) normalized.durationDays = undefined;

  const completion: StepCompletion = { configuration: request !== null, ville: selectedCity !== null, duree: duration !== null };
  const step = resolveStep(state.step, completion);
  normalized.step = step;
  // Free configuration "from" prices are only needed while step 1 is displayed.
  if (step === "configuration") customFromPrices = customFromPriceTable(ctx, shapes, locations, reference, currency);

  const durationRow = duration ? (durations.find((d) => d.id === duration.id) ?? null) : null;
  const quote =
    request && selectedCity && durationRow ? priceRequest(ctx, request, selectedCity.location, durationRow, currency, offer?.id ?? null) : null;

  const stripLocation = ({ location, ...city }: FunnelCity & { location: Location }): FunnelCity => city;

  return {
    view: {
      currency,
      step,
      completion,
      state: normalized,
      maintenance: ctx.settings["site.maintenance"],
      offers,
      configurator,
      shapes,
      customFromPrices,
      offerWindowsVersions,
      request,
      cities: cities.map(stripLocation),
      city: selectedCity ? stripLocation(selectedCity) : null,
      duration,
    },
    offer,
    location: selectedCity?.location ?? null,
    durationRow,
    quote,
  };
}

/** Funnel state equivalent to an existing order (to modify it or price it again). */
export function orderFunnelState(order: {
  offer: { slug: string } | null;
  location: { slug: string };
  durationDays: number;
  vcpu: number;
  ramGb: number;
  diskGb: number;
  windowsVersion: string;
  currency: string;
}): FunnelState {
  return {
    mode: order.offer ? "offer" : "custom",
    offerSlug: order.offer?.slug,
    custom: order.offer ? {} : { vcpu: order.vcpu, ramGb: order.ramGb, diskGb: order.diskGb },
    windowsVersion: order.windowsVersion,
    citySlug: order.location.slug,
    durationDays: order.durationDays,
    currency: isCurrency(order.currency) ? order.currency : undefined,
  };
}

