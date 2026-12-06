import { describe, expect, it } from "vitest";
import {
  fieldErrors,
  formToObject,
  offerFormSchema,
  planFormSchema,
  priceOverrideFormSchema,
  settingsFormSchema,
} from "./catalog-forms";

function form(entries: Array<[string, string]>): FormData {
  const fd = new FormData();
  for (const [k, v] of entries) fd.append(k, v);
  return fd;
}

describe("formToObject", () => {
  it("groups repeated keys into arrays", () => {
    expect(formToObject(form([["a", "1"], ["v", "2022"], ["v", "2025"]]))).toEqual({ a: "1", v: ["2022", "2025"] });
  });
});

describe("offerFormSchema", () => {
  const valid = {
    slug: "basique",
    name_fr: "Basique",
    name_en: "",
    description_fr: "Pour la bureautique.",
    minVcpu: "4",
    minRamGb: "8",
    minDiskGb: "75",
    highlighted: "on",
    sortOrder: "0",
  };

  it("parses numbers, checkboxes and empty optional texts", () => {
    const parsed = offerFormSchema.parse(valid);
    expect(parsed).toMatchObject({ minVcpu: 4, highlighted: true, active: false, name_en: undefined });
  });

  it("rejects an invalid slug with a French message", () => {
    const result = offerFormSchema.safeParse({ ...valid, slug: "Mon Offre" });
    expect(result.success).toBe(false);
    if (!result.success) expect(fieldErrors(result.error).slug).toMatch(/minuscules/);
  });
});

describe("planFormSchema", () => {
  const valid = {
    providerCode: "contabo",
    planCode: "cloud-vps-10",
    regionCode: "EU",
    locationId: "loc1",
    vcpu: "4",
    ramGb: "8",
    diskGb: "75",
    billingUnit: "monthly",
    costCurrency: "EUR",
    planCost: "4,50",
    windowsLicenseCost: "10",
    locationFee: "0",
    windowsVersions: ["2022", "2025"],
    active: "on",
  };

  it("accepts French decimal commas", () => {
    expect(planFormSchema.parse(valid).planCost).toBe(4.5);
  });

  it("requires at least one Windows version", () => {
    const result = planFormSchema.safeParse({ ...valid, windowsVersions: undefined });
    expect(result.success).toBe(false);
  });
});

describe("priceOverrideFormSchema", () => {
  it("stores the amount in minor units", () => {
    const parsed = priceOverrideFormSchema.parse({ offerId: "o", locationId: "l", durationId: "d", currency: "EUR", amount: "24,99" });
    expect(parsed.amount).toBe(2499);
  });
});

describe("settingsFormSchema", () => {
  const valid = {
    coefficient: "1,6",
    minMarginEUR: "4",
    minMarginUSD: "4,5",
    feePercent: "3",
    feeFixedEUR: "0,30",
    feeFixedUSD: "0,35",
    marginAlertPercent: "25",
    defaultCurrency: "EUR",
    quoteValidityMinutes: "30",
    gracePeriodDays: "3",
    reminderDays: "1, 7, 3",
    maxDeliveryMinutes: "45",
    maxAttempts: "3",
    lowBalanceAlert: "50",
    sellerName: "RDPFlex",
    sellerAddress: "",
    sellerRegistration: "",
    sellerVat: "",
    newAccountMaxActive: "2",
    newAccountAgeDays: "7",
  };

  it("converts the form into typed setting values", () => {
    const values = settingsFormSchema.parse(valid);
    expect(values["pricing.minMargin"]).toEqual({ EUR: 400, USD: 450 });
    expect(values["pricing.paymentFee"]).toEqual({ percent: 3, fixed: { EUR: 30, USD: 35 } });
    expect(values["lifecycle.reminderDays"]).toEqual([7, 3, 1]);
    expect(values["site.maintenance"]).toBe(false);
  });

  it("rejects a malformed reminder list", () => {
    expect(settingsFormSchema.safeParse({ ...valid, reminderDays: "7; 3" }).success).toBe(false);
  });
});
