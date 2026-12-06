import { beforeAll, describe, expect, it } from "vitest";
import { decryptSecret, encryptSecret } from "./crypto";

beforeAll(() => {
  process.env.DATA_ENCRYPTION_KEY = "0".repeat(63) + "1";
});

describe("secret encryption", () => {
  it("round-trips a secret", () => {
    const payload = encryptSecret("Pa$$w0rd-é");
    expect(payload.startsWith("v1:")).toBe(true);
    expect(payload).not.toContain("Pa$$w0rd");
    expect(decryptSecret(payload)).toBe("Pa$$w0rd-é");
  });

  it("uses a fresh IV every time", () => {
    expect(encryptSecret("same")).not.toBe(encryptSecret("same"));
  });

  it("rejects a tampered ciphertext", () => {
    const [scheme, iv, tag, data] = encryptSecret("secret").split(":");
    const flipped = Buffer.from(data, "base64");
    flipped[0] ^= 0xff;
    expect(() => decryptSecret([scheme, iv, tag, flipped.toString("base64")].join(":"))).toThrow();
  });

  it("rejects an unknown format", () => {
    expect(() => decryptSecret("plain-text")).toThrow("Unknown secret format");
  });

  it("refuses a malformed key", () => {
    const previous = process.env.DATA_ENCRYPTION_KEY;
    process.env.DATA_ENCRYPTION_KEY = "too-short";
    expect(() => encryptSecret("x")).toThrow("DATA_ENCRYPTION_KEY");
    process.env.DATA_ENCRYPTION_KEY = previous;
  });
});
