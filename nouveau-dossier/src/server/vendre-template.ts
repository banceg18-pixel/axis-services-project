// The older /vendre/ pages (36 of 54: silver objects, gold jewellery, bars,
// coins…) share one crawled layout — banner, breadcrumb, a text column and a
// sidebar of category tiles — whose stylesheet belonged to the source site and
// never came over, so it rendered as a broken two-column page. Their content
// is read here into plain fields and rendered by components/vendre/VendreDetail.

export interface VendreDetailData {
  title: string;
  banner: string | null;
  crumbs: { label: string; href?: string }[];
  /** The text column without its <h1>: paragraphs, h2 sections, lists. */
  body: string;
  tiles: { href: string; label: string; image: string | null }[];
  /** The object's own photo (transparent PNG) shown beside the text. */
  feature: string | null;
  reasons: string[];
}

/** Inner HTML of the first <tag> whose class list matches, nested tags counted. */
function innerOf(html: string, tag: string, classPattern: RegExp, from = 0): { inner: string; end: number } | null {
  const open = new RegExp(`<${tag}\\b[^>]*class=["']([^"']*)["'][^>]*>`, "gi");
  open.lastIndex = from;
  for (let start = open.exec(html); start; start = open.exec(html)) {
    if (!classPattern.test(start[1])) continue;
    const tokens = new RegExp(`<(/?)${tag}\\b[^>]*>`, "gi");
    tokens.lastIndex = start.index + start[0].length;
    let depth = 1;
    for (let t = tokens.exec(html); t; t = tokens.exec(html)) {
      depth += t[1] ? -1 : 1;
      if (depth === 0) return { inner: html.slice(start.index + start[0].length, t.index), end: t.index + t[0].length };
    }
    return null;
  }
  return null;
}

const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

const attr = (tag: string, name: string) => tag.match(new RegExp(`\\b${name}=["']([^"']+)["']`, "i"))?.[1] ?? null;

/** Null when the page is not one of the older layout's. */
export function parseVendreDetail(html: string): VendreDetailData | null {
  if (!/class=["']content-box["']/.test(html) || !/sidebar-tiles/.test(html)) return null;

  const box = innerOf(html, "div", /^content-box$/);
  if (!box) return null;
  const h1 = box.inner.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  if (!h1) return null;
  const title = text(h1[1]);

  const body = box.inner
    .replace(h1[0], "")
    // Empty paragraphs and stray line breaks left by the crawl.
    .replace(/<p>\s*(?:&nbsp;|<br\s*\/?>)?\s*<\/p>/gi, "")
    .trim();

  const heroImg = innerOf(html, "div", /^hero$/)?.inner.match(/<img\b[^>]*>/i)?.[0];
  const banner = heroImg ? attr(heroImg, "src") : null;

  const crumbs: VendreDetailData["crumbs"] = [];
  const bar = innerOf(html, "section", /breadcrumbs-bar/)?.inner ?? "";
  for (const link of bar.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    const label = text(link[2]);
    if (/^home$/i.test(label)) continue;
    crumbs.push({ label: label.replace(/^Vendre chez .+$/i, "Vendre"), href: link[1] });
  }
  crumbs.push({ label: title });

  const tiles: VendreDetailData["tiles"] = [];
  let from = 0;
  for (let tile = innerOf(html, "div", /sidebar-tile\b/, from); tile; tile = innerOf(html, "div", /sidebar-tile\b/, from)) {
    from = tile.end;
    const href = tile.inner.match(/<a\b[^>]*href=["']([^"']+)["']/i)?.[1];
    const label = text(tile.inner.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/i)?.[1] ?? "");
    const img = tile.inner.match(/<img\b[^>]*>/i)?.[0];
    if (href && label && href.startsWith("/")) tiles.push({ href, label, image: img ? attr(img, "src") : null });
  }

  const right = innerOf(html, "div", /content-box__right/)?.inner ?? "";
  const featureImg = innerOf(right, "div", /^bg-white$/)?.inner.match(/<img\b[^>]*>/i)?.[0];
  const feature = featureImg ? attr(featureImg, "src") : null;

  const usps = innerOf(html, "div", /sidebar-usps/)?.inner ?? "";
  const reasons = [...usps.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map((m) => text(m[1])).filter(Boolean);

  return { title, banner, crumbs, body, tiles, feature, reasons };
}
