import "server-only";
import { Prisma } from "@prisma/client";
import { planPaymentEvent, type PaymentEvent, type PaymentPlan } from "@/domain/payment-events";
import { prisma } from "@/lib/db";
import { notifyPayment, sendAdminAlert, sendLifecycleEmail } from "@/server/notifications";
import { recordOrderEvent, transitionOrder } from "@/server/order-state";
import { applyRenewalTx, type RenewalResult } from "@/server/renewals/apply";
import { currentTime } from "@/server/clock";
import { startServerAtProvider } from "@/server/servers/operations";
import type { ProviderName } from "./provider";

// Applies a payment event exactly once (docs/RDPFLEX_SPEC.md §6, point 4).
//
// Everything happens in one transaction that starts by claiming the event id
// in stripe_events: a replayed event is detected and ignored, two concurrent
// deliveries of the same event cannot both apply it (the second one waits on
// the row and then sees it processed), and a failure rolls everything back so
// the provider's retry can process it again. Emails are sent after commit.

export type ProcessResult = "processed" | "duplicate" | "ignored" | "error";

class DuplicateEventError extends Error {}

type Tx = Prisma.TransactionClient;

async function claimEvent(tx: Tx, provider: ProviderName, event: PaymentEvent, payload: unknown) {
  const now = new Date();
  // Retry of an event that failed earlier (row exists, not processed): take it.
  const retried = await tx.stripeEvent.updateMany({ where: { id: event.id, processedAt: null }, data: { processedAt: now, error: null } });
  if (retried.count === 1) return;
  if (await tx.stripeEvent.findUnique({ where: { id: event.id }, select: { id: true } })) throw new DuplicateEventError();
  // First delivery. A concurrent first delivery fails here on the primary key.
  await tx.stripeEvent.create({
    data: { id: event.id, provider, type: event.kind, payload: payload as Prisma.InputJsonValue, processedAt: now },
  });
}

async function findPayment(tx: Tx, provider: ProviderName, event: PaymentEvent) {
  const include = {
    order: { select: { id: true, status: true, reference: true } },
    renewal: { select: { id: true, status: true } },
  } as const;
  if (event.kind === "charge.refunded" || event.kind === "dispute.created") {
    return tx.payment.findFirst({ where: { provider, paymentIntentId: event.paymentIntentId }, include });
  }
  if (event.kind === "ignored") return null;
  return tx.payment.findUnique({ where: { provider_providerRef: { provider, providerRef: event.sessionId } }, include });
}

function paymentData(plan: PaymentPlan): Prisma.PaymentUpdateInput {
  const p = plan.payment ?? {};
  const data: Prisma.PaymentUpdateInput = {};
  if (p.status) data.status = p.status;
  if (p.paymentIntentId) data.paymentIntentId = p.paymentIntentId;
  if (p.chargeId) data.chargeId = p.chargeId;
  if (p.method) data.method = p.method;
  if (p.refundedAmount !== undefined) data.refundedAmount = p.refundedAmount;
  if (p.failureReason !== undefined) data.failureReason = p.failureReason;
  if (p.disputed) data.disputedAt = new Date();
  return data;
}

export async function processPaymentEvent(provider: ProviderName, event: PaymentEvent, payload: unknown): Promise<ProcessResult> {
  let applied: { plan: PaymentPlan; orderId: string | null; reference: string | null; renewal: RenewalResult | null; amount: number; currency: string };
  try {
    applied = await prisma.$transaction(async (tx) => {
      await claimEvent(tx, provider, event, payload);
      const payment = await findPayment(tx, provider, event);
      const order = payment?.order ?? null;
      const plan = planPaymentEvent(
        event,
        order ? { status: order.status } : null,
        payment ? { status: payment.status, amount: payment.amount, currency: payment.currency } : null,
        payment?.renewal ? { status: payment.renewal.status } : null,
      );

      if (payment && plan.payment) await tx.payment.update({ where: { id: payment.id }, data: paymentData(plan) });

      if (order && payment) {
        const actor = { type: "webhook" as const };
        const data = { provider, eventId: event.id, paymentId: payment.id };
        if (plan.orderTransition) {
          await transitionOrder(tx, { orderId: order.id, ...plan.orderTransition, actor, data });
          if (plan.orderTransition.to === "paid") {
            await tx.order.update({ where: { id: order.id }, data: { paidAt: new Date(), paymentMethod: plan.payment?.method ?? payment.method } });
          }
        }
        for (const entry of plan.timeline) {
          await recordOrderEvent(tx, { orderId: order.id, type: entry.type, message: entry.message, actor, data });
        }
        if (plan.startProvisioning) {
          // Picked up by the worker's dispatcher (src/worker/index.ts).
          await recordOrderEvent(tx, { orderId: order.id, type: "provisioning.pending", actor: { type: "system" } });
        }
      }

      let renewal: RenewalResult | null = null;
      if (payment?.renewal) {
        if (plan.applyRenewal) renewal = await applyRenewalTx(tx, payment.renewal.id);
        else if (plan.renewalStatus) await tx.renewal.update({ where: { id: payment.renewal.id }, data: { status: plan.renewalStatus } });
      }
      return { plan, orderId: order?.id ?? null, reference: order?.reference ?? null, renewal, amount: payment?.amount ?? 0, currency: payment?.currency ?? "EUR" };
    });
  } catch (error) {
    if (error instanceof DuplicateEventError) return "duplicate";
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return "duplicate";
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[payments] event ${event.id} (${event.kind}) failed:`, message);
    await prisma.stripeEvent
      .upsert({
        where: { id: event.id },
        create: { id: event.id, provider, type: event.kind, payload: payload as Prisma.InputJsonValue, error: message },
        update: { error: message },
      })
      .catch(() => {});
    return "error";
  }

  if (event.kind === "ignored") return "ignored";
  if (applied.renewal) await afterRenewal(applied.renewal, applied).catch((e: unknown) => console.error("[payments] renewal follow-up failed:", e));
  await notifyPayment(applied.plan.notify, { orderId: applied.orderId, reference: applied.reference, event }).catch((e: unknown) =>
    console.error("[payments] notification failed:", e),
  );
  return "processed";
}

/** After commit: restart a reactivated server, confirm to the customer, or alert an admin. */
async function afterRenewal(result: RenewalResult, ctx: { reference: string | null; amount: number; currency: string }): Promise<void> {
  if (!result.applied) {
    await sendAdminAlert({
      title: `Renouvellement payé mais non appliqué — ${ctx.reference ?? "?"}`,
      lines: [`Le RDP n'est plus renouvelable (${result.reason}). Remboursez le client depuis la fiche commande.`],
      reference: ctx.reference,
    });
    return;
  }
  if (result.reactivated) await startServerAtProvider(result.serverId);
  await sendLifecycleEmail(
    result.serverId,
    { kind: "renewed", amount: ctx.amount, currency: ctx.currency, days: result.days, reactivated: result.reactivated },
    await currentTime(),
  );
}
