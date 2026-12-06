import { test, expect } from "@playwright/test";

/**
 * End-to-end purchase workflow with Bridge-style bank-transfer initiation:
 * add to cart → cart → checkout (details) → redirect to bank (sandbox) →
 * validate transfer → Bridge webhook marks the order paid → return page polls
 * the server status → confirmation popup → cart cleared.
 */

async function fillShipping(page: import("@playwright/test").Page) {
  await page.locator('input[name="name"]').fill("Jane Rider");
  await page.locator('input[name="email"]').fill("jane@foxbike.com");
  await page.locator('input[name="address"]').fill("123 Market St");
  await page.locator('input[name="city"]').fill("New York");
  await page.locator('input[name="zip"]').fill("10001");
}

test("full happy path: add → cart → checkout → bank → webhook → confirmation", async ({ page }) => {
  await page.goto("/product/stormpeak-pro"); // $1,099
  await page.getByTestId("add-to-cart").click();
  await expect(page.getByTestId("cart-count")).toHaveText("1");

  await page.getByTestId("cart-button").click();
  await expect(page).toHaveURL(/\/cart$/);
  await page.getByRole("link", { name: "Proceed to checkout" }).click();
  await expect(page).toHaveURL(/\/checkout$/);

  await fillShipping(page);
  await expect(page.getByTestId("checkout-total")).toContainText("1,099");
  await page.getByTestId("to-payment").click();

  // Redirected to the bank (sandbox simulator), pre-filled with the reference.
  await expect(page).toHaveURL(/\/bank-sim\?o=/, { timeout: 15000 });
  await expect(page.getByTestId("bank-form")).toBeVisible();
  await expect(page.getByTestId("bank-reference")).toContainText("FB-");

  await page.getByTestId("bank-approve").click();

  // Back on the merchant return page; status is confirmed by a signed result.
  await expect(page).toHaveURL(/\/checkout\/return\?r=/, { timeout: 15000 });
  await expect(page.getByTestId("success-modal")).toBeVisible({ timeout: 15000 });
  await expect(page.getByTestId("success-modal")).toContainText("Payment successful");

  await page.getByTestId("success-close").click();
  await expect(page.getByTestId("success-modal")).toHaveCount(0);
  await expect(page.getByTestId("order-id")).toContainText("FB-");

  // Cart cleared after a paid order.
  await expect(page.getByTestId("cart-count")).toHaveCount(0);
});

test("refusing the transfer at the bank shows a failed payment", async ({ page }) => {
  await page.goto("/product/urbanride-elite");
  await page.getByTestId("add-to-cart").click();
  await page.getByTestId("cart-button").click();
  await page.getByRole("link", { name: "Proceed to checkout" }).click();
  await fillShipping(page);
  await page.getByTestId("to-payment").click();

  await expect(page).toHaveURL(/\/bank-sim\?o=/, { timeout: 15000 });
  await page.getByTestId("bank-decline").click();

  await expect(page).toHaveURL(/\/checkout\/return\?r=/, { timeout: 15000 });
  await expect(page.getByTestId("payment-failed")).toBeVisible({ timeout: 15000 });
});

test('"Buy now" goes straight to checkout with the item', async ({ page }) => {
  await page.goto("/product/trailnova-x");
  await page.getByTestId("buy-now").click();
  await expect(page).toHaveURL(/\/checkout$/);
  await expect(page.getByTestId("checkout-total")).toBeVisible();
});

test("cart quantity change recalculates line and totals", async ({ page }) => {
  await page.goto("/product/velocity-x-cycle"); // $899
  await page.getByTestId("add-to-cart").click();
  await page.getByTestId("cart-button").click();

  await page.getByRole("button", { name: "Increase quantity" }).first().click();
  await expect(page.getByTestId("line-qty")).toHaveText("2");
  await expect(page.getByTestId("line-total")).toContainText("1,798"); // 899 × 2
});

test("remove item empties the cart", async ({ page }) => {
  await page.goto("/product/velocity-x-cycle");
  await page.getByTestId("add-to-cart").click();
  await page.getByTestId("cart-button").click();
  await page.getByTestId("remove-item").click();
  await expect(page.getByTestId("cart-empty")).toBeVisible();
});

test("checkout requires the shipping details", async ({ page }) => {
  await page.goto("/product/velocity-x-cycle");
  await page.getByTestId("add-to-cart").click();
  await page.getByTestId("cart-button").click();
  await page.getByRole("link", { name: "Proceed to checkout" }).click();

  await page.getByTestId("to-payment").click();
  await expect(page.getByText("Please enter your full name.")).toBeVisible();
  await expect(page).toHaveURL(/\/checkout$/);
});

test("empty cart cannot reach checkout", async ({ page }) => {
  await page.goto("/checkout");
  await expect(page).toHaveURL(/\/cart$/);
  await expect(page.getByTestId("cart-empty")).toBeVisible();
});

test("webhook with an invalid signature is rejected (401)", async ({ request }) => {
  const res = await request.post("/api/webhooks/bridge", {
    headers: { "Content-Type": "application/json", "BridgeApi-Signature": "v1=DEADBEEF" },
    data: { type: "payment.transaction.updated", content: { client_reference: "FB-NOPE", status: "ACSC" } },
  });
  expect(res.status()).toBe(401);
});
