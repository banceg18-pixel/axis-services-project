import "server-only";
import Stripe from "stripe";
import type { PaymentEvent, PaymentMethod } from "@/domain/payment-events";
import { env } from "@/lib/env";
import { WebhookSignatureError, type PaymentProvider } from "./provider";

// Stripe Checkout, one-off payments (docs/RDPFLEX_SPEC.md §6).
// - Payment methods are dynamic (Dashboard settings): nothing is hard-coded,
//   so card is offered in EUR and USD, and crypto (USDC) appears in USD when
//   the account is eligible. Radar and 3D Secure are configured in Stripe.
// - The amount comes from the frozen quote; the order id travels in metadata.
// - Activated by PAYMENTS_MODE=stripe with STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET.

let client: Stripe | null = null;

function stripe(): Stripe {
  client ??= new Stripe(env().STRIPE_SECRET_KEY as string, { appInfo: { name: "RDPFlex" } });
  return client;
}

const idOf = (value: string | { id: string } | null | undefined): string | null =>
  typeof value === "string" ? value : (value?.id ?? null);

async function methodOf(paymentIntentId: string | null): Promise<PaymentMethod | null> {
  if (!paymentIntentId) return null;
  try {
    const intent = await stripe().paymentIntents.retrieve(paymentIntentId, { expand: ["latest_charge"] });
    const charge = intent.latest_charge as Stripe.Charge | null;
    const type = charge?.payment_method_details?.type ?? intent.payment_method_types[0];
    return type === "card" ? "card" : type === "crypto" ? "crypto" : type ? "other" : null;
  } catch {
    return null;
  }
}

async function checkoutEvent(event: Stripe.Event, kind: "checkout.completed" | "checkout.async_succeeded"): Promise<PaymentEvent> {
  const session = event.data.object as Stripe.Checkout.Session;
  const paymentIntentId = idOf(session.payment_intent);
  const base = {
    id: event.id,
    sessionId: session.id,
    orderId: session.metadata?.orderId ?? session.client_reference_id ?? null,
    paymentIntentId,
    method: await methodOf(paymentIntentId),
    amount: session.amount_total,
    currency: session.currency,
  };
  return kind === "checkout.completed"
    ? { kind, ...base, paid: session.payment_status === "paid" }
    : { kind, ...base };
}

/** Stripe event → normalized event (the six types listed in the spec; the rest is ignored). */
async function normalize(event: Stripe.Event): Promise<PaymentEvent> {
  switch (event.type) {
    case "checkout.session.completed":
      return checkoutEvent(event, "checkout.completed");
    case "checkout.session.async_payment_succeeded":
      return checkoutEvent(event, "checkout.async_succeeded");
    case "checkout.session.async_payment_failed":
    case "checkout.session.expired": {
      const session = event.data.object as Stripe.Checkout.Session;
      const orderId = session.metadata?.orderId ?? session.client_reference_id ?? null;
      return event.type === "checkout.session.expired"
        ? { kind: "checkout.expired", id: event.id, sessionId: session.id, orderId }
        : { kind: "checkout.async_failed", id: event.id, sessionId: session.id, orderId, reason: "async_payment_failed" };
    }
    case "charge.refunded": {
      const charge = event.data.object as Stripe.Charge;
      const paymentIntentId = idOf(charge.payment_intent);
      if (!paymentIntentId) return { kind: "ignored", id: event.id, type: event.type };
      return { kind: "charge.refunded", id: event.id, paymentIntentId, chargeId: charge.id, amountRefunded: charge.amount_refunded, amount: charge.amount };
    }
    case "charge.dispute.created": {
      const dispute = event.data.object as Stripe.Dispute;
      const paymentIntentId = idOf(dispute.payment_intent);
      if (!paymentIntentId) return { kind: "ignored", id: event.id, type: event.type };
      return { kind: "dispute.created", id: event.id, paymentIntentId, chargeId: idOf(dispute.charge), reason: dispute.reason };
    }
    default:
      return { kind: "ignored", id: event.id, type: event.type };
  }
}

export const stripePaymentProvider: PaymentProvider = {
  name: "stripe",

  async createCheckout(request) {
    const metadata: Record<string, string> = request.renewalId
      ? { kind: "renewal", orderId: request.orderId, reference: request.reference, renewalId: request.renewalId }
      : { kind: "order", orderId: request.orderId, reference: request.reference };
    const session = await stripe().checkout.sessions.create(
      {
        mode: "payment",
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: request.currency.toLowerCase(),
              unit_amount: request.amount,
              product_data: { name: request.productName, description: request.productDescription },
            },
          },
        ],
        customer_email: request.customerEmail,
        client_reference_id: request.orderId,
        metadata,
        payment_intent_data: { metadata },
        success_url: request.successUrl,
        cancel_url: request.cancelUrl,
        expires_at: Math.floor(request.expiresAt.getTime() / 1000),
        locale: "fr",
      },
      { idempotencyKey: request.idempotencyKey },
    );
    if (!session.url) throw new Error("Stripe returned no checkout URL");
    return { sessionId: session.id, url: session.url, expiresAt: new Date(session.expires_at * 1000) };
  },

  async expireCheckout(sessionId) {
    try {
      await stripe().checkout.sessions.expire(sessionId);
    } catch {
      // Already completed or expired.
    }
  },

  async refund(request) {
    const refund = await stripe().refunds.create(
      {
        payment_intent: request.paymentIntentId,
        amount: request.amount,
        reason: "requested_by_customer",
        metadata: { reason: request.reason.slice(0, 450) },
      },
      { idempotencyKey: request.idempotencyKey },
    );
    return { refundId: refund.id };
  },

  async parseWebhook(rawBody, signature) {
    let event: Stripe.Event;
    try {
      event = stripe().webhooks.constructEvent(rawBody, signature ?? "", env().STRIPE_WEBHOOK_SECRET as string);
    } catch {
      throw new WebhookSignatureError();
    }
    return { event: await normalize(event), payload: event };
  },
};
