import { test, expect } from "@playwright/test";

/**
 * Route-level checks: every discovered route loads, renders its primary
 * content, and survives a direct reload.
 */

const routes = [
  { path: "/", heading: "Built for Speed, Designed for Premium Comfort" },
  { path: "/product", heading: "Your Next Ride Starts Here" },
  { path: "/product/velocity-x-cycle", heading: "Velocity X Cycle" },
  { path: "/product/trailnova-x", heading: "TrailNova X" },
  { path: "/product/urbanride-elite", heading: "UrbanRide Elite" },
  { path: "/product/stormpeak-pro", heading: "StormPeak Pro" },
  { path: "/product/ridevolt", heading: "RideVolt" },
  { path: "/product/urbanvolt-x", heading: "UrbanVolt X" },
  { path: "/contact", heading: "Get in Touch with FoxBike Today." },
];

for (const route of routes) {
  test(`route ${route.path} loads and shows its heading`, async ({ page }) => {
    const res = await page.goto(route.path);
    expect(res?.status()).toBeLessThan(400);
    await expect(page.getByRole("heading", { name: route.heading, exact: false }).first()).toBeVisible();
    // Header + footer present on every route.
    await expect(page.getByRole("link", { name: "FoxBike home" }).first()).toBeVisible();
    await expect(page.getByText("Premium cycles crafted for every rider")).toBeVisible();
  });
}

test("unknown route renders the 404 page with a 404 status", async ({ page }) => {
  const res = await page.goto("/this-route-does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Sorry, we cannot find this page" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to home" })).toBeVisible();
});

test("footer /404 link opens the 404 page", async ({ page }) => {
  const res = await page.goto("/404");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Sorry, we cannot find this page" })).toBeVisible();
});

test("no reference brand name leaks into the rendered home page", async ({ page }) => {
  await page.goto("/");
  const body = (await page.locator("body").innerText()).toLowerCase();
  expect(body).not.toContain("cyclezone");
  expect(body).toContain("foxbike");
});
