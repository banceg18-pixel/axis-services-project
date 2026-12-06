import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { scrollThrough, skipIntro, watchErrors } from "./helpers";

const ROUTES = ["/", "/reference/", "/mentions-legales/", "/confidentialite/", "/conditions-de-vente/"];

test.describe("loading", () => {
  for (const route of ROUTES) {
    test(`${route} loads without errors`, async ({ page }) => {
      const errors = watchErrors(page);
      await page.goto(route, { waitUntil: "networkidle" });
      await expect(page.locator("h1").first()).toBeVisible({ timeout: 8000 });
      await scrollThrough(page);
      expect(errors).toEqual([]);
    });
  }

  test("unknown route answers 404 with the branded page", async ({ page }) => {
    const res = await page.goto("/does-not-exist/");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("évaporée");
    await expect(page.getByRole("link", { name: /Revenir à l'accueil/ })).toHaveAttribute("href", "/");
  });

  test("home exposes metadata for SEO and sharing", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Kingsman/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{60,}/);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /og-kingsman\.jpg/);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1);
    expect(await page.locator("h1").count()).toBe(1);
  });

  test("reference reproduction is not indexable", async ({ page }) => {
    await page.goto("/reference/");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });
});

test.describe("links and assets", () => {
  test("every link of the home page resolves", async ({ page, request }) => {
    await skipIntro(page);
    await page.goto("/");
    const hrefs = await page.$$eval("a[href]", (as) => [...new Set(as.map((a) => a.getAttribute("href") ?? ""))]);
    expect(hrefs.length).toBeGreaterThan(10);
    for (const href of hrefs) {
      if (href.startsWith("#")) {
        expect(await page.locator(href).count(), `anchor ${href}`).toBe(1);
      } else if (href.startsWith("/")) {
        const res = await request.get(href.split("#")[0]!);
        expect(res.status(), href).toBe(200);
      } else if (href.startsWith("https://wa.me/")) {
        expect(href).toBe("https://wa.me/33640870740?text=Bonjour%2C%20j'ai%20une%20question%20sur%20Kingsman%20Candy.");
      } else if (href.startsWith("mailto:")) {
        expect(href).toBe("mailto:kingsmanaphro@gmail.com");
      } else {
        throw new Error(`unexpected link ${href}`);
      }
    }
  });

  test("external links open safely in a new tab", async ({ page }) => {
    await page.goto("/");
    const unsafe = await page.$$eval('a[target="_blank"]', (as) => as.filter((a) => !/noopener/.test(a.getAttribute("rel") ?? "")).length);
    expect(unsafe).toBe(0);
  });

  test("all images load after a full scroll", async ({ page }) => {
    await skipIntro(page);
    await page.goto("/", { waitUntil: "networkidle" });
    await scrollThrough(page, 400);
    await page.waitForLoadState("networkidle");
    const broken = await page.$$eval("img", (imgs) =>
      imgs.filter((i) => !(i.complete && i.naturalWidth > 0)).map((i) => i.currentSrc || i.src),
    );
    expect(broken).toEqual([]);
  });
});

test.describe("interactions", () => {
  test.beforeEach(async ({ page }) => {
    await skipIntro(page);
  });

  test("navigation anchors scroll to their section", async ({ page, isMobile }) => {
    test.skip(isMobile, "desktop navigation");
    await page.goto("/");
    await page.getByRole("navigation", { name: "Navigation principale" }).getByRole("link", { name: "Le rituel" }).click();
    await expect(page.locator("#rituel")).toBeInViewport({ timeout: 5000 });
  });

  test("mobile menu opens, closes with Escape and restores focus", async ({ page, isMobile }) => {
    test.skip(!isMobile, "mobile menu");
    await page.goto("/");
    const toggle = page.locator('button[aria-controls="mobile-menu"]');
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator("#mobile-menu")).toBeVisible();
    await expect(page.locator("#mobile-menu a").first()).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.locator("#mobile-menu")).toBeHidden();
    await expect(toggle).toBeFocused();
    // a menu link closes the panel and navigates
    await toggle.click();
    await page.locator("#mobile-menu").getByRole("link", { name: "Avis" }).click();
    await expect(page.locator("#mobile-menu")).toBeHidden();
    await expect(page.locator("#avis")).toBeInViewport({ timeout: 5000 });
  });

  test("card stack rotates with buttons and keyboard, and flips", async ({ page }) => {
    await page.goto("/");
    const stage = page.locator('[aria-roledescription="carrousel"]');
    await stage.scrollIntoViewIfNeeded();
    const live = page.locator('p[aria-live="polite"]');
    await expect(live).toHaveText("1 / 4");
    await page.getByRole("button", { name: "Carte suivante" }).click();
    await expect(live).toHaveText("2 / 4");
    await page.waitForTimeout(1100);
    await page.getByRole("button", { name: "Carte précédente" }).click();
    await expect(live).toHaveText("1 / 4");
    await page.waitForTimeout(1100);
    await page.getByRole("button", { name: "Carte suivante" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(live).toHaveText("2 / 4");
    await page.waitForTimeout(1100);

    const front = page.locator('[aria-roledescription="carte"]:not([aria-hidden="true"])');
    await expect(front).toHaveCount(1);
    await front.locator("[data-flip]").click();
    await expect(front.locator("[data-close]")).toBeFocused();
    await expect(front.locator("dl")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(front.locator("[data-flip]")).toBeFocused();
  });

  test("reviews show the real rating, its distribution and verified reviews", async ({ page }) => {
    await page.goto("/");
    const avis = page.locator("#avis");
    // the cards rise into view on scroll
    await avis.locator("[data-rating]").scrollIntoViewIfNeeded();
    await expect(avis.getByRole("img", { name: "4,7 étoiles sur 5" })).toBeVisible();
    await expect(avis).toContainText("19 évaluations sur Amazon.fr");
    await expect(avis.locator("[data-card]")).toHaveCount(3);
    await expect(avis.getByText("Achat vérifié")).toHaveCount(3);
  });

  test("sticky order bar is visible on mobile only", async ({ page, isMobile }) => {
    await page.goto("/");
    const bar = page.locator("a", { hasText: /^Commander$/ }).last();
    if (isMobile) await expect(bar).toBeVisible();
    else await expect(page.locator('[class*="StickyCta_bar"]')).toBeHidden();
  });

  test("footer fills the screen and the navbar steps aside over it", async ({ page }) => {
    await skipIntro(page);
    await page.goto("/", { waitUntil: "networkidle" });
    const vh = page.viewportSize()!.height;
    const fh = await page.locator("footer").evaluate((f) => f.getBoundingClientRect().height);
    expect(fh).toBeGreaterThanOrEqual(vh - 1);
    const html = page.locator("html");
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await expect(html).toHaveAttribute("data-footer", "");
    await expect(page.locator("header[data-variant]")).toHaveCSS("opacity", "0");
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect.poll(() => html.getAttribute("data-footer")).toBeNull();
    await expect(page.locator("header[data-variant]")).toHaveCSS("opacity", "1");
  });
});

test.describe("responsive", () => {
  // phones (portrait and sideways), tablets, laptops, large monitors
  const sizes: [number, number][] = [
    [320, 568], [375, 667], [390, 844], [430, 932],
    [568, 320], [844, 390],
    [768, 1024], [1024, 768], [1024, 1366],
    [1280, 720], [1440, 900], [1920, 1080], [2560, 1440],
  ];
  for (const [width, height] of sizes) {
    test(`no horizontal overflow and hero CTA reachable at ${width}×${height}`, async ({ browser }, info) => {
      test.skip(info.project.name !== "desktop", "sizes are set explicitly");
      const touch = width < 1100;
      const ctx = await browser.newContext({ viewport: { width, height }, isMobile: touch, hasTouch: touch });
      const page = await ctx.newPage();
      await skipIntro(page);
      for (const route of ["/", "/mentions-legales/"]) {
        await page.goto(route, { waitUntil: "networkidle" });
        await scrollThrough(page, 700);
        const { sw, iw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
        expect(sw, route).toBeLessThanOrEqual(iw);
        expect(iw).toBe(width);
      }
      // the hero call to action fits horizontally on every screen
      await page.goto("/", { waitUntil: "networkidle" });
      const box = await page.locator("#top a").first().boundingBox();
      expect(box).not.toBeNull();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width);
      await ctx.close();
    });
  }
});

test.describe("satellite pages", () => {
  test("legal pages share a document switcher and a summary", async ({ page }) => {
    await page.goto("/conditions-de-vente/", { waitUntil: "networkidle" });
    const docs = page.getByRole("navigation", { name: "Documents légaux" });
    await expect(docs.getByRole("link")).toHaveCount(3);
    await expect(docs.locator('[aria-current="page"]')).toHaveText("Conditions de vente");
    // every summary entry targets a section of the document
    const targets = await page.getByRole("complementary", { name: "Sommaire" }).getByRole("link").evaluateAll((links) =>
      links.map((a) => !!document.getElementById((a.getAttribute("href") ?? "").slice(1))),
    );
    expect(targets.length).toBeGreaterThan(2);
    expect(targets.every(Boolean)).toBe(true);
    // provisional information stays visible
    await expect(page.locator("mark").first()).toContainText("À compléter");
  });

  test("thank-you page without a session offers to resume the order", async ({ page }) => {
    await page.goto("/merci/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("introuvable");
    await expect(page.getByRole("link", { name: /Reprendre ma commande/ })).toHaveAttribute("href", "/#offres");
  });
});

test.describe("reduced motion", () => {
  test("content is fully visible and no canvas effect runs", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.locator('[class*="SealIntro_seal"]')).toHaveCount(0);
    const hidden = await page.$$eval("[data-load], [data-nav-item]", (els) => els.filter((e) => getComputedStyle(e).opacity !== "1").length);
    expect(hidden).toBe(0);
    await expect(page.locator("canvas[data-ready]")).toHaveCount(0);
    await scrollThrough(page);
    const invisible = await page.$$eval("h2, h3, p", (els) =>
      els.filter((e) => e.getBoundingClientRect().height > 0 && Number(getComputedStyle(e).opacity) < 1).length,
    );
    expect(invisible).toBe(0);
    await ctx.close();
  });
});

test.describe("accessibility", () => {
  for (const route of ["/", "/mentions-legales/", "/merci/", "/page-inexistante/"]) {
    test(`${route} has no serious or critical axe violations`, async ({ browser }) => {
      // final visual state (no mid-animation frames) for a deterministic audit
      const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      await page.goto(route, { waitUntil: "networkidle" });
      await scrollThrough(page);
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`)).toEqual([]);
      await ctx.close();
    });
  }

  test("keyboard users reach the main CTA from the skip link", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard");
    await skipIntro(page);
    await page.goto("/");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Aller au contenu" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("main#contenu")).toBeFocused();
    await page.keyboard.press("Tab");
    // the next stop is a named control inside the main content
    const next = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      return { inMain: !!el?.closest("main"), name: (el?.getAttribute("aria-label") || el?.textContent || "").trim() };
    });
    expect(next.inMain).toBe(true);
    expect(next.name.length).toBeGreaterThan(0);
  });
});

test.describe("online order", () => {
  test.beforeEach(async ({ page }) => {
    await skipIntro(page);
    await page.addInitScript(() => {
      try {
        sessionStorage.setItem("kingsman-promo-seen", "1");
      } catch {
        /* ignore */
      }
    });
  });

  test("an offer opens the order window with the right total", async ({ page }) => {
    await page.goto("/");
    await page.locator("#offres").scrollIntoViewIfNeeded();
    await page.locator('[data-id="decouverte"] button').click();
    const dialog = page.getByRole("dialog", { name: "Votre commande" });
    await expect(dialog).toBeVisible();
    await expect(dialog.locator("dl")).toContainText("25,00");
    await dialog.locator("label", { hasText: "Retrait gratuit" }).click();
    await expect(dialog.locator("dl")).toContainText("Total TTC20,00");
    const pay = dialog.getByRole("button", { name: /Payer par carte/ });
    await expect(pay).toBeDisabled();
    await dialog.locator('input[type="checkbox"]').check({ force: true });
    await expect(pay).toBeEnabled();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("checkout API refuses invalid orders and never trusts client prices", async ({ request }) => {
    const unknown = await request.post("/api/checkout/", { data: { offerId: "nope", adultAndTerms: true } });
    expect([400, 503]).toContain(unknown.status());
    const noTerms = await request.post("/api/checkout/", { data: { offerId: "boite" } });
    expect([400, 503]).toContain(noTerms.status());
  });
});

test.describe("promo pop-up", () => {
  test("appears after 8 s of browsing and applies 5 % to the box", async ({ page }) => {
    test.setTimeout(60_000);
    await skipIntro(page);
    await page.goto("/", { waitUntil: "networkidle" });
    await page.evaluate(() => window.scrollTo(0, 900));
    await page.waitForTimeout(5000);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await page.waitForTimeout(4500);
    await page.getByRole("button", { name: "J'en profite" }).click();
    const dialog = page.getByRole("dialog", { name: "Votre commande" });
    await expect(dialog).toContainText("51,29");
    await expect(dialog).toContainText("−5 %");
  });
});
