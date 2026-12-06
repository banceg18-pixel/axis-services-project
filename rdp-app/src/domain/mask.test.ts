import { describe, expect, it } from "vitest";
import { MASK, maskSecrets, maskUrl } from "./mask";

describe("maskSecrets", () => {
  it("masks passwords, tokens and first-boot scripts at any depth", () => {
    const masked = maskSecrets({
      label: "RDP-AB12CD",
      default_password: "S3cret!",
      user_data: "base64script",
      nested: { rootPassword: 42, items: [{ apiKey: "k", region: "fra" }] },
      headers: { Authorization: "Bearer abc", "X-Ovh-Consumer": "ck", "x-request-id": "id" },
    });
    expect(masked).toEqual({
      label: "RDP-AB12CD",
      default_password: MASK,
      user_data: MASK,
      nested: { rootPassword: MASK, items: [{ apiKey: MASK, region: "fra" }] },
      headers: { Authorization: MASK, "X-Ovh-Consumer": MASK, "x-request-id": "id" },
    });
  });

  it("keeps empty values readable", () => {
    expect(maskSecrets({ password: null, token: "" })).toEqual({ password: null, token: "" });
  });

  it("masks secrets in query strings", () => {
    expect(maskUrl("https://api.example.test/v1?token=abc&page=2")).toBe(`https://api.example.test/v1?token=${encodeURIComponent(MASK)}&page=2`);
  });
});
