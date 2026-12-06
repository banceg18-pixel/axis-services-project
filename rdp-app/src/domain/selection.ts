// Provider selection (docs/RDPFLEX_SPEC.md §7). Pure functions, unit-tested.
//
//   1. keep plans whose every resource is >= the request, in the chosen city;
//   2. under 30 days: hourly providers only; 30 days or more: monthly first;
//   3. drop plans the provider marked unavailable, and disabled providers;
//   4. sort by total cost for the duration, then by observed delivery time;
//   5. fallback order: same city, then other cities of the same country —
//      never another country without the customer's consent.

import { convert, type Currency, type FxRates } from "./money";
import { providerCostForDuration, type BillingUnit, type PlanCost } from "./pricing";

/** Rentals shorter than this are only served by hourly-billed providers. */
export const SHORT_RENTAL_DAYS = 30;

export type ResourceRequest = {
  vcpu: number;
  ramGb: number;
  diskGb: number;
  windowsVersion: string;
};

export type CandidatePlan = PlanCost & {
  id: string;
  providerCode: string;
  locationId: string;
  countryCode: string;
  vcpu: number;
  ramGb: number;
  diskGb: number;
  windowsVersions: string[];
  active: boolean;
  available: boolean;
};

export type ProviderState = {
  code: string;
  enabled: boolean;
  avgDeliveryMinutes: number | null;
};

export type RankedPlan<P extends CandidatePlan = CandidatePlan> = {
  plan: P;
  /** Total provider cost for the rental, in `compareCurrency` major units. */
  cost: number;
  avgDeliveryMinutes: number | null;
};

export type RankInput<P extends CandidatePlan> = {
  plans: P[];
  providers: ProviderState[];
  request: ResourceRequest;
  durationDays: number;
  fx: FxRates;
  /** Currency used to compare costs across providers. */
  compareCurrency?: Currency;
};

/** Every resource of the plan is greater than or equal to the request. */
export function isCompatible(plan: CandidatePlan, request: ResourceRequest): boolean {
  return (
    plan.vcpu >= request.vcpu &&
    plan.ramGb >= request.ramGb &&
    plan.diskGb >= request.diskGb &&
    plan.windowsVersions.includes(request.windowsVersion)
  );
}

/** 0 = preferred billing unit for this duration, 1 = fallback, null = not allowed. */
export function billingPriority(billingUnit: BillingUnit, durationDays: number): 0 | 1 | null {
  if (durationDays < SHORT_RENTAL_DAYS) return billingUnit === "hourly" ? 0 : null;
  return billingUnit === "monthly" ? 0 : 1;
}

function rank<P extends CandidatePlan>(input: RankInput<P>, keep: (plan: P) => boolean): RankedPlan<P>[] {
  const compareCurrency = input.compareCurrency ?? "EUR";
  const providers = new Map(input.providers.map((p) => [p.code, p]));
  const ranked: Array<RankedPlan<P> & { priority: 0 | 1 }> = [];

  for (const plan of input.plans) {
    const provider = providers.get(plan.providerCode);
    if (!provider?.enabled || !plan.active || !plan.available) continue;
    if (!keep(plan) || !isCompatible(plan, input.request)) continue;
    const priority = billingPriority(plan.billingUnit, input.durationDays);
    if (priority === null) continue;
    const cost = convert(providerCostForDuration(plan, input.durationDays), plan.costCurrency, compareCurrency, input.fx);
    ranked.push({ plan, cost, avgDeliveryMinutes: provider.avgDeliveryMinutes, priority });
  }

  ranked.sort(
    (a, b) =>
      a.priority - b.priority ||
      a.cost - b.cost ||
      (a.avgDeliveryMinutes ?? Infinity) - (b.avgDeliveryMinutes ?? Infinity) ||
      a.plan.id.localeCompare(b.plan.id),
  );
  return ranked.map(({ plan, cost, avgDeliveryMinutes }) => ({ plan, cost, avgDeliveryMinutes }));
}

/** Plans able to deliver the request in one city, best first. */
export function rankPlansInCity<P extends CandidatePlan>(input: RankInput<P> & { locationId: string }): RankedPlan<P>[] {
  return rank(input, (plan) => plan.locationId === input.locationId);
}

/**
 * Delivery order for an order: the chosen city first, then the other cities
 * of the same country. Plans from another country are never returned.
 */
export function deliveryCandidates<P extends CandidatePlan>(
  input: RankInput<P> & { locationId: string; countryCode: string },
): RankedPlan<P>[] {
  const sameCity = rankPlansInCity(input);
  const sameCountry = rank(
    input,
    (plan) => plan.locationId !== input.locationId && plan.countryCode === input.countryCode,
  );
  return [...sameCity, ...sameCountry];
}
