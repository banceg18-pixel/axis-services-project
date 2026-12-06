import { describe, expect, it } from "vitest";
import {
  billingPriority,
  deliveryCandidates,
  isCompatible,
  rankPlansInCity,
  type CandidatePlan,
  type ProviderState,
} from "./selection";

const fx = { "USD:EUR": 0.9 };

const providers: ProviderState[] = [
  { code: "vultr", enabled: true, avgDeliveryMinutes: 10 },
  { code: "contabo", enabled: true, avgDeliveryMinutes: 30 },
  { code: "ovh", enabled: true, avgDeliveryMinutes: 20 },
];

function plan(overrides: Partial<CandidatePlan> & Pick<CandidatePlan, "id" | "providerCode" | "locationId">): CandidatePlan {
  return {
    countryCode: "FR",
    vcpu: 4,
    ramGb: 8,
    diskGb: 75,
    windowsVersions: ["2022", "2025"],
    active: true,
    available: true,
    billingUnit: "monthly",
    costCurrency: "EUR",
    planCost: 10,
    windowsLicenseCost: 0,
    locationFee: 0,
    ...overrides,
  };
}

// Paris: one hourly plan and two monthly plans. Roubaix (FR): one monthly plan.
// Frankfurt (DE): one monthly plan that must never be used for a French order.
const vultrParis = plan({
  id: "vultr-par",
  providerCode: "vultr",
  locationId: "par",
  diskGb: 160,
  billingUnit: "hourly",
  costCurrency: "USD",
  planCost: 0.06,
  windowsLicenseCost: 0.024,
});
const ovhParis = plan({ id: "ovh-par", providerCode: "ovh", locationId: "par", vcpu: 6, ramGb: 12, diskGb: 100, planCost: 13 });
const contaboParis = plan({ id: "contabo-par", providerCode: "contabo", locationId: "par", planCost: 14.5, windowsVersions: ["2022"] });
const ovhRoubaix = plan({ id: "ovh-rbx", providerCode: "ovh", locationId: "rbx", planCost: 12 });
const contaboFrankfurt = plan({ id: "contabo-fra", providerCode: "contabo", locationId: "fra", countryCode: "DE", planCost: 5 });

const plans = [vultrParis, ovhParis, contaboParis, ovhRoubaix, contaboFrankfurt];
const request = { vcpu: 4, ramGb: 8, diskGb: 75, windowsVersion: "2022" };
const ids = (ranked: { plan: CandidatePlan }[]) => ranked.map((r) => r.plan.id);

describe("isCompatible", () => {
  it("requires every resource to be at least the request", () => {
    expect(isCompatible(ovhParis, request)).toBe(true);
    expect(isCompatible(ovhParis, { ...request, vcpu: 8 })).toBe(false);
    expect(isCompatible(ovhParis, { ...request, ramGb: 16 })).toBe(false);
    expect(isCompatible(ovhParis, { ...request, diskGb: 200 })).toBe(false);
  });

  it("requires the Windows version", () => {
    expect(isCompatible(contaboParis, { ...request, windowsVersion: "2025" })).toBe(false);
  });
});

describe("billingPriority", () => {
  it("allows only hourly providers under 30 days", () => {
    expect(billingPriority("hourly", 7)).toBe(0);
    expect(billingPriority("monthly", 7)).toBeNull();
    expect(billingPriority("monthly", 29)).toBeNull();
  });

  it("prefers monthly providers from 30 days", () => {
    expect(billingPriority("monthly", 30)).toBe(0);
    expect(billingPriority("hourly", 30)).toBe(1);
  });
});

describe("rankPlansInCity", () => {
  const base = { plans, providers, request, fx, locationId: "par" };

  it("puts monthly plans first for 30 days, cheapest first, hourly last", () => {
    // ovh 13 € < contabo 14.50 €; vultr 0.084 $ × 720 h × 0.9 = 54.43 €.
    expect(ids(rankPlansInCity({ ...base, durationDays: 30 }))).toEqual(["ovh-par", "contabo-par", "vultr-par"]);
  });

  it("returns the total cost for the duration in the compare currency", () => {
    const [first, , last] = rankPlansInCity({ ...base, durationDays: 30 });
    expect(first.cost).toBeCloseTo(13, 10);
    expect(last.cost).toBeCloseTo(0.084 * 720 * 0.9, 6);
  });

  it("keeps only hourly plans under 30 days", () => {
    expect(ids(rankPlansInCity({ ...base, durationDays: 7 }))).toEqual(["vultr-par"]);
  });

  it("returns nothing for a short rental in a city without an hourly provider", () => {
    expect(rankPlansInCity({ ...base, locationId: "rbx", durationDays: 7 })).toEqual([]);
  });

  it("skips plans without the requested Windows version", () => {
    expect(ids(rankPlansInCity({ ...base, durationDays: 30, request: { ...request, windowsVersion: "2025" } }))).toEqual([
      "ovh-par",
      "vultr-par",
    ]);
  });

  it("skips disabled providers, inactive plans and unavailable plans", () => {
    const disabledOvh = providers.map((p) => (p.code === "ovh" ? { ...p, enabled: false } : p));
    expect(ids(rankPlansInCity({ ...base, providers: disabledOvh, durationDays: 30 }))).toEqual(["contabo-par", "vultr-par"]);

    const withInactive = [{ ...contaboParis, active: false }, { ...ovhParis, available: false }, vultrParis];
    expect(ids(rankPlansInCity({ ...base, plans: withInactive, durationDays: 30 }))).toEqual(["vultr-par"]);
  });

  it("breaks cost ties with the observed delivery time", () => {
    const sameCost = [
      plan({ id: "a-contabo", providerCode: "contabo", locationId: "par", planCost: 10 }),
      plan({ id: "b-ovh", providerCode: "ovh", locationId: "par", planCost: 10 }),
    ];
    // ovh delivers in 20 min, contabo in 30 min.
    expect(ids(rankPlansInCity({ ...base, plans: sameCost, durationDays: 30 }))).toEqual(["b-ovh", "a-contabo"]);
  });

  it("returns nothing when no plan is big enough", () => {
    expect(rankPlansInCity({ ...base, request: { ...request, vcpu: 16 }, durationDays: 30 })).toEqual([]);
  });
});

describe("deliveryCandidates", () => {
  it("tries the same city, then the same country, never another country", () => {
    const order = ids(deliveryCandidates({ plans, providers, request, fx, durationDays: 30, locationId: "par", countryCode: "FR" }));
    expect(order).toEqual(["ovh-par", "contabo-par", "vultr-par", "ovh-rbx"]);
    expect(order).not.toContain("contabo-fra");
  });
});
