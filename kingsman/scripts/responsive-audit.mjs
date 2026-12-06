// Responsive audit: every page × a wide range of real device viewports.
// For each combination it records a full-page screenshot and automatic
// findings: horizontal overflow, text/images cut by the viewport, text
// overflowing its box, overlapping text, text smaller than 11 px, touch
// targets under 40 px on touch screens, distorted images.
//
// Usage: node scripts/responsive-audit.mjs <outDir> [pageFilter]
// (requires the static server: npm start)
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.BASE_URL || "http://localhost:4173";
const OUT = process.argv[2] || "audit";
const FILTER = process.argv[3] || "";

const PAGES = [
  ["home", "/"],
  ["mentions", "/mentions-legales/"],
  ["confidentialite", "/confidentialite/"],
  ["cgv", "/conditions-de-vente/"],
  ["404", "/page-inexistante/"],
  ["merci", "/merci/"],
  ["reference", "/reference/"],
].filter(([name]) => name.includes(FILTER));

const VIEWPORTS = [
  ["phone-320", 320, 568, true],
  ["phone-360", 360, 740, true],
  ["phone-375", 375, 667, true],
  ["phone-390", 390, 844, true],
  ["phone-414", 414, 896, true],
  ["phone-430", 430, 932, true],
  ["land-568", 568, 320, true],
  ["land-667", 667, 375, true],
  ["land-844", 844, 390, true],
  ["land-932", 932, 430, true],
  ["tab-768", 768, 1024, true],
  ["tab-820", 820, 1180, true],
  ["tab-1024p", 1024, 1366, true],
  ["tab-1024l", 1024, 768, true],
  ["tab-1180l", 1180, 820, true],
  ["lap-1280x720", 1280, 720, false],
  ["lap-1366", 1366, 768, false],
  ["lap-1440", 1440, 900, false],
  ["lap-1536", 1536, 864, false],
  ["desk-1920", 1920, 1080, false],
  ["desk-2560", 2560, 1440, false],
];

function audit() {
  const vw = window.innerWidth;
  const findings = [];
  const hiddenByAria = (el) => !!el.closest('[aria-hidden="true"], [inert], [hidden]');
  const visible = (el) => {
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "none" || Number(cs.opacity) < 0.05) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const label = (el) => {
    const t = (el.textContent || el.getAttribute("alt") || "").trim().replace(/\s+/g, " ").slice(0, 40);
    const cls = String(el.className || "").split(" ")[0].replace(/_[A-Za-z0-9]{5}$/, "");
    return `${el.tagName.toLowerCase()}${cls ? "." + cls : ""} "${t}"`;
  };
  // an ancestor (other than the page clip) that intentionally clips: carousels, marquees, cards
  const intentionallyClipped = (el) => {
    let p = el.parentElement;
    while (p && p !== document.body && p.tagName !== "MAIN") {
      const cs = getComputedStyle(p);
      if (cs.overflowX !== "visible" || cs.clipPath !== "none") return true;
      p = p.parentElement;
    }
    return false;
  };

  const sw = document.documentElement.scrollWidth;
  if (sw > vw) findings.push(`horizontal-overflow: scrollWidth ${sw} > ${vw}`);

  const texts = [...document.querySelectorAll("h1,h2,h3,h4,p,li,a,button,dt,dd,blockquote,figcaption,strong,label")].filter(
    (el) => !hiddenByAria(el) && visible(el) && !el.closest(".visually-hidden"),
  );
  const sy = window.scrollY;

  for (const el of texts) {
    const r = el.getBoundingClientRect();
    if ((r.right > vw + 1 || r.left < -1) && !intentionallyClipped(el)) findings.push(`cut-by-viewport: ${label(el)} [${Math.round(r.left)}→${Math.round(r.right)}]`);
    if (/^H[1-4]$|^P$/.test(el.tagName) && el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).display !== "inline")
      findings.push(`text-overflows-box: ${label(el)} (${el.scrollWidth} > ${el.clientWidth})`);
    const fs = parseFloat(getComputedStyle(el).fontSize);
    if (fs < 11 && el.textContent.trim()) findings.push(`small-text ${fs}px: ${label(el)}`);
  }

  // overlapping text blocks (headings & paragraphs from different branches)
  const blocks = texts.filter((el) => /^(H1|H2|H3|H4|P|BLOCKQUOTE|DT|DD)$/.test(el.tagName));
  const rects = blocks.map((el) => {
    const r = el.getBoundingClientRect();
    return { el, x0: r.left, x1: r.right, y0: r.top + sy, y1: r.bottom + sy };
  });
  for (let i = 0; i < rects.length; i++) {
    for (let j = i + 1; j < rects.length; j++) {
      const a = rects[i], b = rects[j];
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
      const ox = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
      const oy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
      if (ox > 6 && oy > 6) findings.push(`text-overlap: ${label(a.el)} × ${label(b.el)} (${Math.round(ox)}×${Math.round(oy)})`);
    }
  }

  // images: cut by the viewport (not by a card/carousel) or distorted
  for (const img of document.querySelectorAll("img")) {
    if (hiddenByAria(img) && !img.closest("[data-object]") && !img.closest("[data-feature]")) continue;
    if (!visible(img)) continue;
    const r = img.getBoundingClientRect();
    if ((r.right > vw + 2 || r.left < -2) && !intentionallyClipped(img)) findings.push(`image-cut: ${img.currentSrc.split("/").pop()} [${Math.round(r.left)}→${Math.round(r.right)}]`);
    const fit = getComputedStyle(img).objectFit;
    if (img.naturalWidth && fit !== "cover" && fit !== "contain" && img.offsetHeight) {
      // layout box (ignores CSS rotations of the product cut-outs)
      const ratio = img.offsetWidth / img.offsetHeight / (img.naturalWidth / img.naturalHeight);
      if (Math.abs(ratio - 1) > 0.03) findings.push(`image-distorted: ${img.currentSrc.split("/").pop()} ×${ratio.toFixed(2)}`);
    }
  }

  // touch targets
  if (matchMedia("(pointer: coarse)").matches) {
    for (const el of document.querySelectorAll("a, button")) {
      if (hiddenByAria(el) || !visible(el)) continue;
      if (el.closest("p")) continue; // inline links in running text are exempt (WCAG 2.5.8)
      const r = el.getBoundingClientRect();
      if (r.width < 40 || r.height < 40) findings.push(`small-target ${Math.round(r.width)}×${Math.round(r.height)}: ${label(el)}`);
    }
  }
  return [...new Set(findings)];
}

const browser = await chromium.launch();
const report = {};
fs.mkdirSync(OUT, { recursive: true });
for (const [vpName, width, height, touch] of VIEWPORTS) {
  const ctx = await browser.newContext({
    viewport: { width, height },
    isMobile: touch && width < 1100,
    hasTouch: touch,
    reducedMotion: "reduce",
  });
  await ctx.addInitScript(() => {
    try {
      sessionStorage.setItem("kingsman-intro-seen", "1");
      localStorage.setItem("kingsman-age-notice", "1");
      sessionStorage.setItem("kingsman-promo-seen", "1");
    } catch {}
  });
  for (const [pageName, route] of PAGES) {
    const page = await ctx.newPage();
    await page.goto(BASE + route, { waitUntil: "networkidle" });
    const H = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += 500) {
      await page.evaluate((yy) => window.scrollTo(0, yy), y);
      await page.waitForTimeout(40);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    const findings = await page.evaluate(audit);
    const dir = path.join(OUT, pageName);
    fs.mkdirSync(dir, { recursive: true });
    await page.screenshot({ path: path.join(dir, `${vpName}.png`), fullPage: true });
    report[`${pageName} @ ${vpName}`] = findings;
    await page.close();
  }
  await ctx.close();
}
await browser.close();
fs.writeFileSync(path.join(OUT, "report.json"), JSON.stringify(report, null, 1));
let total = 0;
for (const [k, v] of Object.entries(report)) {
  if (v.length) {
    total += v.length;
    console.log(`\n## ${k}`);
    v.slice(0, 25).forEach((f) => console.log(" - " + f));
    if (v.length > 25) console.log(`   … +${v.length - 25}`);
  }
}
console.log(`\n${Object.keys(report).length} combinations, ${total} findings`);
