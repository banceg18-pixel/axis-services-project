import { test, expect } from "@playwright/test";

/**
 * End-to-end product discovery → detail → action workflow.
 */

test("home featured card leads to its detail page", async ({ page }) => {
  await page.goto("/");
  const card = page.locator('[data-testid="product-card"]').first();
  const slug = await card.getAttribute("data-slug");
  await card.click();
  await expect(page).toHaveURL(new RegExp(`/product/${slug}$`));
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("listing → StormPeak detail shows correct data, then Back returns", async ({ page }) => {
  await page.goto("/product");

  // All six products are listed.
  await expect(page.locator('[data-testid="product-card"]')).toHaveCount(6);

  await page.locator('[data-testid="product-card"][data-slug="stormpeak-pro"]').click();
  await expect(page).toHaveURL(/\/product\/stormpeak-pro$/);
  await expect(page.getByRole("heading", { name: "StormPeak Pro" })).toBeVisible();
  await expect(page.getByText("Off-Road Cycle", { exact: true })).toBeVisible();
  await expect(page.getByText("$1,099")).toBeVisible();
  // Feature list rendered.
  await expect(page.getByRole("heading", { name: "Carbon Alloy Frame" })).toBeVisible();

  // Back returns to the listing.
  await page.getByRole("link", { name: /Back/ }).click();
  await expect(page).toHaveURL(/\/product$/);
  await expect(page.locator('[data-testid="product-card"]')).toHaveCount(6);
});

test("product gallery switches the active image on thumbnail click", async ({ page }) => {
  await page.goto("/product/velocity-x-cycle");
  const thumbs = page.locator('[data-testid="gallery-thumb"]');
  await expect(thumbs).toHaveCount(2);

  await expect(thumbs.nth(0)).toHaveAttribute("aria-pressed", "true");
  await thumbs.nth(1).click();
  await expect(thumbs.nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(thumbs.nth(0)).toHaveAttribute("aria-pressed", "false");
});

test('"Book your cycle" routes to the contact page', async ({ page }) => {
  await page.goto("/product/trailnova-x");
  await page.getByRole("link", { name: /Book your cycle/ }).click();
  await expect(page).toHaveURL(/\/contact$/);
  await expect(page.getByTestId("contact-form")).toBeVisible();
});

test("product detail survives a direct reload", async ({ page }) => {
  await page.goto("/product/ridevolt");
  await page.reload();
  await expect(page.getByRole("heading", { name: "RideVolt" })).toBeVisible();
  await expect(page.getByText("Racing Bike")).toBeVisible();
});
