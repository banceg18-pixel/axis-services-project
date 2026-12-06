import { test, expect } from "@playwright/test";

/**
 * Component interaction workflows: FAQ accordion, testimonial slider,
 * animated stat counters, and the home section inventory.
 */

test("home renders every major section", async ({ page }) => {
  await page.goto("/");
  for (const heading of [
    "Built for Speed, Designed for Premium Comfort",
    "Driven by Quality, Inspired by Riders",
    "Designed for Comfort & Performance",
    "Start Your Ride Today with FoxBike",
    "Explore Our Premium Bikes",
    "Enhance Every Journey with FoxBike",
    "Loved by Cyclists Everywhere Worldwide",
    "Frequently Asked Questions",
    "Don't Wait — Start Riding Now",
  ]) {
    await expect(page.getByRole("heading", { name: heading }).first()).toBeVisible();
  }
});

test.describe("FAQ accordion", () => {
  test("first item is open; opening another closes it (single-open)", async ({ page }) => {
    await page.goto("/");
    const triggers = page.getByTestId("faq-trigger");
    await triggers.first().scrollIntoViewIfNeeded();

    // First answer visible by default.
    await expect(page.getByTestId("faq-answer").first()).toBeVisible();
    await expect(triggers.first()).toHaveAttribute("aria-expanded", "true");

    // Open the third item.
    await triggers.nth(2).click();
    await expect(triggers.nth(2)).toHaveAttribute("aria-expanded", "true");
    await expect(triggers.first()).toHaveAttribute("aria-expanded", "false");
  });

  test("clicking an open item closes it", async ({ page }) => {
    await page.goto("/");
    const triggers = page.getByTestId("faq-trigger");
    await triggers.first().scrollIntoViewIfNeeded();
    await triggers.first().click(); // was open -> close
    await expect(triggers.first()).toHaveAttribute("aria-expanded", "false");
  });
});

test("testimonial slider advances to a different portrait", async ({ page }) => {
  await page.goto("/");
  const slider = page.getByTestId("testimonial-slider");
  await slider.scrollIntoViewIfNeeded();

  // Initially shows portrait 1.
  await expect(slider.locator('img[src*="person-1"]')).toBeVisible();
  await page.getByRole("button", { name: "Next testimonial" }).click();
  await expect(slider.locator('img[src*="person-2"]')).toBeVisible();
});

test("stat counters reach their final values when scrolled into view", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Bikes Sold").scrollIntoViewIfNeeded();
  await expect(page.getByText("200+")).toBeVisible();
  await expect(page.getByText("98%")).toBeVisible();
});
