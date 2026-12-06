import { test, expect } from "@playwright/test";

test.describe("interactive behaviours", () => {
  test("hero email capture validates and confirms", async ({ page }) => {
    await page.goto("/");
    const input = page.getByPlaceholder("Enter your email");
    await input.fill("not-an-email");
    await page.getByRole("button", { name: "Get started free" }).first().click();
    await expect(page.getByText(/valid email address/i)).toBeVisible();
    await input.fill("jane@company.com");
    await page.getByRole("button", { name: "Get started free" }).first().click();
    await expect(page.getByText(/Thanks! We'll be in touch/i)).toBeVisible();
  });

  test("pricing FAQ accordion expands an answer", async ({ page }) => {
    await page.goto("/pricing");
    const trigger = page.getByRole("button", { name: /Is the free plan really free/i });
    await trigger.scrollIntoViewIfNeeded();
    await trigger.click();
    await expect(page.getByText(/free forever for teams of up to 5/i)).toBeVisible();
  });

  test("integrations category filter narrows results", async ({ page }) => {
    await page.goto("/integrations");
    await expect(page.getByRole("heading", { name: "QuickBooks" })).toBeVisible();
    await page.getByRole("button", { name: /Payroll \(/ }).first().click();
    await expect(page.getByRole("heading", { name: "Gusto" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "QuickBooks" })).toHaveCount(0);
  });

  test("changelog type filter works", async ({ page }) => {
    await page.goto("/changelog");
    await page.getByRole("button", { name: "Bug Fix", exact: true }).click();
    await expect(page.getByRole("heading", { name: /Approval workflow fixes/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: /Advanced budget alerts/i })).toHaveCount(0);
  });

  test("customer-stories industry filter works", async ({ page }) => {
    await page.goto("/customer-stories");
    await page.getByRole("button", { name: "Healthcare", exact: true }).click();
    await expect(page.getByText(/Meridian Health eliminated policy violations/i)).toBeVisible();
  });

  test("contact form shows validation then success", async ({ page }) => {
    await page.goto("/contact");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText("First name is required")).toBeVisible();

    await page.getByLabel(/First name/).fill("Jane");
    await page.getByLabel(/Last name/).fill("Doe");
    await page.getByLabel(/Work email/).fill("jane@company.com");
    await page.getByLabel(/Phone number/).fill("5550001234");
    await page.getByLabel(/Company/).fill("Acme Inc.");
    // team size select (Base UI) — open via its associated label/trigger
    await page.getByLabel(/Team size/).click();
    await page.getByRole("option", { name: "20-100" }).click();
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText(/Message received/i)).toBeVisible();
  });
});

test.describe("mobile navigation", () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test("hamburger opens the drawer and navigates", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    const drawer = page.getByRole("dialog");
    await expect(drawer).toBeVisible();
    await drawer.getByRole("link", { name: "Pricing" }).click();
    await expect(page).toHaveURL(/\/pricing$/);
  });
});
