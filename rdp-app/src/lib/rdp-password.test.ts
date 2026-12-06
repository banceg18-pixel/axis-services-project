import { describe, expect, it } from "vitest";
import { generateRdpPassword } from "./rdp-password";

describe("generateRdpPassword", () => {
  it("meets the four Windows complexity categories", () => {
    for (let i = 0; i < 200; i++) {
      const password = generateRdpPassword();
      expect(password).toHaveLength(20);
      expect(password).toMatch(/[A-Z]/);
      expect(password).toMatch(/[a-z]/);
      expect(password).toMatch(/[0-9]/);
      expect(password).toMatch(/[!#$*+\-=?@_]/);
      expect(password).not.toMatch(/["'\\^%&<>| `]/);
    }
  });

  it("is unique", () => {
    const set = new Set(Array.from({ length: 500 }, () => generateRdpPassword()));
    expect(set.size).toBe(500);
  });

  it("refuses short passwords", () => {
    expect(() => generateRdpPassword(8)).toThrow();
  });
});
