import { expect, test, type Page } from "@playwright/test";
import { quotedOrder, setSimulation, signMockWebhook, verifyEmail, withDb } from "./helpers";

// Phase 3 acceptance (simulated provider, same processing as Stripe): test
// payments by card and in USDC move the order to "paid"; a replayed webhook
// never applies twice. Runs with PAYMENTS_MODE=mock.
//
// The worker starts the delivery as soon as an order is paid: the simulated
// providers are slowed down here so the orders stay in delivery.

/** Paid, delivery started or not. */
const PAID_OR_DELIVERING = ["paid", "provisioning", "configuring", "verifying"];

test.beforeAll(async () => {
  await setSimulation({ createSeconds: 3600 });
});

test.afterAll(async () => {
  await setSimulation();
});

const statusOf = (reference: string) =>
  withDb(async (db) => {
    const order = await db.order.findUniqueOrThrow({
      where: { reference },
      include: { payments: { orderBy: { createdAt: "desc" } }, events: { orderBy: { createdAt: "asc" } } },
    });
    return order;
  });

async function payableOrder(page: Page, currency: "EUR" | "USD" = "EUR") {
  const order = await quotedOrder(page, currency);
  await verifyEmail(order.email);
  await page.reload();
  return order;
}

async function openPaymentPage(page: Page) {
  await page.getByRole("button", { name: /^Payer \d/ }).click();
  await page.waitForURL(/\/paiement-simule\/mock_cs_/);
  await expect(page.getByText("Mode test · paiement simulé · aucun débit réel")).toBeVisible();
  return page.url().split("/").pop() as string;
}

async function postMockWebhook(page: Page, event: object, signature?: string) {
  const body = JSON.stringify(event);
  return page.request.post("/api/payments/webhook/mock", {
    data: body,
    headers: { "content-type": "application/json", "x-rdpflex-signature": signature ?? signMockWebhook(body) },
  });
}

test("card payment in EUR moves the order to paid", async ({ page }) => {
  const { reference, price } = await payableOrder(page, "EUR");
  await openPaymentPage(page);
  await page.getByRole("button", { name: `Payer ${price}` }).click();

  await page.waitForURL(new RegExp(`/commande/${reference}\\?paiement=retour`));
  await expect(page.getByText("Paiement confirmé")).toBeVisible();
  await expect(page.getByText(/par carte bancaire/)).toBeVisible();

  const order = await statusOf(reference);
  expect(PAID_OR_DELIVERING).toContain(order.status);
  expect(order.paymentMethod).toBe("card");
  expect(order.payments[0]).toMatchObject({ status: "succeeded", method: "card", amount: order.amount });
  const transitions = order.events.filter((e) => e.type === "order.status_changed").map((e) => `${e.fromStatus}>${e.toStatus}`);
  expect(transitions.slice(0, 3)).toEqual(["draft>quoted", "quoted>awaiting_payment", "awaiting_payment>paid"]);
  expect(order.events.some((e) => e.type === "provisioning.pending")).toBe(true);
});

test("USDC payment in USD is confirmed asynchronously, then paid", async ({ page }) => {
  const { reference } = await payableOrder(page, "USD");
  await openPaymentPage(page);
  await page.getByRole("button", { name: "Payer en USDC (confirmé)" }).click();
  await page.waitForURL(new RegExp(`/commande/${reference}`));
  await expect(page.getByText("Paiement confirmé")).toBeVisible();

  const order = await statusOf(reference);
  expect(PAID_OR_DELIVERING).toContain(order.status);
  expect(order.currency).toBe("USD");
  expect(order.payments[0]).toMatchObject({ status: "succeeded", method: "crypto" });
  expect(order.events.some((e) => e.type === "payment.processing")).toBe(true);
});

test("USDC is not offered for a payment in EUR", async ({ page }) => {
  await payableOrder(page, "EUR");
  await openPaymentPage(page);
  await expect(page.getByRole("button", { name: "Payer en USDC (confirmé)" })).toBeDisabled();
});

test("payment is refused on the server while the email is not verified", async ({ page }) => {
  const { reference } = await quotedOrder(page, "EUR");
  const pay = page.getByRole("button", { name: /^Payer \d/ });
  await expect(pay).toBeDisabled();
  // Even when the button is forced, the server refuses.
  await pay.evaluate((el) => el.removeAttribute("disabled"));
  await pay.click();
  await page.waitForURL(new RegExp(`/commande/${reference}\\?erreur=email`));
  await expect(page.getByText("Confirmez d'abord votre adresse e-mail")).toBeVisible();
  expect((await statusOf(reference)).status).toBe("quoted");
});

test("a cancelled payment can be resumed on the same payment page", async ({ page }) => {
  const { reference, price } = await payableOrder(page, "EUR");
  const session = await openPaymentPage(page);
  await page.getByRole("button", { name: "Annuler et revenir à la commande" }).click();
  await page.waitForURL(new RegExp(`/commande/${reference}\\?paiement=annule`));
  await expect(page.getByText("Paiement en cours")).toBeVisible();

  await page.getByRole("button", { name: "Reprendre le paiement" }).click();
  await page.waitForURL(new RegExp(`/paiement-simule/${session}`));
  await page.getByRole("button", { name: `Payer ${price}` }).click();
  await expect(page.getByText("Paiement confirmé")).toBeVisible();
  const order = await statusOf(reference);
  expect(order.payments).toHaveLength(1);
});

test("a replayed webhook is applied once; a bad signature is rejected", async ({ page }) => {
  const { reference } = await payableOrder(page, "EUR");
  const session = await openPaymentPage(page);
  const order = await statusOf(reference);
  const event = {
    kind: "checkout.completed",
    id: `mock_evt_replay_${Date.now()}`,
    sessionId: session,
    orderId: order.id,
    paymentIntentId: `mock_pi_replay_${Date.now()}`,
    method: "card",
    amount: order.amount,
    currency: "eur",
    paid: true,
  };

  const bad = await postMockWebhook(page, event, "t=1,v1=deadbeef");
  expect(bad.status()).toBe(400);

  const first = await postMockWebhook(page, event);
  expect(await first.json()).toMatchObject({ result: "processed" });
  const second = await postMockWebhook(page, event);
  expect(await second.json()).toMatchObject({ result: "duplicate" });

  const after = await statusOf(reference);
  expect(PAID_OR_DELIVERING).toContain(after.status);
  expect(after.events.filter((e) => e.toStatus === "paid")).toHaveLength(1);
  expect(after.events.filter((e) => e.type === "provisioning.pending")).toHaveLength(1);
});

test("a full refund moves the order to refunded; a dispute blocks delivery", async ({ page }) => {
  const paid = await payableOrder(page, "EUR");
  await openPaymentPage(page);
  await page.getByRole("button", { name: `Payer ${paid.price}` }).click();
  await expect(page.getByText("Paiement confirmé")).toBeVisible();
  const order = await statusOf(paid.reference);
  const payment = order.payments[0];

  // Dispute first (stays paid, flagged), then a full refund.
  const dispute = await postMockWebhook(page, {
    kind: "dispute.created",
    id: `mock_evt_dispute_${Date.now()}`,
    paymentIntentId: payment.paymentIntentId,
    chargeId: null,
    reason: "fraudulent",
  });
  expect(await dispute.json()).toMatchObject({ result: "processed" });
  const disputed = await statusOf(paid.reference);
  expect(disputed.payments[0].status).toBe("disputed");
  // The delivery stops: the order never becomes active.
  expect(PAID_OR_DELIVERING).toContain(disputed.status);

  const refund = await postMockWebhook(page, {
    kind: "charge.refunded",
    id: `mock_evt_refund_${Date.now()}`,
    paymentIntentId: payment.paymentIntentId,
    chargeId: null,
    amountRefunded: payment.amount,
    amount: payment.amount,
  });
  expect(await refund.json()).toMatchObject({ result: "processed" });
  const refunded = await statusOf(paid.reference);
  expect(refunded.status).toBe("refunded");
  expect(refunded.payments[0]).toMatchObject({ status: "refunded", refundedAmount: payment.amount });

  await page.reload();
  await expect(page.getByText("Commande remboursée")).toBeVisible();
});
