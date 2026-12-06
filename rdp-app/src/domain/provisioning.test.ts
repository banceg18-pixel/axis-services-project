import { describe, expect, it } from "vitest";
import { buildRdpFile, deliveryStepIndex, isAttemptTimedOut, serviceEnd, windowsHostname } from "./provisioning";

describe("windowsHostname", () => {
  it("uses the customer's RDP name, uppercased and cleaned", () => {
    expect(windowsHostname("mon serveur été", "RDP-AB12CD")).toBe("MON-SERVEUR-ETE");
    expect(windowsHostname("e2e-test", "RDP-AB12CD")).toBe("E2E-TEST");
  });

  it("keeps 15 characters at most, without a trailing hyphen", () => {
    expect(windowsHostname("abcdefghijklmn-opq", "RDP-AB12CD")).toBe("ABCDEFGHIJKLMN");
    expect(windowsHostname("a".repeat(30), "RDP-AB12CD")).toHaveLength(15);
  });

  it("falls back to the order reference", () => {
    expect(windowsHostname(null, "RDP-AB12CD")).toBe("RDP-AB12CD");
    expect(windowsHostname("---", "RDP-AB12CD")).toBe("RDP-AB12CD");
    // A name made only of digits is not a valid Windows computer name.
    expect(windowsHostname("12345", "RDP-AB12CD")).toBe("RDP-AB12CD");
  });
});

describe("delivery timing", () => {
  const start = new Date("2026-10-06T10:00:00Z");

  it("times out an attempt after the maximum delivery delay", () => {
    expect(isAttemptTimedOut(start, new Date("2026-10-06T10:45:00Z"), 45)).toBe(false);
    expect(isAttemptTimedOut(start, new Date("2026-10-06T10:45:01Z"), 45)).toBe(true);
  });

  it("starts the rental at delivery", () => {
    expect(serviceEnd(start, 30).toISOString()).toBe("2026-11-05T10:00:00.000Z");
    expect(serviceEnd(start, 1).toISOString()).toBe("2026-10-07T10:00:00.000Z");
  });

  it("maps order statuses to the customer's delivery steps", () => {
    expect(deliveryStepIndex("paid")).toBe(0);
    expect(deliveryStepIndex("provisioning")).toBe(1);
    expect(deliveryStepIndex("verifying")).toBe(3);
    expect(deliveryStepIndex("active")).toBe(4);
    expect(deliveryStepIndex("quoted")).toBeNull();
    expect(deliveryStepIndex("failed")).toBeNull();
  });
});

describe("buildRdpFile", () => {
  it("prefills the address and the user, never a password", () => {
    const file = buildRdpFile({ host: "203.0.113.10", port: 3389, username: "Administrator" });
    expect(file).toContain("full address:s:203.0.113.10\r\n");
    expect(file).toContain("username:s:Administrator\r\n");
    expect(file).not.toMatch(/password/i);
  });

  it("adds the port when it is not the default one", () => {
    expect(buildRdpFile({ host: "203.0.113.10", port: 3390, username: "admin" })).toContain("full address:s:203.0.113.10:3390");
  });
});
