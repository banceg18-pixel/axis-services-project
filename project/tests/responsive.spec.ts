import { test, expect } from "@playwright/test";

const viewports = [
  { name: "1440", width: 1440, height: 900 },
  { name: "1366", width: 1366, height: 768 },
  { name: "1024", width: 1024, height: 768 },
  { name: "768", width: 768, height: 1024 },
  { name: "390", width: 390, height: 844 },
  { name: "360", width: 360, height: 800 },
];

const paths = ["/", "/pricing", "/product/expense-management", "/integrations", "/contact", "/customer-stories"];

for (const vp of viewports) {
  for (const path of paths) {
    test(`no horizontal overflow @${vp.name} ${path}`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      const overflow = await page.evaluate(() => {
        const d = document.documentElement;
        // allow 1px rounding tolerance
        return d.scrollWidth - d.clientWidth;
      });
      expect(overflow, `horizontal overflow on ${path} @${vp.name}`).toBeLessThanOrEqual(1);
    });
  }
}
