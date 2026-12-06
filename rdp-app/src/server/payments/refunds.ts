import "server-only";
import { prisma } from "@/lib/db";
import { recordOrderEvent, type EventActor } from "@/server/order-state";
import { getPaymentProvider } from "./index";

// Refunds (docs/RDPFLEX_SPEC.md §6, point 6): requested from the provider
// that took the payment; the order and payment statuses are updated when the
// provider confirms (charge.refunded webhook), like every other event.

export class RefundError extends Error {}

export async function refundOrder(input: {
  orderId: string;
  reason: string;
  actor: EventActor;
  /** Minor units; full remaining amount when omitted. */
  amount?: number;
}): Promise<{ refundId: string }> {
  const payment = await prisma.payment.findFirst({
    where: { orderId: input.orderId, status: { in: ["succeeded", "partially_refunded", "disputed"] }, paymentIntentId: { not: null } },
    orderBy: { createdAt: "desc" },
  });
  if (!payment?.paymentIntentId) throw new RefundError("No refundable payment for this order");
  const remaining = payment.amount - payment.refundedAmount;
  if (remaining <= 0) throw new RefundError("Already fully refunded");
  if (input.amount !== undefined && (input.amount <= 0 || input.amount > remaining)) throw new RefundError("Invalid refund amount");

  await recordOrderEvent(prisma, {
    orderId: input.orderId,
    type: "payment.refund_requested",
    message: input.reason,
    actor: input.actor,
    data: { paymentId: payment.id, amount: input.amount ?? remaining },
  });

  return getPaymentProvider(payment.provider).refund({
    paymentIntentId: payment.paymentIntentId,
    amount: input.amount,
    reason: input.reason,
    // Stable for the same request: a double click cannot refund twice.
    idempotencyKey: `refund_${payment.id}_${payment.refundedAmount}_${input.amount ?? "full"}`,
  });
}
