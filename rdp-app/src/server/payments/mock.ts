import "server-only";
import { createHmac, randomBytes } from "node:crypto";
import { z } from "zod";
import type { PaymentEvent } from "@/domain/payment-events";
import { verifyWebhook } from "@/domain/webhook-signature";
import { prisma } from "@/lib/db";
import { appUrl, env } from "@/lib/env";
import { processPaymentEvent } from "./events";
import { WebhookSignatureError, type PaymentProvider } from "./provider";

// Simulated payment provider (PAYMENTS_MODE=mock, refused in production).
// It mimics Stripe: a hosted payment page (/paiement-simule/[session]),
// signed webhooks, asynchronous crypto confirmation, refunds. Every event
// goes through the same processing as Stripe's, so switching to Stripe is
// a configuration change only.

export const randomId = (prefix: string) => `${prefix}_${randomBytes(12).toString("hex")}`;

/** Signing secret of the simulated webhooks, derived from AUTH_SECRET. */
export function mockWebhookSecret(): string {
  return createHmac("sha256", env().AUTH_SECRET).update("rdpflex-mock-payment-webhooks").digest("hex");
}

const id = z.string().min(1).max(200);
const nullableId = id.nullable();
const checkout = {
  id,
  sessionId: id,
  orderId: nullableId,
  paymentIntentId: nullableId,
  method: z.enum(["card", "crypto", "other"]).nullable(),
  amount: z.number().int().nullable(),
  currency: z.string().nullable(),
};

/** Shape of the simulated webhook body (the normalized event itself). */
export const mockEventSchema: z.ZodType<PaymentEvent> = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("checkout.completed"), paid: z.boolean(), ...checkout }),
  z.object({ kind: z.literal("checkout.async_succeeded"), ...checkout }),
  z.object({ kind: z.literal("checkout.async_failed"), id, sessionId: id, orderId: nullableId, reason: z.string().nullable() }),
  z.object({ kind: z.literal("checkout.expired"), id, sessionId: id, orderId: nullableId }),
  z.object({ kind: z.literal("charge.refunded"), id, paymentIntentId: id, chargeId: nullableId, amountRefunded: z.number().int(), amount: z.number().int() }),
  z.object({ kind: z.literal("dispute.created"), id, paymentIntentId: id, chargeId: nullableId, reason: z.string().nullable() }),
  z.object({ kind: z.literal("ignored"), id, type: z.string() }),
]);

export const mockPaymentProvider: PaymentProvider = {
  name: "mock",

  async createCheckout(request) {
    const sessionId = randomId("mock_cs");
    return { sessionId, url: appUrl(`/paiement-simule/${sessionId}`), expiresAt: request.expiresAt };
  },

  async expireCheckout() {
    // Nothing to close: the simulated page checks the payment row.
  },

  async refund(request) {
    const payment = await prisma.payment.findFirst({ where: { provider: "mock", paymentIntentId: request.paymentIntentId } });
    if (!payment) throw new Error("Unknown simulated payment");
    const remaining = payment.amount - payment.refundedAmount;
    const amount = Math.min(request.amount ?? remaining, remaining);
    const refundId = randomId("mock_re");
    // Stripe would send charge.refunded a moment later; the simulation sends it now.
    await processPaymentEvent(
      "mock",
      {
        kind: "charge.refunded",
        id: randomId("mock_evt"),
        paymentIntentId: request.paymentIntentId,
        chargeId: payment.chargeId,
        amountRefunded: payment.refundedAmount + amount,
        amount: payment.amount,
      },
      { simulated: true, refundId, reason: request.reason },
    );
    return { refundId };
  },

  async parseWebhook(rawBody, signature) {
    if (!verifyWebhook(rawBody, signature, mockWebhookSecret())) throw new WebhookSignatureError();
    const payload: unknown = JSON.parse(rawBody);
    return { event: mockEventSchema.parse(payload), payload };
  },
};
