import { expect, test } from "@playwright/test";
import { payByCard, quotedOrder, setSimulation, verifyEmail, withDb } from "./helpers";

// Phase 4 acceptance (docs/RDPFLEX_SPEC.md §13): complete path in simulation,
// from payment to the delivered RDP and its access email; a failing provider
// hands over to the next one; when every provider fails the customer is
// refunded and told. Needs the background worker (started by scripts/e2e.mjs).

test.describe.configure({ mode: "serial" });

const orderState = (reference: string) =>
  withDb((db) =>
    db.order.findUniqueOrThrow({
      where: { reference },
      include: {
        servers: { orderBy: { attempt: "asc" }, include: { location: true } },
        events: { orderBy: { createdAt: "asc" } },
        emailLogs: true,
      },
    }),
  );

async function paidOrder(page: Parameters<typeof quotedOrder>[0]) {
  const order = await quotedOrder(page, "EUR");
  await verifyEmail(order.email);
  await page.reload();
  await payByCard(page, order.price);
  return order;
}

test.afterAll(async () => {
  await setSimulation();
});

test("a paid order is delivered and the access email is sent", async ({ page }) => {
  await setSimulation();
  const { reference } = await paidOrder(page);

  // The order page follows the delivery by itself.
  await expect(page.getByRole("heading", { name: "Livraison en cours" })).toBeVisible();
  await expect(page.getByText("Votre RDP est prêt")).toBeVisible({ timeout: 60_000 });
  await expect(page.getByTestId("server-ip")).toHaveText(/^203\.0\.113\.\d+$/);
  expect((await page.content()).match(/vultr|contabo|ovh/i)?.[0] ?? null).toBeNull();

  const order = await orderState(reference);
  expect(order.status).toBe("active");
  expect(order.expiresAt).not.toBeNull();
  const transitions = order.events.filter((e) => e.type === "order.status_changed").map((e) => `${e.fromStatus}>${e.toStatus}`);
  expect(transitions.slice(2)).toEqual(["awaiting_payment>paid", "paid>provisioning", "provisioning>configuring", "configuring>verifying", "verifying>active"]);
  expect(order.servers).toHaveLength(1);
  expect(order.servers[0]).toMatchObject({ status: "ready", attempt: 1, username: "Administrator" });
  expect(order.servers[0].passwordEnc).toMatch(/^v1:/);
  expect(order.emailLogs.map((e) => e.template)).toEqual(expect.arrayContaining(["order.received", "server.ready"]));
  // Every provider call is journaled, secrets masked.
  const logs = await withDb((db) => db.providerApiLog.findMany({ where: { orderId: order.id } }));
  expect(logs.map((l) => l.operation)).toEqual(expect.arrayContaining(["checkAvailability", "createServer", "getServer", "checkRdp"]));
  expect(JSON.stringify(logs)).not.toContain(order.servers[0].passwordEnc as string);
});

test("a failing provider hands over to the next one in the same country", async ({ page }) => {
  // Paris is only served by one provider in the example catalog: the next one is in another French city.
  await setSimulation({ failingProviders: ["vultr"] });
  const { reference } = await paidOrder(page);

  await expect(page.getByText("Votre RDP est prêt")).toBeVisible({ timeout: 60_000 });
  const order = await orderState(reference);
  expect(order.status).toBe("active");
  expect(order.servers.map((s) => s.status)).toEqual(["failed", "ready"]);
  expect(order.servers[0].providerCode).toBe("vultr");
  expect(order.servers[1].providerCode).not.toBe("vultr");
  expect(order.servers[1].location.countryCode).toBe("FR");
  expect(order.events.some((e) => e.type === "provisioning.attempt_failed")).toBe(true);
});

test("when every provider fails, the order is refunded and the customer told", async ({ page }) => {
  await setSimulation({ failingProviders: ["vultr", "contabo", "ovh"] });
  const { reference } = await paidOrder(page);

  await expect(page.getByText("Commande remboursée")).toBeVisible({ timeout: 60_000 });
  const order = await orderState(reference);
  expect(order.status).toBe("refunded");
  expect(order.servers.every((s) => s.status === "failed")).toBe(true);
  const transitions = order.events.filter((e) => e.type === "order.status_changed").map((e) => e.toStatus);
  expect(transitions).toEqual(expect.arrayContaining(["failed", "refunded"]));
  expect(order.emailLogs.map((e) => e.template)).toContain("order.delivery_failed");
});
