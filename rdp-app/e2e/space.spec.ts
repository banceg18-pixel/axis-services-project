import { expect, test } from "@playwright/test";
import { payByCard, quotedOrder, setSimulation, verifyEmail, withDb } from "./helpers";

// Customer space (docs/RDPFLEX_SPEC.md §8): dashboard, access with the
// password revealed after re-entering the account password, .rdp file,
// receipts, support, and the public connection guide.

test.describe.configure({ mode: "serial" });

test("the customer finds the RDP, its access, receipt and support", async ({ page }) => {
  await setSimulation();
  const order = await quotedOrder(page, "EUR");
  await verifyEmail(order.email);
  await page.reload();
  await payByCard(page, order.price);
  await expect(page.getByText("Votre RDP est prêt")).toBeVisible({ timeout: 60_000 });

  // Dashboard: one current RDP with its countdown.
  await page.goto("/espace");
  const card = page.getByTestId("rdp-card").filter({ hasText: order.reference });
  await expect(card).toBeVisible();
  await expect(card.getByText(/Expire dans \d+ j/)).toBeVisible();
  expect((await page.content()).match(/vultr|contabo|ovh/i)?.[0] ?? null).toBeNull();

  // RDP page: password only after confirming the account password.
  await card.getByRole("link", { name: "Ouvrir" }).click();
  await expect(page.getByRole("heading", { name: "Accès Bureau à distance" })).toBeVisible();
  await expect(page.getByTestId("rdp-ip")).toContainText(/203\.0\.113\.\d+/);
  await page.getByRole("button", { name: "Afficher le mot de passe" }).click();
  await page.getByLabel("Mot de passe de votre compte").fill("wrong-password");
  await page.getByRole("button", { name: "Afficher", exact: true }).click();
  await expect(page.getByText("Mot de passe incorrect.")).toBeVisible();
  await page.getByLabel("Mot de passe de votre compte").fill("Client-e2e-2026");
  await page.getByRole("button", { name: "Afficher", exact: true }).click();
  await expect(page.getByTestId("rdp-password")).toHaveText(/^.{20}$/);
  expect((await page.content()).match(/vultr|contabo|ovh/i)?.[0] ?? null).toBeNull();

  // .rdp file: address and user, never the password.
  const password = (await page.getByTestId("rdp-password").innerText()).trim();
  const rdp = await page.request.get(`/espace/rdp/${order.reference}/fichier-rdp`);
  expect(rdp.headers()["content-disposition"]).toContain(".rdp");
  const file = await rdp.text();
  expect(file).toMatch(/full address:s:203\.0\.113\.\d+/);
  expect(file).not.toContain(password);

  // Receipt.
  await page.goto("/espace/commandes");
  const receiptLink = page.getByRole("row", { name: new RegExp(order.reference) }).getByRole("link", { name: "PDF" });
  const receipt = await page.request.get((await receiptLink.getAttribute("href")) as string);
  expect(receipt.headers()["content-type"]).toBe("application/pdf");
  expect((await receipt.body()).subarray(0, 5).toString()).toBe("%PDF-");

  // Support message linked to the RDP.
  await page.goto(`/espace/support?rdp=${order.reference}`);
  await page.getByLabel("Sujet").fill("Question de test");
  await page.getByLabel("Message").fill("Ceci est un message de test envoyé par Playwright.");
  await page.getByRole("button", { name: "Envoyer" }).click();
  await expect(page.getByText(/Message envoyé/)).toBeVisible();
  const request = await withDb((db) => db.supportRequest.findFirstOrThrow({ where: { user: { email: order.email } }, include: { order: true } }));
  expect(request.order?.reference).toBe(order.reference);

  // Password reveals are recorded in the order timeline.
  const events = await withDb((db) => db.serverEvent.findMany({ where: { order: { reference: order.reference }, type: { startsWith: "server.password_reveal" } } }));
  expect(events.map((e) => e.type).sort()).toEqual(["server.password_reveal_failed", "server.password_revealed"]);
});

test("the public guide explains every platform", async ({ page }) => {
  await page.goto("/guide");
  for (const heading of ["Windows", "macOS, iPhone et iPad", "Android", "Linux", "Une fois connecté"]) {
    await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
  }
  await expect(page.getByText(/mstsc/)).toBeVisible();
  await expect(page.getByText(/Remmina/).first()).toBeVisible();
});
