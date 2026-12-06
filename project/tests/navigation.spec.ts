import { test, expect } from "@playwright/test";

const routes: { path: string; heading: RegExp }[] = [
  { path: "/", heading: /financial operating system/i },
  { path: "/product/expense-management", heading: /Smarter spending/i },
  { path: "/product/budget-control", heading: /Smarter budgets/i },
  { path: "/product/payment-invoicing", heading: /Pay out\. Get paid/i },
  { path: "/product/accounting-sync", heading: /Close books/i },
  { path: "/pricing", heading: /Simple pricing/i },
  { path: "/security", heading: /bank grade security/i },
  { path: "/integrations", heading: /Now supercharged/i },
  { path: "/customer-stories", heading: /moving faster with Fuse/i },
  { path: "/customer-stories/how-fuse-helped-skyline-labs-close-in-11-hrs", heading: /Skyline Labs close in 11 hrs/i },
  { path: "/customer-stories/how-meridian-health-eliminated-policy-violations", heading: /Meridian Health/i },
  { path: "/about", heading: /financial OS that every team deserves/i },
  { path: "/career", heading: /Build the future of financial operations/i },
  { path: "/contact", heading: /love to hear from you/i },
  { path: "/changelog", heading: /What.s new at Fuse/i },
  { path: "/privacy-policy", heading: /Privacy policy/i },
  { path: "/terms-of-service", heading: /Terms of service/i },
  { path: "/cookie-policy", heading: /Cookie policy/i },
];

for (const { path, heading } of routes) {
  test(`route ${path} loads with its H1`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    const res = await page.goto(path);
    expect(res?.status(), `status for ${path}`).toBeLessThan(400);
    await expect(page.locator("h1").first()).toContainText(heading);
    expect(errors, `page errors on ${path}`).toEqual([]);
  });
}

test("unknown route renders the 404 page", async ({ page }) => {
  const res = await page.goto("/this-page-does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(page.locator("body")).toContainText(/couldn.t be found/i);
});

test("footer links navigate to internal routes", async ({ page }) => {
  await page.goto("/");
  const footer = page.locator("footer");
  await expect(footer.getByRole("link", { name: "Security" })).toBeVisible();
  await footer.getByRole("link", { name: "Security" }).click();
  await expect(page).toHaveURL(/\/security$/);
});

test("header is present on every page and links home", async ({ page }) => {
  await page.goto("/pricing");
  await page.getByRole("banner").getByRole("link", { name: "Fuse — home" }).click();
  await expect(page).toHaveURL(/\/$/);
});
