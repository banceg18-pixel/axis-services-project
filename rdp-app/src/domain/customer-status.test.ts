import { describe, expect, it } from "vitest";
import { ORDER_STATUSES } from "./order-state";
import { canRenew, canUseAccess, CUSTOMER_TONE, customerStatus, isCurrentRdp } from "./customer-status";

describe("customer status", () => {
  it("maps every order status to a customer status with a tone", () => {
    for (const status of ORDER_STATUSES) expect(CUSTOMER_TONE[customerStatus(status)]).toBeDefined();
  });

  it("hides the delivery steps behind one status", () => {
    expect(new Set(["paid", "provisioning", "configuring", "verifying"].map((s) => customerStatus(s as never)))).toEqual(new Set(["delivering"]));
  });

  it("only gives access to a running server", () => {
    expect(canUseAccess("active")).toBe(true);
    expect(canUseAccess("suspended")).toBe(false);
    expect(canUseAccess("verifying")).toBe(false);
  });

  it("allows renewal until deletion, never during a dispute", () => {
    expect(canRenew("active", false)).toBe(true);
    expect(canRenew("suspended", false)).toBe(true);
    expect(canRenew("deleted", false)).toBe(false);
    expect(canRenew("active", true)).toBe(false);
  });

  it("lists delivering, active and suspended RDPs as current", () => {
    expect(isCurrentRdp("provisioning")).toBe(true);
    expect(isCurrentRdp("suspended")).toBe(true);
    expect(isCurrentRdp("deleted")).toBe(false);
    expect(isCurrentRdp("quoted")).toBe(false);
  });
});
