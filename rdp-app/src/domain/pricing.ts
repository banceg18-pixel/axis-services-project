// Selling price computation (docs/RDPFLEX_SPEC.md §5). Pure functions only:
// no database, no clock, so every rule is covered by unit tests.
//
//   1. provider cost for the duration = (plan + Windows licence + location fee)
//      × billed units (hours for hourly providers, started months otherwise);
//   2. converted into the selling currency with the stored exchange rate;
//   3. net price = max(cost × coefficient × (1 − duration discount), cost + minimum margin);
//   4. payment fee provision added on top (gross-up), then rounded up to ",99";
//   5. an admin override replaces the computed price;
//   6. the estimated gross margin is returned with an alert flag.

import { convert, roundUpTo99, type Currency, type FxRates } from "./money";
import type { Settings } from "./settings";

export type BillingUnit = "hourly" | "monthly";

export const HOURS_PER_DAY = 24;
/** A started month is billed in full by monthly providers. */
export const DAYS_PER_BILLED_MONTH = 30;

/** Costs of a provider plan, per billing unit, in major units of `costCurrency`. */
export type PlanCost = {
  billingUnit: BillingUnit;
  costCurrency: string;
  planCost: number;
  windowsLicenseCost: number;
  locationFee: number;
};

export type PricingSettings = Pick<
  Settings,
  "pricing.coefficient" | "pricing.minMargin" | "pricing.paymentFee" | "pricing.marginAlertPercent"
>;

/** Number of billing units paid to the provider for a rental of `durationDays`. */
export function billedUnits(billingUnit: BillingUnit, durationDays: number): number {
  if (!Number.isInteger(durationDays) || durationDays < 1) {
    throw new RangeError(`Invalid duration: ${durationDays} days`);
  }
  return billingUnit === "hourly"
    ? durationDays * HOURS_PER_DAY
    : Math.ceil(durationDays / DAYS_PER_BILLED_MONTH);
}

/** Provider cost for the whole rental, in major units of the plan currency. */
export function providerCostForDuration(plan: PlanCost, durationDays: number): number {
  const perUnit = plan.planCost + plan.windowsLicenseCost + plan.locationFee;
  return perUnit * billedUnits(plan.billingUnit, durationDays);
}

/** Provider cost for the rental, converted and rounded up to the cent (minor units). */
export function providerCostMinor(plan: PlanCost, durationDays: number, currency: Currency, fx: FxRates): number {
  const major = convert(providerCostForDuration(plan, durationDays), plan.costCurrency, currency, fx);
  // Rounding up keeps the margin estimate on the safe side.
  return Math.ceil(major * 100 - 1e-9);
}

export type PriceInput = {
  plan: PlanCost;
  durationDays: number;
  currency: Currency;
  fx: FxRates;
  settings: PricingSettings;
  /** Duration discount, in percent (0–90). */
  discountPercent?: number;
  /** Admin override, minor units. Wins over the computed price. */
  overrideAmount?: number | null;
};

export type PriceBreakdown = {
  currency: Currency;
  /** Price charged to the customer (minor units). */
  amount: number;
  /** Price the formula gives, before any override (minor units). */
  computedAmount: number;
  overridden: boolean;
  /** Provider cost for the rental (minor units). */
  cost: number;
  /** Estimated payment fees on `amount` (minor units). */
  paymentFee: number;
  /** amount − payment fee − cost (minor units). */
  margin: number;
  /** margin / amount, in percent, one decimal. */
  marginPercent: number;
  /** True when the margin percentage is below the configured alert threshold. */
  belowAlert: boolean;
};

export function paymentFeeFor(amount: number, currency: Currency, settings: PricingSettings): number {
  const fee = settings["pricing.paymentFee"];
  return Math.round((amount * fee.percent) / 100 + fee.fixed[currency]);
}

/** Price that leaves at least `net` after payment fees, rounded up to ",99". */
export function grossUpForFees(net: number, currency: Currency, settings: PricingSettings): number {
  const fee = settings["pricing.paymentFee"];
  const gross = (net + fee.fixed[currency]) / (1 - fee.percent / 100);
  return roundUpTo99(gross);
}

export function computePrice(input: PriceInput): PriceBreakdown {
  const { plan, durationDays, currency, fx, settings } = input;
  const discount = input.discountPercent ?? 0;
  if (discount < 0 || discount > 90) throw new RangeError(`Invalid discount: ${discount}%`);

  const cost = providerCostMinor(plan, durationDays, currency, fx);
  const byCoefficient = cost * settings["pricing.coefficient"] * (1 - discount / 100);
  const byMinimumMargin = cost + settings["pricing.minMargin"][currency];
  const net = Math.max(byCoefficient, byMinimumMargin);
  const computedAmount = grossUpForFees(net, currency, settings);

  const overridden = input.overrideAmount != null;
  const amount = overridden ? (input.overrideAmount as number) : computedAmount;
  const paymentFee = paymentFeeFor(amount, currency, settings);
  const margin = amount - paymentFee - cost;
  const marginPercent = amount > 0 ? Math.round((margin / amount) * 1000) / 10 : 0;

  return {
    currency,
    amount,
    computedAmount,
    overridden,
    cost,
    paymentFee,
    margin,
    marginPercent,
    belowAlert: marginPercent < settings["pricing.marginAlertPercent"],
  };
}
