// Payment events (docs/RDPFLEX_SPEC.md §6), normalized from Stripe or from
// the simulated provider, and the decision of what each one changes. Pure
// logic: the server applies the plan in one database transaction.

import { canTransition, type OrderStatus } from "./order-state";

export type PaymentMethod = "card" | "crypto" | "other";

export type PaymentStatus = "pending" | "succeeded" | "failed" | "expired" | "refunded" | "partially_refunded" | "disputed";

type CheckoutFields = {
  /** Provider event id (idempotency key). */
  id: string;
  sessionId: string;
  orderId: string | null;
  paymentIntentId: string | null;
  method: PaymentMethod | null;
  /** Amount actually charged, minor units, when the provider reports it. */
  amount: number | null;
  currency: string | null;
};

export type PaymentEvent =
  | (CheckoutFields & { kind: "checkout.completed"; paid: boolean })
  | (CheckoutFields & { kind: "checkout.async_succeeded" })
  | { kind: "checkout.async_failed"; id: string; sessionId: string; orderId: string | null; reason: string | null }
  | { kind: "checkout.expired"; id: string; sessionId: string; orderId: string | null }
  | { kind: "charge.refunded"; id: string; paymentIntentId: string; chargeId: string | null; amountRefunded: number; amount: number }
  | { kind: "dispute.created"; id: string; paymentIntentId: string; chargeId: string | null; reason: string | null }
  | { kind: "ignored"; id: string; type: string };

export type PaymentSnapshot = { status: PaymentStatus; amount: number; currency: string };
export type OrderSnapshot = { status: OrderStatus };

export type RenewalStatus = "pending_payment" | "paid" | "applied" | "refunded" | "expired";
/** Present when the payment pays a renewal of a delivered RDP instead of a new order. */
export type RenewalSnapshot = { status: RenewalStatus };

export type PaymentNotification = "customer.order_received" | "admin.dispute" | "admin.payment_anomaly";

export type PaymentPlan = {
  payment?: {
    status?: PaymentStatus;
    paymentIntentId?: string | null;
    chargeId?: string | null;
    method?: PaymentMethod | null;
    refundedAmount?: number;
    failureReason?: string | null;
    disputed?: boolean;
  };
  orderTransition?: { from: OrderStatus; to: OrderStatus };
  /** New status of the renewal paid by this payment. */
  renewalStatus?: RenewalStatus;
  /** The renewal is paid: extend the server (and reactivate it if it was suspended for expiry). */
  applyRenewal: boolean;
  /** Entries added to the order timeline (server_events). */
  timeline: Array<{ type: string; message?: string }>;
  notify: PaymentNotification[];
  /** The order is paid: delivery can start (phase 4). */
  startProvisioning: boolean;
};

const empty = (): PaymentPlan => ({ timeline: [], notify: [], startProvisioning: false, applyRenewal: false });

function confirmPaid(
  event: CheckoutFields & { kind: string },
  order: OrderSnapshot,
  payment: PaymentSnapshot,
): PaymentPlan {
  const plan = empty();
  // Already handled (e.g. completed then async_succeeded both say "paid").
  if (payment.status === "succeeded") {
    plan.timeline.push({ type: "payment.already_confirmed" });
    return plan;
  }
  // Defense in depth: what was charged must be what was quoted.
  if (
    (event.amount !== null && event.amount !== payment.amount) ||
    (event.currency !== null && event.currency.toUpperCase() !== payment.currency.toUpperCase())
  ) {
    plan.timeline.push({
      type: "payment.amount_mismatch",
      message: `Expected ${payment.amount} ${payment.currency}, received ${event.amount} ${event.currency}`,
    });
    plan.notify.push("admin.payment_anomaly");
    return plan;
  }
  plan.payment = { status: "succeeded", paymentIntentId: event.paymentIntentId, method: event.method };
  if (order.status === "awaiting_payment") {
    plan.orderTransition = { from: "awaiting_payment", to: "paid" };
    plan.timeline.push({ type: "payment.succeeded" });
    plan.notify.push("customer.order_received");
    plan.startProvisioning = true;
  } else {
    // Money received for an order that is not waiting for it: an admin decides.
    plan.timeline.push({ type: "payment.unexpected_state", message: `Order was ${order.status}` });
    plan.notify.push("admin.payment_anomaly");
  }
  return plan;
}

/** Same checks as an order payment; a renewal never moves the order through the delivery states. */
function confirmRenewalPaid(event: CheckoutFields & { kind: string }, payment: PaymentSnapshot, renewal: RenewalSnapshot): PaymentPlan {
  const plan = empty();
  if (payment.status === "succeeded") {
    plan.timeline.push({ type: "payment.already_confirmed" });
    return plan;
  }
  if (
    (event.amount !== null && event.amount !== payment.amount) ||
    (event.currency !== null && event.currency.toUpperCase() !== payment.currency.toUpperCase())
  ) {
    plan.timeline.push({ type: "payment.amount_mismatch", message: `Expected ${payment.amount} ${payment.currency}, received ${event.amount} ${event.currency}` });
    plan.notify.push("admin.payment_anomaly");
    return plan;
  }
  plan.payment = { status: "succeeded", paymentIntentId: event.paymentIntentId, method: event.method };
  if (renewal.status === "pending_payment") {
    plan.renewalStatus = "paid";
    plan.applyRenewal = true;
    plan.timeline.push({ type: "renewal.paid" });
  } else {
    plan.timeline.push({ type: "payment.unexpected_state", message: `Renewal was ${renewal.status}` });
    plan.notify.push("admin.payment_anomaly");
  }
  return plan;
}

function planRenewalEvent(event: PaymentEvent, order: OrderSnapshot, payment: PaymentSnapshot, renewal: RenewalSnapshot): PaymentPlan {
  switch (event.kind) {
    case "checkout.completed": {
      if (event.paid) return confirmRenewalPaid(event, payment, renewal);
      const plan = empty();
      plan.payment = { paymentIntentId: event.paymentIntentId, method: event.method };
      plan.timeline.push({ type: "payment.processing" });
      return plan;
    }
    case "checkout.async_succeeded":
      return confirmRenewalPaid(event, payment, renewal);
    case "checkout.async_failed":
    case "checkout.expired": {
      const plan = empty();
      if (payment.status !== "pending") return plan;
      const failed = event.kind === "checkout.async_failed";
      plan.payment = { status: failed ? "failed" : "expired", failureReason: failed ? (event.reason ?? "async_payment_failed") : null };
      if (renewal.status === "pending_payment") plan.renewalStatus = "expired";
      plan.timeline.push({ type: failed ? "renewal.payment_failed" : "renewal.payment_expired" });
      return plan;
    }
    case "charge.refunded": {
      // Refunding a renewal never refunds the order itself.
      const plan = empty();
      const full = event.amountRefunded >= event.amount;
      plan.payment = { status: full ? "refunded" : "partially_refunded", refundedAmount: event.amountRefunded, chargeId: event.chargeId };
      if (full) plan.renewalStatus = "refunded";
      plan.timeline.push({ type: full ? "renewal.refunded" : "renewal.partially_refunded", message: `${event.amountRefunded}/${event.amount}` });
      return plan;
    }
    case "dispute.created": {
      const plan = empty();
      plan.payment = { status: "disputed", disputed: true, chargeId: event.chargeId };
      if (order.status === "active") plan.orderTransition = { from: "active", to: "suspended" };
      plan.timeline.push({ type: "payment.disputed", message: event.reason ?? undefined });
      plan.notify.push("admin.dispute");
      return plan;
    }
    case "ignored":
      return empty();
  }
}

export function planPaymentEvent(
  event: PaymentEvent,
  order: OrderSnapshot | null,
  payment: PaymentSnapshot | null,
  renewal: RenewalSnapshot | null = null,
): PaymentPlan {
  if (event.kind === "ignored") return empty();
  if (!order || !payment) {
    const plan = empty();
    plan.notify.push("admin.payment_anomaly");
    plan.timeline.push({ type: "payment.unknown_reference" });
    return plan;
  }
  if (renewal) return planRenewalEvent(event, order, payment, renewal);

  switch (event.kind) {
    case "checkout.completed": {
      if (event.paid) return confirmPaid(event, order, payment);
      // Asynchronous method (crypto): money not received yet, wait for async_succeeded.
      const plan = empty();
      plan.payment = { paymentIntentId: event.paymentIntentId, method: event.method };
      plan.timeline.push({ type: "payment.processing" });
      return plan;
    }
    case "checkout.async_succeeded":
      return confirmPaid(event, order, payment);
    case "checkout.async_failed":
    case "checkout.expired": {
      const plan = empty();
      if (payment.status !== "pending") return plan;
      const failed = event.kind === "checkout.async_failed";
      plan.payment = { status: failed ? "failed" : "expired", failureReason: failed ? (event.reason ?? "async_payment_failed") : null };
      if (order.status === "awaiting_payment") plan.orderTransition = { from: "awaiting_payment", to: "quoted" };
      plan.timeline.push({ type: failed ? "payment.failed" : "payment.expired" });
      return plan;
    }
    case "charge.refunded": {
      const plan = empty();
      const full = event.amountRefunded >= event.amount;
      plan.payment = { status: full ? "refunded" : "partially_refunded", refundedAmount: event.amountRefunded, chargeId: event.chargeId };
      if (full && canTransition(order.status, "refunded")) plan.orderTransition = { from: order.status, to: "refunded" };
      plan.timeline.push({ type: full ? "payment.refunded" : "payment.partially_refunded", message: `${event.amountRefunded}/${event.amount}` });
      return plan;
    }
    case "dispute.created": {
      const plan = empty();
      plan.payment = { status: "disputed", disputed: true, chargeId: event.chargeId };
      // An open dispute suspends the RDP; before delivery, phase 4 refuses to deliver a disputed order.
      if (order.status === "active") plan.orderTransition = { from: "active", to: "suspended" };
      plan.timeline.push({ type: "payment.disputed", message: event.reason ?? undefined });
      plan.notify.push("admin.dispute");
      return plan;
    }
  }
}
