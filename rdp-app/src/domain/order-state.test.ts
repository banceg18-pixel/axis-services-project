import { describe, expect, it } from "vitest";
import {
  InvalidTransitionError,
  ORDER_STATUSES,
  ORDER_TRANSITIONS,
  assertTransition,
  canTransition,
  isTerminal,
  type OrderStatus,
} from "./order-state";

describe("order state machine", () => {
  it("follows the nominal path from draft to active", () => {
    const path: OrderStatus[] = ["draft", "quoted", "awaiting_payment", "paid", "provisioning", "configuring", "verifying", "active"];
    for (let i = 1; i < path.length; i++) expect(canTransition(path[i - 1], path[i])).toBe(true);
  });

  it("handles expiry, suspension, deletion and refunds", () => {
    expect(canTransition("active", "suspended")).toBe(true);
    expect(canTransition("suspended", "active")).toBe(true);
    expect(canTransition("suspended", "deleted")).toBe(true);
    expect(canTransition("failed", "refunded")).toBe(true);
    expect(canTransition("paid", "refunded")).toBe(true);
    // No provider can deliver the configuration at all.
    expect(canTransition("paid", "failed")).toBe(true);
    // Refund during the delivery (admin decision or dispute).
    expect(canTransition("provisioning", "refunded")).toBe(true);
    expect(canTransition("verifying", "refunded")).toBe(true);
  });

  it("lets a failed provider fall back to the next one", () => {
    expect(canTransition("configuring", "provisioning")).toBe(true);
    expect(canTransition("verifying", "provisioning")).toBe(true);
  });

  it("lets an expired payment session be paid again", () => {
    expect(canTransition("awaiting_payment", "quoted")).toBe(true);
  });

  it("forbids skipping payment or delivery steps", () => {
    expect(canTransition("quoted", "paid")).toBe(false);
    expect(canTransition("paid", "active")).toBe(false);
    expect(canTransition("draft", "awaiting_payment")).toBe(false);
    expect(() => assertTransition("quoted", "provisioning")).toThrow(InvalidTransitionError);
  });

  it("never leaves a deleted or refunded order alive again", () => {
    expect(canTransition("deleted", "active")).toBe(false);
    expect(isTerminal("refunded")).toBe(true);
    expect(isTerminal("active")).toBe(false);
  });

  it("only references known statuses", () => {
    for (const status of ORDER_STATUSES) {
      for (const next of ORDER_TRANSITIONS[status]) expect(ORDER_STATUSES).toContain(next);
    }
  });
});
