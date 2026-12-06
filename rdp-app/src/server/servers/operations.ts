import "server-only";
import type { OrderStatus, Server } from "@prisma/client";
import { prisma } from "@/lib/db";
import { currentTime } from "@/server/clock";
import { getInfraProvider } from "@/server/infra";
import { sendAdminAlert, sendLifecycleEmail } from "@/server/notifications";
import { recordOrderEvent, transitionOrder, type EventActor } from "@/server/order-state";

// Operations on a delivered server, shared by the lifecycle worker, the
// admin back-office and the customer space. The database is updated first
// (one transaction, conditional transition), then the provider is called;
// a provider error is logged and reported to the admins, and the lifecycle
// reconciliation retries it (src/server/lifecycle/sweep.ts).

export class ServerOperationError extends Error {}

const errorMessage = (e: unknown) => (e instanceof Error ? e.message : String(e));

/** The delivered server of an order (ready or suspended), if any. */
export async function liveServer(orderId: string): Promise<Server | null> {
  return prisma.server.findFirst({ where: { orderId, status: { in: ["ready", "suspended"] } }, orderBy: { attempt: "desc" } });
}

async function orderWithServer(orderId: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId }, select: { id: true, reference: true, status: true, expiresAt: true } });
  if (!order) throw new ServerOperationError("Order not found");
  return { order, server: await liveServer(orderId) };
}

async function providerCall(
  server: Server,
  order: { id: string; reference: string },
  operation: "stopServer" | "startServer" | "deleteServer" | "rebootServer",
): Promise<boolean> {
  if (!server.providerServerId) return true;
  try {
    await getInfraProvider(server.providerCode, { orderId: order.id, serverId: server.id })[operation](server.providerServerId);
    return true;
  } catch (e) {
    await recordOrderEvent(prisma, { orderId: order.id, serverId: server.id, type: `server.${operation}_failed`, actor: { type: "system" }, message: errorMessage(e) });
    await sendAdminAlert({
      title: `Action fournisseur en échec — ${order.reference}`,
      lines: [`L'action « ${operation} » a échoué chez ${server.providerCode} (${server.providerServerId}) : ${errorMessage(e)}.`, "Le cycle de vie réessaiera automatiquement ; vérifiez la console du fournisseur si cela persiste."],
      reference: order.reference,
    });
    return false;
  }
}

/** Cuts access (power off), data kept. Expiry, dispute, abuse or admin decision. */
export async function suspendServer(input: { orderId: string; actor: EventActor; reason: string; byUs: boolean; notify?: boolean }): Promise<void> {
  const { order, server } = await orderWithServer(input.orderId);
  if (!server) throw new ServerOperationError("No delivered server");
  const now = await currentTime();
  await prisma.$transaction(async (tx) => {
    if (order.status === "active") {
      await transitionOrder(tx, { orderId: order.id, from: "active", to: "suspended", actor: input.actor, serverId: server.id, message: input.reason });
    }
    await tx.server.update({ where: { id: server.id }, data: { status: "suspended", suspendedAt: now } });
  });
  await providerCall(server, order, "stopServer");
  if (input.notify !== false) await sendLifecycleEmail(server.id, { kind: "suspended", byUs: input.byUs, reason: input.byUs ? input.reason : null }, now);
}

/** Gives access back (renewal, admin decision). */
export async function reactivateServer(input: { orderId: string; actor: EventActor; reason: string; notify?: boolean }): Promise<void> {
  const { order, server } = await orderWithServer(input.orderId);
  if (!server) throw new ServerOperationError("No delivered server");
  await prisma.$transaction(async (tx) => {
    if (order.status === "suspended") {
      await transitionOrder(tx, { orderId: order.id, from: "suspended", to: "active", actor: input.actor, serverId: server.id, message: input.reason });
    }
    await tx.server.update({ where: { id: server.id }, data: { status: "ready", suspendedAt: null } });
  });
  await providerCall(server, order, "startServer");
  if (input.notify !== false) await sendLifecycleEmail(server.id, { kind: "reactivated" }, await currentTime());
}

/** Deletes the server at the provider (end of the grace period, or admin decision). Irreversible. */
export async function deleteServer(input: { orderId: string; actor: EventActor; reason: string; byUs: boolean; notify?: boolean }): Promise<void> {
  const { order, server } = await orderWithServer(input.orderId);
  const now = await currentTime();
  const deletable: OrderStatus[] = ["active", "suspended"];
  await prisma.$transaction(async (tx) => {
    if (deletable.includes(order.status)) {
      await transitionOrder(tx, { orderId: order.id, from: order.status, to: "deleted", actor: input.actor, serverId: server?.id, message: input.reason });
    }
    if (server) await tx.server.update({ where: { id: server.id }, data: { status: "deleted", deletedAt: now } });
  });
  if (server) {
    const ok = await providerCall(server, order, "deleteServer");
    // Kept as "to delete" for the reconciliation when the provider call failed.
    if (!ok) await prisma.server.update({ where: { id: server.id }, data: { deletedAt: null } });
    if (input.notify !== false) await sendLifecycleEmail(server.id, { kind: "deleted", byUs: input.byUs }, now);
  }
}

export async function rebootServer(input: { orderId: string; actor: EventActor }): Promise<boolean> {
  const { order, server } = await orderWithServer(input.orderId);
  if (!server || server.status !== "ready" || order.status !== "active") throw new ServerOperationError("The server is not active");
  const ok = await providerCall(server, order, "rebootServer");
  await recordOrderEvent(prisma, { orderId: order.id, serverId: server.id, type: "server.reboot", actor: input.actor, data: { ok } });
  return ok;
}

/** Moves the end date (admin goodwill gesture, renewal). Reactivates a server suspended for expiry. */
export async function extendServer(input: { orderId: string; days: number; actor: EventActor; reason: string; eventType?: string }): Promise<Date> {
  const { order, server } = await orderWithServer(input.orderId);
  const previous = server?.expiresAt;
  if (!server || !previous) throw new ServerOperationError("No delivered server");
  const now = await currentTime();
  // A suspended server restarts from today if its end date is already past.
  const from = previous.getTime() > now.getTime() ? previous : now;
  const expiresAt = new Date(from.getTime() + input.days * 86_400_000);
  await prisma.$transaction(async (tx) => {
    await tx.server.update({ where: { id: server.id }, data: { expiresAt } });
    await tx.order.update({ where: { id: order.id }, data: { expiresAt } });
    await recordOrderEvent(tx, {
      orderId: order.id,
      serverId: server.id,
      type: input.eventType ?? "server.extended",
      actor: input.actor,
      message: input.reason,
      data: { days: input.days, previousExpiry: previous.toISOString(), newExpiry: expiresAt.toISOString() },
    });
  });
  return expiresAt;
}

/** Powers a server back on at the provider (after a renewal reactivated it in the database). */
export async function startServerAtProvider(serverId: string): Promise<boolean> {
  const server = await prisma.server.findUnique({ where: { id: serverId }, include: { order: { select: { id: true, reference: true } } } });
  if (!server) return false;
  return providerCall(server, server.order, "startServer");
}
