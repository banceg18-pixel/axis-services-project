import { describe, expect, it } from "vitest";
import { planPaymentEvent, type PaymentEvent, type PaymentSnapshot } from "./payment-events";

const pending: PaymentSnapshot = { status: "pending", amount: 2299, currency: "EUR" };
const awaiting = { status: "awaiting_payment" as const };

const completed = (over: Partial<Extract<PaymentEvent, { kind: "checkout.completed" }>> = {}): PaymentEvent => ({
  kind: "checkout.completed",
  id: "evt_1",
  sessionId: "cs_1",
  orderId: "o1",
  paymentIntentId: "pi_1",
  method: "card",
  amount: 2299,
  currency: "eur",
  paid: true,
  ...over,
});

describe("planPaymentEvent — checkout", () => {
  it("moves a paid checkout to paid and starts delivery", () => {
    const plan = planPaymentEvent(completed(), awaiting, pending);
    expect(plan.orderTransition).toEqual({ from: "awaiting_payment", to: "paid" });
    expect(plan.payment).toMatchObject({ status: "succeeded", method: "card", paymentIntentId: "pi_1" });
    expect(plan.startProvisioning).toBe(true);
    expect(plan.notify).toEqual(["customer.order_received"]);
  });

  it("waits for confirmation when an asynchronous method (crypto) is not paid yet", () => {
    const plan = planPaymentEvent(completed({ paid: false, method: "crypto" }), awaiting, pending);
    expect(plan.orderTransition).toBeUndefined();
    expect(plan.startProvisioning).toBe(false);
    expect(plan.payment).toMatchObject({ method: "crypto" });
    expect(plan.payment?.status).toBeUndefined();
  });

  it("confirms the crypto payment on async success", () => {
    const event = { ...completed({ method: "crypto" }), kind: "checkout.async_succeeded" } as PaymentEvent;
    const plan = planPaymentEvent(event, awaiting, pending);
    expect(plan.orderTransition).toEqual({ from: "awaiting_payment", to: "paid" });
  });

  it("never pays twice: a second confirmation is only recorded", () => {
    const plan = planPaymentEvent(completed(), { status: "paid" }, { ...pending, status: "succeeded" });
    expect(plan.orderTransition).toBeUndefined();
    expect(plan.startProvisioning).toBe(false);
    expect(plan.timeline[0].type).toBe("payment.already_confirmed");
  });

  it("refuses an amount that differs from the frozen quote", () => {
    const plan = planPaymentEvent(completed({ amount: 99 }), awaiting, pending);
    expect(plan.orderTransition).toBeUndefined();
    expect(plan.startProvisioning).toBe(false);
    expect(plan.notify).toEqual(["admin.payment_anomaly"]);
  });

  it("refuses a different currency", () => {
    const plan = planPaymentEvent(completed({ currency: "usd" }), awaiting, pending);
    expect(plan.startProvisioning).toBe(false);
  });

  it("alerts an admin when money arrives for an order that is not waiting for it", () => {
    const plan = planPaymentEvent(completed(), { status: "quoted" }, pending);
    expect(plan.orderTransition).toBeUndefined();
    expect(plan.payment?.status).toBe("succeeded");
    expect(plan.notify).toEqual(["admin.payment_anomaly"]);
  });

  it("lets the customer pay again after a failed or expired session", () => {
    const failed = planPaymentEvent({ kind: "checkout.async_failed", id: "e", sessionId: "cs_1", orderId: "o1", reason: null }, awaiting, pending);
    expect(failed.orderTransition).toEqual({ from: "awaiting_payment", to: "quoted" });
    expect(failed.payment?.status).toBe("failed");
    const expired = planPaymentEvent({ kind: "checkout.expired", id: "e", sessionId: "cs_1", orderId: "o1" }, awaiting, pending);
    expect(expired.payment?.status).toBe("expired");
    expect(expired.orderTransition).toEqual({ from: "awaiting_payment", to: "quoted" });
  });

  it("ignores the expiry of a session that was already paid", () => {
    const plan = planPaymentEvent({ kind: "checkout.expired", id: "e", sessionId: "cs_1", orderId: "o1" }, { status: "paid" }, { ...pending, status: "succeeded" });
    expect(plan.payment).toBeUndefined();
    expect(plan.orderTransition).toBeUndefined();
  });

  it("flags events for unknown orders", () => {
    expect(planPaymentEvent(completed(), null, null).notify).toEqual(["admin.payment_anomaly"]);
  });
});

describe("planPaymentEvent — refunds and disputes", () => {
  const succeeded: PaymentSnapshot = { ...pending, status: "succeeded" };

  it("marks a full refund and moves the order to refunded", () => {
    const plan = planPaymentEvent(
      { kind: "charge.refunded", id: "e", paymentIntentId: "pi_1", chargeId: "ch_1", amountRefunded: 2299, amount: 2299 },
      { status: "failed" },
      succeeded,
    );
    expect(plan.payment).toMatchObject({ status: "refunded", refundedAmount: 2299 });
    expect(plan.orderTransition).toEqual({ from: "failed", to: "refunded" });
  });

  it("keeps the order on a partial refund", () => {
    const plan = planPaymentEvent(
      { kind: "charge.refunded", id: "e", paymentIntentId: "pi_1", chargeId: "ch_1", amountRefunded: 1000, amount: 2299 },
      { status: "active" },
      succeeded,
    );
    expect(plan.payment?.status).toBe("partially_refunded");
    expect(plan.orderTransition).toBeUndefined();
  });

  it("suspends an active RDP on a dispute and alerts the admin", () => {
    const plan = planPaymentEvent({ kind: "dispute.created", id: "e", paymentIntentId: "pi_1", chargeId: "ch_1", reason: "fraudulent" }, { status: "active" }, succeeded);
    expect(plan.orderTransition).toEqual({ from: "active", to: "suspended" });
    expect(plan.payment).toMatchObject({ status: "disputed", disputed: true });
    expect(plan.notify).toEqual(["admin.dispute"]);
  });

  it("flags a dispute before delivery without an invalid transition", () => {
    const plan = planPaymentEvent({ kind: "dispute.created", id: "e", paymentIntentId: "pi_1", chargeId: null, reason: null }, { status: "paid" }, succeeded);
    expect(plan.orderTransition).toBeUndefined();
    expect(plan.payment?.status).toBe("disputed");
  });
});

describe("planPaymentEvent — renewals", () => {
  const active = { status: "active" as const };
  const suspended = { status: "suspended" as const };
  const renewal = { status: "pending_payment" as const };

  it("extends the RDP when the renewal is paid, without touching the order status", () => {
    const plan = planPaymentEvent(completed(), suspended, pending, renewal);
    expect(plan.payment).toMatchObject({ status: "succeeded", method: "card" });
    expect(plan.renewalStatus).toBe("paid");
    expect(plan.applyRenewal).toBe(true);
    expect(plan.orderTransition).toBeUndefined();
    expect(plan.startProvisioning).toBe(false);
  });

  it("never applies the same renewal twice", () => {
    expect(planPaymentEvent(completed(), active, { ...pending, status: "succeeded" }, { status: "applied" }).applyRenewal).toBe(false);
    const late = planPaymentEvent(completed(), active, pending, { status: "expired" });
    expect(late.applyRenewal).toBe(false);
    expect(late.notify).toEqual(["admin.payment_anomaly"]);
  });

  it("refuses a renewal paid with another amount", () => {
    const plan = planPaymentEvent(completed({ amount: 100 }), active, pending, renewal);
    expect(plan.applyRenewal).toBe(false);
    expect(plan.notify).toEqual(["admin.payment_anomaly"]);
  });

  it("expires the renewal with its payment page", () => {
    const plan = planPaymentEvent({ kind: "checkout.expired", id: "evt_x", sessionId: "cs_1", orderId: "o1" }, active, pending, renewal);
    expect(plan.payment?.status).toBe("expired");
    expect(plan.renewalStatus).toBe("expired");
    expect(plan.orderTransition).toBeUndefined();
  });

  it("refunds the renewal only, never the whole order", () => {
    const plan = planPaymentEvent(
      { kind: "charge.refunded", id: "evt_r", paymentIntentId: "pi_1", chargeId: "ch_1", amountRefunded: 2299, amount: 2299 },
      active,
      { ...pending, status: "succeeded" },
      { status: "applied" },
    );
    expect(plan.renewalStatus).toBe("refunded");
    expect(plan.orderTransition).toBeUndefined();
  });

  it("suspends the RDP on a dispute of a renewal payment", () => {
    const plan = planPaymentEvent(
      { kind: "dispute.created", id: "evt_d", paymentIntentId: "pi_1", chargeId: "ch_1", reason: "fraudulent" },
      active,
      { ...pending, status: "succeeded" },
      { status: "applied" },
    );
    expect(plan.orderTransition).toEqual({ from: "active", to: "suspended" });
    expect(plan.notify).toEqual(["admin.dispute"]);
  });
});
