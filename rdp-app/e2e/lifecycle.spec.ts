import { expect, test, type Page } from "@playwright/test";
import { payByCard, quotedOrder, runLifecycleAt, setSimulation, verifyEmail, withDb } from "./helpers";

// Phase 6 acceptance (docs/RDPFLEX_SPEC.md §13): complete expiry scenario
// with a simulated clock — reminders J-7 and J-1, suspension at the end
// date, deletion after the grace period — and a suspended RDP brought back
// by a renewal. Runs on the dedicated e2e database (scripts/e2e.mjs).

test.describe.configure({ mode: "serial" });

const HOUR = 3_600_000;

async function deliveredOrder(page: Page) {
  const order = await quotedOrder(page, "EUR");
  await verifyEmail(order.email);
  await page.reload();
  await payByCard(page, order.price);
  await expect(page.getByText("Votre RDP est prêt")).toBeVisible({ timeout: 60_000 });
  const row = await withDb((db) => db.order.findUniqueOrThrow({ where: { reference: order.reference }, select: { id: true, expiresAt: true } }));
  return { ...order, id: row.id, expiresAt: row.expiresAt as Date };
}

const state = (orderId: string) =>
  withDb((db) =>
    db.order.findUniqueOrThrow({
      where: { id: orderId },
      include: {
        servers: { where: { status: { not: "failed" } } },
        emailLogs: { orderBy: { createdAt: "asc" } },
        events: { where: { type: { startsWith: "lifecycle." } }, orderBy: { createdAt: "asc" } },
        apiLogs: { select: { operation: true } },
      },
    }),
  );

/** Hours to add to the real clock to stand `hours` after the end date. */
const offsetFor = (expiresAt: Date, hours: number) => (expiresAt.getTime() - Date.now()) / HOUR + hours;

test.beforeAll(async () => {
  await setSimulation();
});

test.afterAll(async ({ browser }) => {
  const page = await browser.newPage();
  await runLifecycleAt(page, 0);
  await page.close();
});

test("an RDP that is not renewed is reminded, suspended at its end date, then deleted after the grace period", async ({ page }) => {
  await runLifecycleAt(page, 0);
  const order = await deliveredOrder(page);

  // J-7
  await runLifecycleAt(page, offsetFor(order.expiresAt, -7 * 24 + 0.5));
  let s = await state(order.id);
  expect(s.emailLogs.filter((e) => e.template === "server.reminder")).toHaveLength(1);
  expect(s.events.map((e) => (e.data as { daysBefore: number }).daysBefore)).toEqual([7]);

  // J-1 (the J-3 reminder came due at the same time and is skipped)
  await runLifecycleAt(page, offsetFor(order.expiresAt, -24 + 0.5));
  s = await state(order.id);
  expect(s.emailLogs.filter((e) => e.template === "server.reminder")).toHaveLength(2);
  expect(s.events.filter((e) => e.type === "lifecycle.reminder").map((e) => (e.data as { daysBefore: number }).daysBefore)).toEqual([7, 1]);

  // End date: suspended, data kept.
  await runLifecycleAt(page, offsetFor(order.expiresAt, 0.5));
  s = await state(order.id);
  expect(s.status).toBe("suspended");
  expect(s.servers[0].status).toBe("suspended");
  expect(s.emailLogs.map((e) => e.template)).toContain("server.suspended");
  expect(s.apiLogs.map((l) => l.operation)).toContain("stopServer");
  await page.goto(`/espace/rdp/${order.reference}`);
  await expect(page.getByText("RDP suspendu")).toBeVisible();

  // Still within the grace period: nothing more.
  await runLifecycleAt(page, offsetFor(order.expiresAt, 48));
  expect((await state(order.id)).status).toBe("suspended");

  // End of the grace period (3 days in the example settings): deleted at the provider.
  await runLifecycleAt(page, offsetFor(order.expiresAt, 72 + 0.5));
  s = await state(order.id);
  expect(s.status).toBe("deleted");
  expect(s.servers[0].status).toBe("deleted");
  expect(s.servers[0].deletedAt).not.toBeNull();
  expect(s.emailLogs.map((e) => e.template)).toContain("server.deleted");
  expect(s.apiLogs.map((l) => l.operation)).toContain("deleteServer");
});

test("a suspended RDP is reactivated by a renewal, with a new end date", async ({ page }) => {
  await runLifecycleAt(page, 0);
  const order = await deliveredOrder(page);
  const suspendedAt = offsetFor(order.expiresAt, 1);
  await runLifecycleAt(page, suspendedAt);
  expect((await state(order.id)).status).toBe("suspended");

  await page.goto(`/espace/rdp/${order.reference}/renouveler`);
  await expect(page.getByRole("heading", { name: /^Renouveler/ })).toBeVisible();
  await page.locator('label:has(input[name="durationId"])').first().click();
  await page.getByRole("button", { name: /^Payer \d/ }).click();
  await page.waitForURL(/\/paiement-simule\/mock_cs_/);
  await expect(page.getByText(/Renouvellement de la commande/)).toBeVisible();
  await page.getByRole("button", { name: /^Payer \d/ }).click();
  await page.waitForURL(new RegExp(`/espace/rdp/${order.reference}\\?renouvellement=retour`));

  const s = await state(order.id);
  expect(s.status).toBe("active");
  expect(s.servers[0].status).toBe("ready");
  // Restarts from the (simulated) payment date, not from the past end date.
  const simulatedNow = Date.now() + suspendedAt * HOUR;
  expect((s.expiresAt as Date).getTime()).toBeGreaterThan(simulatedNow + 23 * HOUR);
  expect(s.emailLogs.map((e) => e.template)).toContain("renewal.confirmed");
  expect(s.apiLogs.map((l) => l.operation)).toContain("startServer");
  const renewal = await withDb((db) => db.renewal.findFirstOrThrow({ where: { orderId: order.id } }));
  expect(renewal.status).toBe("applied");
  await page.reload();
  await expect(page.getByText("Actif", { exact: true })).toBeVisible();
});
