import "server-only";
import type { OrderStatus, Prisma } from "@prisma/client";
import { assertTransition } from "@/domain/order-state";

// Applies order status changes. The update is conditional on the current
// status, so two concurrent workers or webhooks can never both move the same
// order; every change is timestamped in server_events.

type Tx = Prisma.TransactionClient;

export type EventActor = { type: "system" | "worker" | "webhook" | "customer" | "admin"; id?: string | null };

export class ConcurrentTransitionError extends Error {
  constructor(orderId: string, expected: OrderStatus) {
    super(`Order ${orderId} is no longer "${expected}"`);
    this.name = "ConcurrentTransitionError";
  }
}

export async function transitionOrder(
  tx: Tx,
  input: { orderId: string; from: OrderStatus; to: OrderStatus; actor: EventActor; message?: string; data?: Prisma.InputJsonValue; serverId?: string | null },
): Promise<void> {
  assertTransition(input.from, input.to);
  const { count } = await tx.order.updateMany({ where: { id: input.orderId, status: input.from }, data: { status: input.to } });
  if (count !== 1) throw new ConcurrentTransitionError(input.orderId, input.from);
  await tx.serverEvent.create({
    data: {
      orderId: input.orderId,
      serverId: input.serverId ?? null,
      type: "order.status_changed",
      fromStatus: input.from,
      toStatus: input.to,
      message: input.message,
      data: input.data,
      actorType: input.actor.type,
      actorId: input.actor.id ?? null,
    },
  });
}

export async function recordOrderEvent(
  tx: Tx,
  input: { orderId: string; type: string; actor: EventActor; message?: string; data?: Prisma.InputJsonValue; serverId?: string | null },
): Promise<void> {
  await tx.serverEvent.create({
    data: {
      orderId: input.orderId,
      serverId: input.serverId ?? null,
      type: input.type,
      message: input.message,
      data: input.data,
      actorType: input.actor.type,
      actorId: input.actor.id ?? null,
    },
  });
}
