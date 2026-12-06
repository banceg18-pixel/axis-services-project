import { describe, expect, it } from "vitest";
import { funnelHref, normalizeServerName, orderReference, parseFunnelParams, resolveStep } from "./funnel";

describe("parseFunnelParams", () => {
  it("reads door A (offer)", () => {
    expect(parseFunnelParams({ offre: "basique", ville: "paris", duree: "30", devise: "USD", etape: "duree" })).toEqual({
      mode: "offer",
      offerSlug: "basique",
      custom: {},
      windowsVersion: undefined,
      citySlug: "paris",
      durationDays: 30,
      currency: "USD",
      step: "duree",
    });
  });

  it("reads door B (free configuration)", () => {
    const state = parseFunnelParams({ config: "libre", cpu: "6", ram: "12", disque: "100", windows: "2025" });
    expect(state.mode).toBe("custom");
    expect(state.custom).toEqual({ vcpu: 6, ramGb: 12, diskGb: 100 });
    expect(state.windowsVersion).toBe("2025");
  });

  it("ignores malformed or hostile values", () => {
    const state = parseFunnelParams({ offre: "../admin", duree: "-3", devise: "BTC", etape: "paiement", cpu: "abc", ville: "Paris!" });
    expect(state).toEqual({ mode: null, offerSlug: undefined, custom: {}, windowsVersion: undefined, citySlug: undefined, durationDays: undefined, currency: undefined, step: undefined });
  });
});

describe("funnelHref", () => {
  it("round-trips the state through the URL", () => {
    const state = parseFunnelParams({ config: "libre", cpu: "4", ram: "8", disque: "75", windows: "2022", ville: "paris", duree: "7" });
    const href = funnelHref(state, { step: "compte" });
    expect(href).toBe("/commander?config=libre&cpu=4&ram=8&disque=75&windows=2022&ville=paris&duree=7&etape=compte");
    const again = parseFunnelParams(Object.fromEntries(new URLSearchParams(href.split("?")[1])));
    expect(again).toEqual({ ...state, step: "compte" });
  });
});

describe("resolveStep", () => {
  const none = { configuration: false, ville: false, duree: false };
  const all = { configuration: true, ville: true, duree: true };

  it("starts at the first incomplete step", () => {
    expect(resolveStep(undefined, none)).toBe("configuration");
    expect(resolveStep(undefined, { configuration: true, ville: false, duree: false })).toBe("ville");
    expect(resolveStep(undefined, all)).toBe("compte");
  });

  it("allows going back to an earlier step", () => {
    expect(resolveStep("configuration", all)).toBe("configuration");
  });

  it("never skips an incomplete step", () => {
    expect(resolveStep("compte", { configuration: true, ville: false, duree: false })).toBe("ville");
  });
});

describe("normalizeServerName", () => {
  it("accepts an empty name (optional field)", () => {
    expect(normalizeServerName("  ")).toEqual({ ok: true, value: null });
  });

  it("uppercases a valid Windows computer name", () => {
    expect(normalizeServerName("compta-01")).toEqual({ ok: true, value: "COMPTA-01" });
  });

  it.each(["trop-long-nom-de-machine", "nom avec espace", "1234", "-debut", "fin-", "accentué"])("rejects %s", (name) => {
    expect(normalizeServerName(name).ok).toBe(false);
  });
});

describe("orderReference", () => {
  it("builds RDP- followed by 6 unambiguous characters", () => {
    let i = 0;
    const ref = orderReference(() => i++ % 32);
    expect(ref).toBe("RDP-ABCDEF");
    expect(orderReference(() => 0)).toMatch(/^RDP-[A-HJ-NP-Z2-9]{6}$/);
  });
});
