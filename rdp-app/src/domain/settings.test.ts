import { describe, expect, it } from "vitest";
import { defaultSettings, isSettingKey, parseSetting, resolveSettings } from "./settings";

describe("settings", () => {
  it("returns the defaults when nothing is stored", () => {
    expect(resolveSettings([])).toEqual(defaultSettings);
  });

  it("uses valid stored values", () => {
    const settings = resolveSettings([
      { key: "pricing.coefficient", value: 2 },
      { key: "lifecycle.reminderDays", value: [5, 1] },
    ]);
    expect(settings["pricing.coefficient"]).toBe(2);
    expect(settings["lifecycle.reminderDays"]).toEqual([5, 1]);
  });

  it("falls back to the default for an invalid stored value", () => {
    expect(parseSetting("pricing.coefficient", 0.5)).toBe(defaultSettings["pricing.coefficient"]);
    expect(parseSetting("pricing.minMargin", { EUR: -1, USD: 10 })).toEqual(defaultSettings["pricing.minMargin"]);
  });

  it("ignores unknown keys", () => {
    expect(resolveSettings([{ key: "unknown.key", value: 1 }])).toEqual(defaultSettings);
    expect(isSettingKey("unknown.key")).toBe(false);
    expect(isSettingKey("site.maintenance")).toBe(true);
  });
});
