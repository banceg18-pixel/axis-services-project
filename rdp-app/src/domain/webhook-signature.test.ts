import { describe, expect, it } from "vitest";
import { signWebhook, verifyWebhook } from "./webhook-signature";

const secret = "test-secret";
const body = JSON.stringify({ id: "evt_1", type: "checkout.session.completed" });

describe("webhook signature", () => {
  it("accepts a valid signature", () => {
    expect(verifyWebhook(body, signWebhook(body, secret, 1000), secret, 1000)).toBe(true);
  });

  it("rejects a tampered body", () => {
    expect(verifyWebhook(body.replace("evt_1", "evt_2"), signWebhook(body, secret, 1000), secret, 1000)).toBe(false);
  });

  it("rejects another secret", () => {
    expect(verifyWebhook(body, signWebhook(body, "other", 1000), secret, 1000)).toBe(false);
  });

  it("rejects an old signature (replay outside the tolerance)", () => {
    expect(verifyWebhook(body, signWebhook(body, secret, 1000), secret, 1000 + 301)).toBe(false);
  });

  it("rejects a missing or malformed header", () => {
    expect(verifyWebhook(body, null, secret)).toBe(false);
    expect(verifyWebhook(body, "garbage", secret)).toBe(false);
  });
});
