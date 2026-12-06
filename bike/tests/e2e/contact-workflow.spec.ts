import { test, expect } from "@playwright/test";

/**
 * Contact form workflow: invalid submissions surface errors; a valid
 * submission is really processed by /api/contact and acknowledged.
 */

const nameInput = 'input[name="name"]';
const emailInput = 'input[name="email"]';
const bikeSelect = 'select[name="bike"]';
const messageInput = 'textarea[name="message"]';

test("empty submission shows required-field errors and does not navigate", async ({ page }) => {
  await page.goto("/contact");
  await page.getByTestId("contact-submit").click();

  await expect(page.getByText("Please enter your name.")).toBeVisible();
  await expect(page.getByText("Please enter your email.")).toBeVisible();
  await expect(page.getByText("Please enter a message.")).toBeVisible();
  await expect(page).toHaveURL(/\/contact$/);
});

test("invalid email is rejected", async ({ page }) => {
  await page.goto("/contact");
  await page.locator(nameInput).fill("Jane Rider");
  await page.locator(emailInput).fill("not-an-email");
  await page.locator(messageInput).fill("I would like to know more.");
  await page.getByTestId("contact-submit").click();

  await expect(page.getByText("Please enter a valid email address.")).toBeVisible();
  await expect(page.getByTestId("contact-success")).toHaveCount(0);
});

test("valid submission is processed and acknowledged, then the form resets", async ({ page }) => {
  await page.goto("/contact");
  await page.locator(nameInput).fill("Jane Rider");
  await page.locator(emailInput).fill("jane@foxbike.com");
  await page.locator(bikeSelect).selectOption("Velocity X Cycle");
  await page.locator(messageInput).fill("I would like to book a test ride, please.");

  const [response] = await Promise.all([
    page.waitForResponse((r) => r.url().includes("/api/contact") && r.request().method() === "POST"),
    page.getByTestId("contact-submit").click(),
  ]);
  expect(response.status()).toBe(200);

  await expect(page.getByTestId("contact-success")).toBeVisible();
  // Fields cleared after success.
  await expect(page.locator(nameInput)).toHaveValue("");
  await expect(page.locator(messageInput)).toHaveValue("");
});

test("errors clear as the user corrects a field", async ({ page }) => {
  await page.goto("/contact");
  await page.getByTestId("contact-submit").click();
  await expect(page.getByText("Please enter your name.")).toBeVisible();
  await page.locator(nameInput).fill("Jane");
  await expect(page.getByText("Please enter your name.")).toHaveCount(0);
});
