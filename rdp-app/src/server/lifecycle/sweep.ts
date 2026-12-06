import "server-only";
import type { Prisma } from "@prisma/client";
import { daysLeft, planLifecycle } from "@/domain/lifecycle";
import { prisma } from "@/lib/db";
import { currentTime } from "@/server/clock";
import { getInfraProvider } from "@/server/infra";
import { sendLifecycleEmail } from "@/server/notifications";
import { recordOrderEvent } from "@/server/order-state";
import { deleteServer, suspendServer } from "@/server/servers/operations";
import { getSettings } from "@/server/settings";

// Lifecycle sweep, run every minute by the worker (and on demand from
// /admin/simulation): expiry reminders, suspension at the end date, deletion
// at the end of the grace period (docs/RDPFLEX_SPEC.md §7 and §8), then a
// reconciliation of the provider side with the database.

const ACTOR = { type: "worker" } as const;

export type LifecycleReport = { reminders: number; suspended: number; deleted: number; reconciled: number; errors: number };

const errorMessage = (e: unknown) => (e instanceof Error ? e.message : String(e));

function reminderOf(data: Prisma.JsonValue | null): { daysBefore: number; expiresAt: string } | null {
  if (!data || typeof data !== "object" || Array.isArray(data)) return null;
  const { daysBefore, expiresAt } = data as Record<string, unknown>;
  return typeof daysBefore === "number" && typeof expiresAt === "string" ? { daysBefore, expiresAt } : null;
}

/**
 * One run at a time (worker's minute and on-demand runs): a lease row in
 * system_status, taken only if free or older than 2 minutes (crash).
 */
async function acquireLease(): Promise<boolean> {
  const taken = await prisma.$executeRaw`
    INSERT INTO system_status (key, value, updated_at) VALUES ('lifecycle.lease', '{}'::jsonb, now())
    ON CONFLICT (key) DO UPDATE SET updated_at = now()
    WHERE system_status.updated_at < now() - interval '2 minutes'`;
  return taken === 1;
}

async function releaseLease(): Promise<void> {
  await prisma.systemStatus.deleteMany({ where: { key: "lifecycle.lease" } });
}

export async function runLifecycle(options: { waitMs?: number } = {}): Promise<LifecycleReport> {
  const deadline = Date.now() + (options.waitMs ?? 0);
  while (!(await acquireLease())) {
    if (Date.now() >= deadline) return { reminders: 0, suspended: 0, deleted: 0, reconciled: 0, errors: 0 };
    await new Promise((r) => setTimeout(r, 250));
  }
  try {
    return await sweep();
  } finally {
    await releaseLease();
  }
}

async function sweep(): Promise<LifecycleReport> {
  const report: LifecycleReport = { reminders: 0, suspended: 0, deleted: 0, reconciled: 0, errors: 0 };
  const [settings, now] = await Promise.all([getSettings(), currentTime()]);
  const lifecycleSettings = { reminderDays: settings["lifecycle.reminderDays"], gracePeriodDays: settings["lifecycle.gracePeriodDays"] };

  const orders = await prisma.order.findMany({
    where: { status: { in: ["active", "suspended"] }, expiresAt: { not: null } },
    select: {
      id: true,
      status: true,
      expiresAt: true,
      servers: { where: { status: { in: ["ready", "suspended"] } }, orderBy: { attempt: "desc" }, take: 1, select: { id: true, status: true } },
      events: { where: { type: { in: ["lifecycle.reminder", "lifecycle.reminder_skipped"] } }, select: { data: true } },
    },
  });

  for (const order of orders) {
    const server = order.servers[0];
    if (!server || !order.expiresAt) continue;
    const expiresIso = order.expiresAt.toISOString();
    const sentReminders = order.events
      .map((e) => reminderOf(e.data))
      .filter((r): r is NonNullable<typeof r> => r !== null && r.expiresAt === expiresIso)
      .map((r) => r.daysBefore);
    const action = planLifecycle({ orderStatus: order.status, expiresAt: order.expiresAt, sentReminders }, now, lifecycleSettings);

    try {
      if (action.kind === "remind") {
        await prisma.$transaction(async (tx) => {
          await recordOrderEvent(tx, { orderId: order.id, serverId: server.id, type: "lifecycle.reminder", actor: ACTOR, data: { daysBefore: action.daysBefore, expiresAt: expiresIso } });
          for (const skipped of action.skip) {
            await recordOrderEvent(tx, { orderId: order.id, serverId: server.id, type: "lifecycle.reminder_skipped", actor: ACTOR, data: { daysBefore: skipped, expiresAt: expiresIso } });
          }
        });
        await sendLifecycleEmail(server.id, { kind: "reminder", daysLeft: Math.max(1, daysLeft(order.expiresAt, now)) }, now);
        report.reminders++;
      } else if (action.kind === "suspend") {
        await suspendServer({ orderId: order.id, actor: ACTOR, reason: "Échéance atteinte sans renouvellement", byUs: false });
        report.suspended++;
      } else if (action.kind === "delete") {
        await deleteServer({ orderId: order.id, actor: ACTOR, reason: "Fin du délai de grâce", byUs: false });
        report.deleted++;
      }
    } catch (e) {
      report.errors++;
      console.error(`[lifecycle] order ${order.id}:`, errorMessage(e));
    }
  }

  report.reconciled = await reconcile();
  return report;
}

/**
 * Brings the provider side in line with the database: servers of suspended
 * orders (dispute) still running, servers of refunded or deleted orders
 * still alive, and deletions that failed at the provider.
 */
async function reconcile(): Promise<number> {
  let count = 0;

  const toSuspend = await prisma.server.findMany({ where: { status: "ready", order: { status: "suspended" } }, select: { orderId: true } });
  for (const { orderId } of toSuspend) {
    await suspendServer({ orderId, actor: { type: "system" }, reason: "Litige ou suspension sur la commande", byUs: true }).then(
      () => count++,
      (e: unknown) => console.error("[lifecycle] reconcile suspend:", errorMessage(e)),
    );
  }

  const toDelete = await prisma.server.findMany({
    where: { status: { in: ["ready", "suspended"] }, order: { status: { in: ["refunded", "deleted", "failed"] } } },
    select: { orderId: true },
  });
  for (const { orderId } of toDelete) {
    await deleteServer({ orderId, actor: { type: "system" }, reason: "Commande remboursée ou supprimée", byUs: true }).then(
      () => count++,
      (e: unknown) => console.error("[lifecycle] reconcile delete:", errorMessage(e)),
    );
  }

  // Servers still being created for an order refunded or failed meanwhile: released.
  const inFlight = await prisma.server.findMany({
    where: { status: { in: ["creating", "configuring", "verifying"] }, order: { status: { in: ["refunded", "failed", "deleted"] } } },
    select: { id: true, orderId: true },
  });
  for (const server of inFlight) {
    await prisma.server.update({ where: { id: server.id }, data: { status: "failed", failureReason: "order_closed" } });
    await recordOrderEvent(prisma, { orderId: server.orderId, serverId: server.id, type: "provisioning.cancelled", actor: ACTOR, message: "Commande close pendant la livraison" });
    count++;
  }

  // Deletions the provider did not confirm (deletedAt left empty), and failed attempts not cleaned up.
  const leftovers = await prisma.server.findMany({
    where: { status: { in: ["deleted", "failed"] }, deletedAt: null, providerServerId: { not: null } },
    select: { id: true, orderId: true, providerCode: true, providerServerId: true },
    take: 20,
  });
  for (const server of leftovers) {
    try {
      await getInfraProvider(server.providerCode, { orderId: server.orderId, serverId: server.id }).deleteServer(server.providerServerId as string);
      await prisma.server.update({ where: { id: server.id }, data: { deletedAt: await currentTime() } });
      await recordOrderEvent(prisma, { orderId: server.orderId, serverId: server.id, type: "server.cleanup", actor: ACTOR, data: { deleted: true } });
      count++;
    } catch (e) {
      console.error("[lifecycle] cleanup:", errorMessage(e));
    }
  }
  return count;
}
