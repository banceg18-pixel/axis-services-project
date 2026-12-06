import { describe, expect, it } from "vitest";
import {
  billedUnits,
  computePrice,
  grossUpForFees,
  providerCostForDuration,
  providerCostMinor,
  type PlanCost,
  type PricingSettings,
} from "./pricing";

const settings: PricingSettings = {
  "pricing.coefficient": 1.6,
  "pricing.minMargin": { EUR: 400, USD: 450 },
  "pricing.paymentFee": { percent: 3, fixed: { EUR: 30, USD: 35 } },
  "pricing.marginAlertPercent": 25,
};

const fx = { "USD:EUR": 0.9 };

/** Monthly provider, EUR: 4.50 plan + 10.00 Windows licence = 14.50 € per month. */
const monthlyPlan: PlanCost = {
  billingUnit: "monthly",
  costCurrency: "EUR",
  planCost: 4.5,
  windowsLicenseCost: 10,
  locationFee: 0,
};

/** Hourly provider, USD: 0.06 plan + 0.024 licence = 0.084 $ per hour. */
const hourlyPlan: PlanCost = {
  billingUnit: "hourly",
  costCurrency: "USD",
  planCost: 0.06,
  windowsLicenseCost: 0.024,
  locationFee: 0,
};

describe("billedUnits", () => {
  it("bills hourly providers by the hour", () => {
    expect(billedUnits("hourly", 1)).toBe(24);
    expect(billedUnits("hourly", 7)).toBe(168);
  });

  it("bills monthly providers per started month of 30 days", () => {
    expect(billedUnits("monthly", 1)).toBe(1);
    expect(billedUnits("monthly", 30)).toBe(1);
    expect(billedUnits("monthly", 31)).toBe(2);
    expect(billedUnits("monthly", 90)).toBe(3);
  });

  it("rejects invalid durations", () => {
    expect(() => billedUnits("monthly", 0)).toThrow(RangeError);
    expect(() => billedUnits("hourly", 1.5)).toThrow(RangeError);
  });
});

describe("provider cost", () => {
  it("adds plan, licence and location fee, then multiplies by billed units", () => {
    expect(providerCostForDuration(monthlyPlan, 90)).toBeCloseTo(43.5, 10);
    expect(providerCostForDuration({ ...monthlyPlan, locationFee: 2 }, 30)).toBeCloseTo(16.5, 10);
    expect(providerCostForDuration(hourlyPlan, 1)).toBeCloseTo(2.016, 10);
  });

  it("converts to the selling currency and rounds up to the cent", () => {
    // 2.016 $ × 0.9 = 1.8144 € → 182 cents (rounded up).
    expect(providerCostMinor(hourlyPlan, 1, "EUR", fx)).toBe(182);
    // 14.50 € / 0.9 = 16.111… $ → 1612 cents.
    expect(providerCostMinor(monthlyPlan, 30, "USD", fx)).toBe(1612);
  });
});

describe("grossUpForFees", () => {
  it("adds the fee provision and rounds up to ,99", () => {
    // (2320 + 30) / 0.97 = 2422.68 → 2499
    expect(grossUpForFees(2320, "EUR", settings)).toBe(2499);
  });
});

describe("computePrice", () => {
  it("uses the coefficient when it gives more than the minimum margin", () => {
    // cost 1450; 1450 × 1.6 = 2320 > 1450 + 400; gross-up → 2499.
    const price = computePrice({ plan: monthlyPlan, durationDays: 30, currency: "EUR", fx, settings });
    expect(price).toMatchObject({
      amount: 2499,
      computedAmount: 2499,
      overridden: false,
      cost: 1450,
      paymentFee: 105, // round(2499 × 3 % + 30)
      margin: 944, // 2499 − 105 − 1450
      marginPercent: 37.8,
      belowAlert: false,
    });
  });

  it("uses the minimum margin when the coefficient gives less", () => {
    // 1 day hourly: cost 182; 182 × 1.6 = 291 < 182 + 400 = 582; (582 + 30) / 0.97 = 630.9 → 699.
    const price = computePrice({ plan: hourlyPlan, durationDays: 1, currency: "EUR", fx, settings });
    expect(price.amount).toBe(699);
    expect(price.cost).toBe(182);
    expect(price.margin).toBe(699 - 51 - 182);
  });

  it("always ends in ,99", () => {
    for (const days of [1, 7, 30, 90]) {
      for (const plan of [monthlyPlan, hourlyPlan]) {
        for (const currency of ["EUR", "USD"] as const) {
          const { amount } = computePrice({ plan, durationDays: days, currency, fx, settings });
          expect(amount % 100).toBe(99);
        }
      }
    }
  });

  it("never leaves less than the minimum margin after fees", () => {
    for (const days of [1, 7, 30, 31, 90]) {
      for (const plan of [monthlyPlan, hourlyPlan]) {
        for (const currency of ["EUR", "USD"] as const) {
          const price = computePrice({ plan, durationDays: days, currency, fx, settings });
          expect(price.margin).toBeGreaterThanOrEqual(settings["pricing.minMargin"][currency]);
        }
      }
    }
  });

  it("applies the duration discount to the coefficient price", () => {
    // 90 days: cost 4350; 4350 × 1.6 × 0.9 = 6264; (6264 + 30) / 0.97 = 6488.7 → 6499.
    const price = computePrice({ plan: monthlyPlan, durationDays: 90, currency: "EUR", fx, settings, discountPercent: 10 });
    expect(price.amount).toBe(6499);
  });

  it("does not let a discount go below the minimum margin", () => {
    // 4350 × 1.6 × 0.5 = 3480 < 4350 + 400 = 4750; (4750 + 30) / 0.97 = 4927.8 → 4999.
    const price = computePrice({ plan: monthlyPlan, durationDays: 90, currency: "EUR", fx, settings, discountPercent: 50 });
    expect(price.amount).toBe(4999);
    expect(price.margin).toBeGreaterThanOrEqual(400);
  });

  it("lets an admin override win and flags a low margin", () => {
    const price = computePrice({ plan: monthlyPlan, durationDays: 30, currency: "EUR", fx, settings, overrideAmount: 1999 });
    expect(price.amount).toBe(1999);
    expect(price.computedAmount).toBe(2499);
    expect(price.overridden).toBe(true);
    // fee round(59.97 + 30) = 90; margin 1999 − 90 − 1450 = 459 → 23 % < 25 %.
    expect(price.margin).toBe(459);
    expect(price.marginPercent).toBe(23);
    expect(price.belowAlert).toBe(true);
  });

  it("reports a negative margin for an override below cost", () => {
    const price = computePrice({ plan: monthlyPlan, durationDays: 30, currency: "EUR", fx, settings, overrideAmount: 999 });
    expect(price.margin).toBeLessThan(0);
    expect(price.belowAlert).toBe(true);
  });

  it("prices each currency from the same cost", () => {
    const eur = computePrice({ plan: monthlyPlan, durationDays: 30, currency: "EUR", fx, settings });
    const usd = computePrice({ plan: monthlyPlan, durationDays: 30, currency: "USD", fx, settings });
    expect(usd.cost).toBe(1612);
    // 1612 × 1.6 = 2579.2; (2579.2 + 35) / 0.97 = 2695.1 → 2699.
    expect(usd.amount).toBe(2699);
    expect(eur.currency).toBe("EUR");
  });

  it("rejects out-of-range discounts", () => {
    expect(() =>
      computePrice({ plan: monthlyPlan, durationDays: 30, currency: "EUR", fx, settings, discountPercent: 95 }),
    ).toThrow(RangeError);
  });
});
