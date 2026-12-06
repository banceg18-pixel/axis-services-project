import { expect, test } from "@playwright/test";
import { confirmDetails, normalize, pickDuration, pickFirst, priceRegex, registerInFunnel, withDb } from "./helpers";

// Phase 2 acceptance: a customer reaches the summary with the right price,
// in EUR and in USD (docs/RDPFLEX_SPEC.md §13). Runs against the seeded
// catalog in simulated mode.

test("door A: offer → summary with the right price in EUR then USD", async ({ page }) => {
  await page.goto("/commander?offre=basique&devise=EUR");
  // The offer fills step 1: the funnel opens on the city step.
  await expect(page.getByRole("heading", { name: "Choisissez la ville" })).toBeVisible();
  await pickFirst(page, "ville");
  await page.getByRole("button", { name: "Continuer" }).click();

  await expect(page.getByRole("heading", { name: "Choisissez la durée" })).toBeVisible();
  const eurPrice = await pickDuration(page, 30);
  // The summary follows the selection immediately.
  await expect(page.getByRole("complementary").or(page.locator("[aria-live=polite]")).first()).toContainText(eurPrice.split(" ")[0]);
  const durationUrl = page.url();
  await page.getByRole("button", { name: "Continuer" }).click();

  await registerInFunnel(page);
  await confirmDetails(page, "e2e-test");

  await expect(page.getByTestId("order-total")).toHaveText(priceRegex(eurPrice));
  await expect(page.getByText("Nom du RDP")).toBeVisible();
  // The frozen quote keeps the chosen plan internally: nothing of it reaches the page.
  expect((await page.content()).match(/vultr|contabo|ovh/i)?.[0] ?? null).toBeNull();
  await expect(page.getByText("E2E-TEST")).toBeVisible();
  // Email not verified yet: payment is blocked.
  await expect(page.getByRole("button", { name: /^Payer \d/ })).toBeDisabled();
  await expect(page.getByText("Confirmez votre adresse e-mail")).toBeVisible();

  // USD: the quote is frozen again in dollars and matches the USD price of the funnel.
  await page.getByRole("button", { name: "Payer en USD" }).click();
  await expect(page.getByTestId("order-total")).toContainText("$");
  const usdTotal = normalize(await page.getByTestId("order-total").innerText());

  await page.goto(durationUrl.replace("devise=EUR", "devise=USD"));
  const usdPrice = await pickDuration(page, 30);
  expect(usdTotal).toBe(usdPrice);
});

test("door B: free configuration → summary", async ({ page }) => {
  await page.goto("/commander?config=libre&devise=EUR");
  await expect(page.getByRole("heading", { name: "Choisissez votre configuration" })).toBeVisible();
  await expect(page.getByLabel("Processeurs", { exact: true })).toBeVisible();
  // Pick a bigger tier: the cascade only offers memory that exists with it.
  const cpuOptions = await page.getByLabel("Processeurs", { exact: true }).locator("option").allInnerTexts();
  await page.getByLabel("Processeurs", { exact: true }).selectOption({ label: cpuOptions[1] ?? cpuOptions[0] });
  await page.getByRole("button", { name: "Continuer" }).click();

  await expect(page.getByRole("heading", { name: "Choisissez la ville" })).toBeVisible();
  await pickFirst(page, "ville");
  await page.getByRole("button", { name: "Continuer" }).click();
  const days = Number(await page.locator('input[name="duree"]').last().getAttribute("value"));
  const price = await pickDuration(page, days);
  await page.getByRole("button", { name: "Continuer" }).click();

  await registerInFunnel(page);
  await confirmDetails(page);
  await expect(page.getByText("Configuration libre")).toBeVisible();
  await expect(page.getByTestId("order-total")).toHaveText(priceRegex(price));
});

test("a reload keeps the funnel state", async ({ page }) => {
  await page.goto("/commander?offre=premium&devise=EUR");
  await pickFirst(page, "ville");
  await page.getByRole("button", { name: "Continuer" }).click();
  await expect(page.getByRole("heading", { name: "Choisissez la durée" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Choisissez la durée" })).toBeVisible();
  // Back once the reloaded page is fully loaded (a cold first run could fire it mid-hydration).
  await page.waitForLoadState("networkidle");
  await page.goBack();
  await expect(page.getByRole("heading", { name: "Choisissez la ville" })).toBeVisible();
});

test("an expired quote must be refreshed before paying", async ({ page }) => {
  // Order through door A, then age the frozen quote directly in the database.
  await page.goto("/commander?offre=basique&devise=EUR");
  await pickFirst(page, "ville");
  await page.getByRole("button", { name: "Continuer" }).click();
  const price = await pickDuration(page, 30);
  await page.getByRole("button", { name: "Continuer" }).click();
  await registerInFunnel(page);
  await confirmDetails(page);
  const reference = page.url().split("/").pop() as string;

  await withDb(async (db) => {
    const order = await db.order.findUniqueOrThrow({ where: { reference }, select: { quoteId: true } });
    await db.quote.update({ where: { id: order.quoteId as string }, data: { expiresAt: new Date(Date.now() - 60_000) } });
  });
  await page.reload();
  await expect(page.getByText("Ce prix n'est plus garanti")).toBeVisible();
  await page.getByRole("button", { name: "Actualiser le prix" }).click();
  await expect(page.getByText(/Prix garanti jusqu'à/)).toBeVisible();
  await expect(page.getByTestId("order-total")).toHaveText(priceRegex(price));
});
