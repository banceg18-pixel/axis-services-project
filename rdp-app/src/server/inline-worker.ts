import "server-only";
import { IN_FLIGHT_STATUSES } from "@/domain/provisioning";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import { runLifecycle } from "@/server/lifecycle/sweep";
import { advanceOrder } from "@/server/provisioning/engine";

// Background work without a worker process (BACKGROUND_MODE=inline), for a
// host that cannot keep one running (the free serverless demo). The pages
// that show progress (order tracking, customer space, back-office) call
// runInlineWork() after their response: paid orders advance, the lifecycle
// sweep runs at most once a minute, and the heartbeat keeps the admin
// dashboard and /api/health green. Same engine and same idempotent steps as
// the worker (src/worker/index.ts), so overlapping calls are harmless.
// Refused in production (src/lib/env.ts).

const MIN_GAP_MS = 2_000;
const LIFECYCLE_EVERY_MS = 60_000;
let lastRun = 0;
let lastLifecycle = 0;

export async function runInlineWork(): Promise<void> {
  const config = env();
  if (config.BACKGROUND_MODE !== "inline") return;
  const now = Date.now();
  if (now - lastRun < MIN_GAP_MS) return;
  lastRun = now;
  try {
    // Orders with a disputed payment are left to the admin, as in the worker.
    const orders = await prisma.order.findMany({
      where: { status: { in: [...IN_FLIGHT_STATUSES] }, payments: { none: { status: "disputed" } } },
      select: { id: true },
      take: 10,
    });
    for (const { id } of orders) await advanceOrder(id);
    if (now - lastLifecycle >= LIFECYCLE_EVERY_MS) {
      lastLifecycle = now;
      await runLifecycle();
    }
    const value = { at: new Date().toISOString(), pid: process.pid, providers: config.PROVIDERS_MODE, mode: "inline" };
    await prisma.systemStatus.upsert({ where: { key: "worker.heartbeat" }, create: { key: "worker.heartbeat", value }, update: { value } });
  } catch (e) {
    console.error("[inline-worker]", e);
  }
}
