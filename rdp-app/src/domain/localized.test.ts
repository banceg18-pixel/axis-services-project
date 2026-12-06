import { describe, expect, it } from "vitest";
import { countryFlag, countryName, localize } from "./localized";

describe("localize", () => {
  it("returns the requested language and falls back to French", () => {
    const text = { fr: "Recommandé", en: "Recommended" };
    expect(localize(text, "fr")).toBe("Recommandé");
    expect(localize(text, "en")).toBe("Recommended");
    expect(localize({ fr: "Francfort" }, "en")).toBe("Francfort");
  });

  it("returns an empty string for malformed values", () => {
    expect(localize(null)).toBe("");
    expect(localize("Paris")).toBe("");
  });
});

describe("countries", () => {
  it("localizes country names from the ISO code", () => {
    expect(countryName("DE", "fr")).toBe("Allemagne");
    expect(countryName("de", "en")).toBe("Germany");
  });

  it("builds flag emojis", () => {
    expect(countryFlag("FR")).toBe("🇫🇷");
    expect(countryFlag("x")).toBe("");
  });
});
