import { test, expect } from "@playwright/test";

/**
 * Navigation workflows: header links, logo-home, footer links, and the
 * mobile menu overlay (open → navigate → close, Escape, scroll lock).
 */

test.describe("desktop navigation", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 768, "desktop-only nav");

  test("header nav goes to Product and Contact", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("banner").getByRole("link", { name: "Product", exact: true }).click();
    await expect(page).toHaveURL(/\/product$/);
    await expect(page.getByRole("heading", { name: "Your Next Ride Starts Here" })).toBeVisible();

    await page.getByRole("banner").getByRole("link", { name: "Contact Us" }).click();
    await expect(page).toHaveURL(/\/contact$/);
  });

  test("logo returns to home from an inner route", async ({ page }) => {
    await page.goto("/contact");
    await page.getByRole("link", { name: "FoxBike home" }).first().click();
    await expect(page).toHaveURL(/\/$|\/$/);
    await expect(page.getByRole("heading", { name: /Built for Speed/ })).toBeVisible();
  });

  test("footer link opens a product detail route", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("contentinfo").getByRole("link", { name: "Product Detail" }).first().click();
    await expect(page).toHaveURL(/\/product\/velocity-x-cycle$/);
    await expect(page.getByRole("heading", { name: "Velocity X Cycle" })).toBeVisible();
  });
});

test.describe("mobile menu", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) >= 768, "mobile-only menu");

  test("hamburger opens the overlay, navigates, and closes", async ({ page }) => {
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Open menu" });
    await expect(toggle).toBeVisible();
    await toggle.click();

    const menu = page.locator("#mobile-menu");
    await expect(menu).toBeVisible();
    await expect(menu.getByRole("link", { name: "Product", exact: true })).toBeVisible();

    await menu.getByRole("link", { name: "Product", exact: true }).click();
    await expect(page).toHaveURL(/\/product$/);
    // Overlay closes after navigation.
    await expect(page.locator("#mobile-menu")).toHaveCount(0);
  });

  test("Escape closes the overlay", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(page.locator("#mobile-menu")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("#mobile-menu")).toHaveCount(0);
  });

  test("body scroll is locked while the overlay is open", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(page.locator("#mobile-menu")).toBeVisible();
    const overflow = await page.evaluate(() => document.body.style.overflow);
    expect(overflow).toBe("hidden");
  });
});
