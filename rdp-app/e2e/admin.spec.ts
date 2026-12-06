import { expect, test, type Browser, type Page } from "@playwright/test";
import { adminLogin, payByCard, quotedOrder, setSimulation, verifyEmail, withDb } from "./helpers";

// Phase 7 acceptance (docs/RDPFLEX_SPEC.md §13): the complete timeline of
// any order is found in the back-office, and the admin acts on RDPs,
// customers and abuse reports (reason + confirmation, audit log).

test.describe.configure({ mode: "serial" });

async function deliveredOrder(page: Page) {
  await setSimulation();
  const order = await quotedOrder(page, "EUR");
  await verifyEmail(order.email);
  await page.reload();
  await payByCard(page, order.price);
  await expect(page.getByText("Votre RDP est prêt")).toBeVisible({ timeout: 60_000 });
  return order;
}

async function adminPage(browser: Browser) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await adminLogin(page);
  return page;
}

const orderStatus = (reference: string) => withDb((db) => db.order.findUniqueOrThrow({ where: { reference }, select: { status: true, expiresAt: true } }));

test("the admin finds the complete timeline of an order, exports it and acts on the RDP", async ({ page, browser }) => {
  const order = await deliveredOrder(page);
  const admin = await adminPage(browser);

  await admin.goto(`/admin/orders?client=${encodeURIComponent(order.email)}`);
  await admin.getByRole("link", { name: order.reference }).click();
  await expect(admin.getByRole("heading", { name: `Commande ${order.reference}` })).toBeVisible();
  const timeline = admin.getByRole("table", { name: "Chronologie de la commande" });
  for (const type of ["order.created", "payment.checkout_created", "payment.succeeded", "provisioning.attempt_started", "provisioning.server_requested", "email.sent"]) {
    await expect(timeline.getByText(type, { exact: true }).first()).toBeVisible();
  }
  await expect(admin.getByRole("table", { name: "Tentatives de livraison" }).getByText("Prêt", { exact: true })).toBeVisible();
  await expect(admin.getByRole("table", { name: "Appels API" }).getByText(/createServer/).first()).toBeVisible();
  await expect(admin.getByRole("table", { name: "E-mails de la commande" }).getByText("server.ready").first()).toBeVisible();

  // CSV export with the same filters.
  const csv = await admin.request.get(`/admin/orders/export?client=${encodeURIComponent(order.email)}`);
  expect(csv.headers()["content-type"]).toContain("text/csv");
  expect(await csv.text()).toContain(order.reference);

  // Goodwill extension of 3 days.
  const before = (await orderStatus(order.reference)).expiresAt as Date;
  const extend = admin.getByTestId("action-extend");
  await extend.getByLabel("Jours ajoutés").fill("3");
  await extend.getByLabel("Motif").fill("Geste commercial (test)");
  await extend.getByRole("button", { name: "Prolonger" }).click();
  await expect(extend.getByText(/Fin de location reportée/)).toBeVisible();
  const after = (await orderStatus(order.reference)).expiresAt as Date;
  expect(after.getTime() - before.getTime()).toBe(3 * 86_400_000);

  // Suspension needs a reason and the confirmation box.
  const suspend = admin.getByTestId("action-suspend");
  await suspend.getByLabel("Motif").fill("Test de suspension");
  await suspend.getByRole("button", { name: "Suspendre" }).click();
  await expect(suspend.getByText("Cochez la case pour confirmer")).toBeVisible();
  await suspend.getByLabel("Je confirme la suspension de ce RDP.").check();
  await suspend.getByRole("button", { name: "Suspendre" }).click();
  // The page refreshes: the suspended RDP now offers reactivation.
  await expect(admin.getByTestId("action-reactivate")).toBeVisible();
  expect((await orderStatus(order.reference)).status).toBe("suspended");

  const reactivate = admin.getByTestId("action-reactivate");
  await reactivate.getByLabel("Motif").fill("Fin du test");
  await reactivate.getByRole("button", { name: "Réactiver" }).click();
  await expect(admin.getByTestId("action-suspend")).toBeVisible();
  expect((await orderStatus(order.reference)).status).toBe("active");

  const audit = await withDb((db) => db.auditLog.findMany({ where: { actorEmail: "e2e-admin@rdpflex.test", action: { startsWith: "server." } }, orderBy: { createdAt: "desc" }, take: 3 }));
  expect(audit.map((a) => a.action)).toEqual(["server.reactivate", "server.suspend", "server.extend"]);
  expect(audit[1].reason).toBe("Test de suspension");
});

test("an abuse report on the RDP's address is suspended in one click", async ({ page, browser }) => {
  const order = await deliveredOrder(page);
  const ip = (await withDb((db) => db.server.findFirstOrThrow({ where: { order: { reference: order.reference }, status: "ready" } }))).ipv4 as string;

  const visitor = await (await browser.newContext()).newPage();
  await visitor.goto("/signaler-un-abus");
  await visitor.getByLabel("Adresse IP concernée").fill(ip);
  await visitor.getByLabel("Description").fill("Envoi massif de spam depuis cette adresse le 6 octobre vers 10 h (test).");
  await visitor.getByRole("button", { name: "Envoyer le signalement" }).click();
  await expect(visitor.getByText(/votre signalement a été transmis/)).toBeVisible();

  const admin = await adminPage(browser);
  await admin.goto("/admin/abuse");
  const report = admin.getByRole("listitem").filter({ hasText: order.reference });
  await expect(report).toBeVisible();
  await report.getByLabel("Je confirme la suspension immédiate du RDP.").check();
  await report.getByRole("button", { name: "Suspendre immédiatement" }).click();
  // Handled reports stay listed for a day, with their outcome.
  await expect(report.getByText("RDP suspendu", { exact: true })).toBeVisible();
  expect((await orderStatus(order.reference)).status).toBe("suspended");
});

test("a blocked customer can no longer pay", async ({ page, browser }) => {
  const order = await quotedOrder(page, "EUR");
  await verifyEmail(order.email);
  const customerId = (await withDb((db) => db.user.findUniqueOrThrow({ where: { email: order.email } }))).id;

  const admin = await adminPage(browser);
  await admin.goto(`/admin/customers/${customerId}`);
  await admin.getByLabel("Motif").last().fill("Fraude suspectée (test)");
  await admin.getByLabel("Je confirme le blocage de ce client.").check();
  await admin.getByRole("button", { name: "Bloquer le client" }).click();
  await expect(admin.getByText(/Client bloqué/).first()).toBeVisible();

  await page.reload();
  await page.getByRole("button", { name: /^Payer \d/ }).click();
  await page.waitForURL(/erreur=compte/);
  await expect(page.getByText("Ce compte est suspendu. Contactez le support.")).toBeVisible();
});

test("the dashboard shows activity and operational alerts", async ({ browser }) => {
  const admin = await adminPage(browser);
  await admin.goto("/admin");
  await expect(admin.getByText("RDP actifs")).toBeVisible();
  await expect(admin.getByText("Chiffre d'affaires du mois")).toBeVisible();
  await expect(admin.getByRole("heading", { name: "Expirations des 7 prochains jours" })).toBeVisible();
  // The suspended RDP of the previous test came from an abuse report: handled, so no alert remains for it.
  await expect(admin.getByRole("heading", { name: "Soldes fournisseurs" })).toBeVisible();
});
