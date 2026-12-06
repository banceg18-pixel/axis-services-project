import "server-only";
import type { Prisma } from "@prisma/client";
import { currentTime } from "@/server/clock";
import { recordOrderEvent, transitionOrder } from "@/server/order-state";

// Applies a paid renewal inside the payment transaction: the end date moves
// by the renewed duration (from today if the server had already expired),
// and a server suspended for expiry is reactivated. A server deleted
// meanwhile, or an order under dispute, is left to an admin (refund).

type Tx = Prisma.TransactionClient;

export type RenewalResult =
  | { applied: true; renewalId: string; serverId: string; reactivated: boolean; newExpiry: Date; days: number }
  | { applied: false; renewalId: string; reason: string };

export async function applyRenewalTx(tx: Tx, renewalId: string): Promise<RenewalResult> {
  const renewal = await tx.renewal.findUniqueOrThrow({
    where: { id: renewalId },
    include: { order: { select: { id: true, status: true } }, server: true },
  });
  const { order, server } = renewal;
  const now = await currentTime();

  if (!["active", "suspended"].includes(order.status) || !["ready", "suspended"].includes(server.status) || !server.expiresAt) {
    await tx.renewal.update({ where: { id: renewal.id }, data: { status: "paid" } });
    await recordOrderEvent(tx, { orderId: order.id, serverId: server.id, type: "renewal.not_applicable", actor: { type: "system" }, message: `Order ${order.status}, server ${server.status}` });
    return { applied: false, renewalId, reason: `order ${order.status}, server ${server.status}` };
  }

  const from = server.expiresAt.getTime() > now.getTime() ? server.expiresAt : now;
  const newExpiry = new Date(from.getTime() + renewal.durationDays * 86_400_000);
  await tx.server.update({ where: { id: server.id }, data: { expiresAt: newExpiry } });
  await tx.order.update({ where: { id: order.id }, data: { expiresAt: newExpiry } });
  await tx.renewal.update({ where: { id: renewal.id }, data: { status: "applied", previousExpiry: server.expiresAt, newExpiry } });
  await recordOrderEvent(tx, {
    orderId: order.id,
    serverId: server.id,
    type: "renewal.applied",
    actor: { type: "system" },
    data: { renewalId, days: renewal.durationDays, previousExpiry: server.expiresAt.toISOString(), newExpiry: newExpiry.toISOString() },
  });

  // Suspended for expiry: back online. Suspended for a dispute: the admin decides.
  const disputed = (await tx.payment.count({ where: { orderId: order.id, status: "disputed" } })) > 0;
  let reactivated = false;
  if (order.status === "suspended" && !disputed) {
    await transitionOrder(tx, { orderId: order.id, from: "suspended", to: "active", actor: { type: "system" }, serverId: server.id, message: "Renouvellement payé" });
    await tx.server.update({ where: { id: server.id }, data: { status: "ready", suspendedAt: null } });
    reactivated = true;
  }
  return { applied: true, renewalId, serverId: server.id, reactivated, newExpiry, days: renewal.durationDays };
}
