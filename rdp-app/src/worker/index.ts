import { PgBoss, type Queue } from "pg-boss";
import { IN_FLIGHT_STATUSES } from "@/domain/provisioning";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import { runLifecycle } from "@/server/lifecycle/sweep";
import { advanceOrder } from "@/server/provisioning/engine";
import { runProviderChecks } from "@/server/providers/monitoring";

// Background worker (docs/RDPFLEX_SPEC.md §11): a separate process from the
// web server, sharing its code. Persistent queue with automatic retries
// (pg-boss, on the same PostgreSQL, schema "pgboss").
//
//   provision  one job per order and step; at most one waiting and one running per order
//   lifecycle  every minute: reminders, suspension, deletion, reconciliation
//   providers  every 15 minutes: balances and catalog availability
//
// Paid orders are picked up by a 3-second dispatcher reading the orders
// table: the web process never talks to the queue, so a payment webhook can
// never be lost between the database and the queue.
//
// Start: npm run worker (dev: started by npm run dev).

const DISPATCH_EVERY_MS = 3_000;

const QUEUES: Record<string, Omit<Queue, "name">> = {
  provision: { policy: "stately", retryLimit: 5, retryDelay: 10, retryBackoff: true, retryDelayMax: 300, expireInSeconds: 600 },
  lifecycle: { policy: "stately", retryLimit: 1, expireInSeconds: 600 },
  providers: { policy: "stately", retryLimit: 1, expireInSeconds: 600 },
};

const log = (...args: unknown[]) => console.info(`[worker ${new Date().toISOString()}]`, ...args);

async function main() {
  const config = env();
  const boss = new PgBoss({ connectionString: config.DATABASE_URL, schema: "pgboss", application_name: "rdpflex-worker" });
  boss.on("error", (e) => console.error("[worker] queue error:", e));
  await boss.start();

  for (const [name, options] of Object.entries(QUEUES)) {
    // The policy is fixed at creation; retries and expiry can be updated.
    const { policy: _policy, ...updatable } = options;
    if (await boss.getQueue(name)) await boss.updateQueue(name, updatable);
    else await boss.createQueue(name, options);
  }

  await boss.work<{ orderId: string }>("provision", { pollingIntervalSeconds: 1, localConcurrency: 4 }, async ([job]) => {
    const result = await advanceOrder(job.data.orderId);
    if (!result.done) await boss.send("provision", { orderId: job.data.orderId }, { singletonKey: job.data.orderId, startAfter: result.retryInSeconds });
  });

  await boss.work("lifecycle", { pollingIntervalSeconds: 2 }, async () => {
    const report = await runLifecycle();
    if (report.reminders + report.suspended + report.deleted + report.reconciled + report.errors > 0) log("lifecycle", report);
  });

  await boss.work("providers", { pollingIntervalSeconds: 5 }, async () => {
    await runProviderChecks();
  });

  await boss.schedule("lifecycle", "* * * * *");
  await boss.schedule("providers", "*/15 * * * *");

  // Dispatcher: every order that still has to be delivered gets a job (deduplicated per order).
  let dispatching = false;
  const dispatch = async () => {
    if (dispatching) return;
    dispatching = true;
    try {
      // Orders with a disputed payment are left to the admin.
      const orders = await prisma.order.findMany({
        where: { status: { in: [...IN_FLIGHT_STATUSES] }, payments: { none: { status: "disputed" } } },
        select: { id: true },
      });
      for (const { id } of orders) await boss.send("provision", { orderId: id }, { singletonKey: id });
    } catch (e) {
      console.error("[worker] dispatch:", e);
    } finally {
      dispatching = false;
    }
  };
  // Heartbeat shown in the admin dashboard.
  const beat = () =>
    prisma.systemStatus
      .upsert({
        where: { key: "worker.heartbeat" },
        create: { key: "worker.heartbeat", value: { at: new Date().toISOString(), pid: process.pid, providers: config.PROVIDERS_MODE } },
        update: { value: { at: new Date().toISOString(), pid: process.pid, providers: config.PROVIDERS_MODE } },
      })
      .catch((e: unknown) => console.error("[worker] heartbeat:", e));
  let ticks = 0;
  const timer = setInterval(() => {
    void dispatch();
    if (ticks++ % 10 === 0) void beat();
  }, DISPATCH_EVERY_MS);
  await dispatch();
  log(`started (providers: ${config.PROVIDERS_MODE}, payments: ${config.PAYMENTS_MODE})`);

  const stop = async (signal: string) => {
    log(`${signal} received, stopping`);
    clearInterval(timer);
    await boss.stop({ graceful: true, timeout: 20_000 });
    await prisma.$disconnect();
    process.exit(0);
  };
  process.once("SIGINT", () => void stop("SIGINT"));
  process.once("SIGTERM", () => void stop("SIGTERM"));
}

main().catch((e) => {
  console.error("[worker] fatal:", e);
  process.exit(1);
});
