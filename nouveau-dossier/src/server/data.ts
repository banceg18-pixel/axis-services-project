// Read-only data access for the local backend.
//
// The generated datasets in data/ are large (pages.json alone is ~10 MB), so
// every file is read once per server process and kept in a module-level cache;
// derived lookup maps are built lazily on first use.
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import type {
  CatalogItem,
  Category,
  CategoryListingPage,
  FaqItem,
  JobOffer,
  NewsPost,
  PageEntry,
  Product,
} from "./types";
import { sanitizeBrandContent } from "@/content/brand";
import { PRODUCT_TRANSLATIONS } from "@/content/product-translations";
import { wpPublic, type WpFaqPost, type WpJobPost, type WpNewsPost, type WpPage } from "./wp";

const DATA_DIR = path.join(process.cwd(), "data");
const BLOCKS_DIR = path.join(process.cwd(), "crawl-data", "blocks");

function readDataset<T>(file: string, fallback: T): T {
  const full = path.join(DATA_DIR, file);
  if (!existsSync(full)) return fallback;
  try {
    return JSON.parse(readFileSync(full, "utf-8")) as T;
  } catch {
    return fallback;
  }
}

const _memoResetters: (() => void)[] = [];

function memo<T>(factory: () => T): () => T {
  let value: T | undefined;
  let loaded = false;
  _memoResetters.push(() => { value = undefined; loaded = false; });
  return () => {
    if (!loaded) {
      value = factory();
      loaded = true;
    }
    return value as T;
  };
}

/** Clears all cached datasets so the next read re-parses the JSON files on disk. */
export function invalidateDataCache(): void {
  for (const reset of _memoResetters) reset();
}

/* ------------------------------------------------------------------ shop */

/**
 * Points each product photo at its light WebP copies (480 px for cards and
 * cart lines, 1000 px for the product page) written by
 * scripts/optimize-product-images.mjs. Photos without copies keep their
 * original PNG/JPG — about 1 MB each, which made the shop pages slow.
 */
function sanitizeProduct(p: any): Product {
  const images = Array.isArray(p.images) ? p.images : [];
  if (images.length === 0 && p.coverImage) {
    images.push({
      id: `img-${p.id || "cover"}-1`,
      src: p.coverImage,
      thumb: p.coverImage,
      webp: null,
      thumbWebp: null,
      cardWebp: null,
      alt: p.name || "",
    });
  }
  const slug = p.slug || (p.name ? String(p.name).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") : `produit-${p.id || 0}`);
  return {
    ...p,
    id: Number(p.id) || 0,
    name: p.name || "Produit sans nom",
    slug,
    path: p.path || `/boutique/${slug}/`,
    categoryPath: p.categoryPath || "/boutique/",
    categoryName: p.categoryName || "",
    price: Number(p.price) || 0,
    priceTaxExcluded: Number(p.priceTaxExcluded ?? p.priceTaxExcl ?? p.price) || 0,
    quantity: Number(p.quantity) || 0,
    taxRate: Number(p.taxRate ?? 0),
    active: p.active !== false && p.active !== 0 && p.active !== "0",
    availableForOrder: p.availableForOrder !== false,
    coverImage: p.coverImage || (images[0]?.src ?? ""),
    features: (p.features && typeof p.features === "object") ? p.features : {},
    images,
  };
}

function withImageVariants(products: Product[]): Product[] {
  const manifest = readDataset<{ sources: string[] }>("product-image-variants.json", { sources: [] });
  const ready = new Set(manifest.sources);

  return products.map((product) => {
    const images = Array.isArray(product.images) ? product.images : [];
    if (ready.size === 0) return { ...product, images };
    const copy = (url: string | null | undefined, size: 480 | 1000) =>
      url && ready.has(url) ? url.replace(/\.(png|jpe?g)$/i, `.${size}.webp`) : null;

    return {
      ...product,
      images: images.map((image) => ({
        ...image,
        webp: copy(image?.src, 1000) ?? image?.webp ?? null,
        cardWebp: copy(image?.src, 480) ?? image?.cardWebp ?? null,
        thumbWebp: copy(image?.thumb, 480) ?? image?.thumbWebp ?? null,
      })),
    };
  });
}

/** Descriptions the source shop only had in Dutch (content/product-translations.ts). */
function withTranslations(products: Product[]): Product[] {
  return products.map((product) => {
    const french = PRODUCT_TRANSLATIONS[product.path];
    return french ? { ...product, description: french.description, metaDescription: french.metaDescription } : product;
  });
}

export const getProducts = memo<Product[]>(() =>
  withImageVariants(
    withTranslations(
      sanitizeBrandContent(readDataset<{ items: Product[] }>("products.json", { items: [] }).items ?? []).map(sanitizeProduct)
    )
  )
);

const productsById = memo(() => new Map(getProducts().map((p) => [p.id, p])));
const productsByPath = memo(
  () => new Map(getProducts().map((p) => [normalizePath(p.path), p]))
);

export function getProductById(id: number): Product | null {
  return productsById().get(id) ?? null;
}

export function getProductByPath(routePath: string): Product | null {
  return productsByPath().get(normalizePath(routePath)) ?? null;
}

/**
 * Products whose stock is actually tracked (positive quantity in the
 * catalogue as loaded) versus "sur commande" items that were always
 * unlimited (quantity 0 from the start — see ProductTemplate's "Sur
 * commande" badge). Computed once, from the catalogue's *starting* state, so
 * a tracked product that an order decrements down to 0 stays correctly
 * marked as tracked — it does not silently become "unlimited" just because
 * it sold out. Both cart.ts (display/clamping) and products-store.ts (the
 * actual stock decrement) read this so the two never disagree.
 */
const stockManagedProductIds = memo(() => new Set(getProducts().filter((p) => p.quantity > 0).map((p) => p.id)));

export function isStockManaged(productId: number): boolean {
  return stockManagedProductIds().has(productId);
}

export function getProductBySlug(slug: string): Product | null {
  return getProducts().find((p) => p.slug === slug) ?? null;
}

export const getCategories = memo<Category[]>(
  () => sanitizeBrandContent(readDataset<{ items: Category[] }>("categories.json", { items: [] }).items)
);

export const getCategoryListingPages = memo<CategoryListingPage[]>(
  () =>
    sanitizeBrandContent(
      readDataset<{ pages: CategoryListingPage[] }>("categories.json", { pages: [] }).pages ?? []
    )
);

const categoriesByPath = memo(
  () => new Map(getCategories().map((c) => [normalizePath(c.path), c]))
);

const listingPagesByPath = memo(
  () => new Map(getCategoryListingPages().map((c) => [normalizePath(c.path), c]))
);

export function getCategoryByPath(routePath: string): Category | null {
  return categoriesByPath().get(normalizePath(routePath)) ?? null;
}

export function getListingPageByPath(routePath: string): CategoryListingPage | null {
  return listingPagesByPath().get(normalizePath(routePath)) ?? null;
}

export function getProductsInCategory(categoryPath: string, recursive = false): Product[] {
  const base = normalizePath(categoryPath);
  return getProducts().filter((p) => {
    const cat = normalizePath(p.categoryPath);
    return recursive ? cat === base || cat.startsWith(base) : cat === base;
  });
}

/* --------------------------------------------------------------- catalog */

export const getCatalogItems = memo<CatalogItem[]>(
  () => sanitizeBrandContent(readDataset<{ items: CatalogItem[] }>("catalog.json", { items: [] }).items)
);

const catalogByPath = memo(
  () => new Map(getCatalogItems().map((c) => [normalizePath(c.path), c]))
);
const catalogBySlug = memo(() => new Map(getCatalogItems().map((c) => [c.slug, c])));

export function getCatalogItemByPath(routePath: string): CatalogItem | null {
  return catalogByPath().get(normalizePath(routePath)) ?? null;
}

export function getCatalogItemBySlug(slug: string): CatalogItem | null {
  return catalogBySlug().get(slug) ?? null;
}

/* ----------------------------------------------------------------- pages */

export const getPages = memo<PageEntry[]>(
  () => sanitizeBrandContent(readDataset<{ items: PageEntry[] }>("pages.json", { items: [] }).items)
);

const pagesByRoute = memo(() => {
  const map = new Map<string, PageEntry>();
  for (const page of getPages()) {
    map.set(normalizePath(page.route), page);
    // The crawler stored some routes percent-encoded ("/actualit%C3%A9s/");
    // both spellings must resolve.
    map.set(normalizePath(page.rawRoute), page);
  }
  return map;
});

export function getPageByRoute(routePath: string): PageEntry | null {
  return pagesByRoute().get(normalizePath(routePath)) ?? null;
}

/** Raw content blocks extracted from the source page, or null when unknown. */
export function getPageBlocks(
  slug: string
): { tag: string; className: string; html: string }[] | null {
  const file = path.join(BLOCKS_DIR, `${slug}.json`);
  if (!existsSync(file)) return null;
  try {
    const parsed = JSON.parse(readFileSync(file, "utf-8"));
    return Array.isArray(parsed) ? sanitizeBrandContent(parsed) : null;
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------- utilities */

/** Lower-cased, always leading+trailing slash, percent-decoded when possible. */
export function normalizePath(input: string): string {
  let value = String(input ?? "/").split("?")[0].split("#")[0];
  try {
    value = decodeURIComponent(value);
  } catch {
    /* keep the raw spelling when it isn't valid percent-encoding */
  }
  if (!value.startsWith("/")) value = `/${value}`;
  if (!value.endsWith("/")) value = `${value}/`;
  return value.toLowerCase();
}

export function pathFromSegments(segments: string[] | undefined): string {
  if (!segments || segments.length === 0) return "/";
  return normalizePath(`/${segments.map((s) => safeDecode(s)).join("/")}`);
}

export function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/* ------------------------------------------------------------- editorial */
//
// Each of these tries WordPress first (mj_faq / mj_news / mj_job — the custom
// post types registered by wordpress/plugin/maison-joubert-admin) and falls
// back to the local dataset only when WORDPRESS_URL isn't set, or the request
// fails. That fallback is what lets this site keep working the moment
// WordPress is unreachable, instead of showing a broken page.

const localFaqItems = memo<FaqItem[]>(() =>
  sanitizeBrandContent(readDataset<{ items: FaqItem[] }>("faq.json", { items: [] }).items)
    .sort((a, b) => a.order - b.order)
);

const localNewsPosts = memo<NewsPost[]>(() =>
  sanitizeBrandContent(readDataset<{ items: NewsPost[] }>("news.json", { items: [] }).items)
    .filter((post) => post.published)
    .sort((a, b) => b.date.localeCompare(a.date))
);

const localJobOffers = memo<JobOffer[]>(() =>
  sanitizeBrandContent(readDataset<{ items: JobOffer[] }>("jobs.json", { items: [] }).items)
    .filter((job) => job.published)
    .sort((a, b) => b.date.localeCompare(a.date))
);

function stripTags(html: string): string {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}
function decodeEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&#8217;|&rsquo;/g, "’")
    .replace(/&#8216;|&lsquo;/g, "‘")
    .replace(/&#8220;|&ldquo;/g, "“")
    .replace(/&#8221;|&rdquo;/g, "”")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}
/** slug from a WP title when the post has none of its own (custom routes only). */
function slugifyTitle(title: string): string {
  return decodeEntities(title)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function getFaqItems(): Promise<FaqItem[]> {
  const posts = await wpPublic<WpFaqPost[]>("/wp/v2/mj_faq?per_page=100&orderby=menu_order");
  if (!posts) return localFaqItems();
  return sanitizeBrandContent(posts
    .map((p) => ({
      id: String(p.id),
      question: decodeEntities(p.title.rendered),
      answer: stripTags(p.content.rendered),
      order: Number(p.meta?.mj_order ?? 0),
    }))
    .sort((a, b) => a.order - b.order));
}

export async function getNewsPosts(): Promise<NewsPost[]> {
  const [articles, news] = await Promise.all([
    wpPublic<WpNewsPost[]>("/wp/v2/posts?_embed&per_page=50&orderby=date&order=desc"),
    wpPublic<WpNewsPost[]>("/wp/v2/mj_news?_embed&per_page=50&orderby=date&order=desc"),
  ]);

  const rawPosts: WpNewsPost[] = [];
  if (articles && articles.length > 0) rawPosts.push(...articles);
  if (news && news.length > 0) rawPosts.push(...news);

  if (rawPosts.length === 0) return localNewsPosts();

  const formatted: NewsPost[] = rawPosts.map((p) => {
    const featuredUrl =
      p._embedded?.["wp:featuredmedia"]?.[0]?.source_url ??
      p.featured_media_url ??
      p.jetpack_featured_media_url ??
      null;
    return {
      id: String(p.id),
      slug: p.slug || String(p.id),
      title: decodeEntities(p.title.rendered),
      excerpt: decodeEntities(stripTags(p.excerpt?.rendered ?? "")),
      body: stripTags(p.content.rendered),
      date: p.date.slice(0, 10),
      image: featuredUrl,
      published: true,
    };
  });

  const seen = new Set<string>();
  const deduped: NewsPost[] = [];
  for (const item of formatted) {
    if (!seen.has(item.slug)) {
      seen.add(item.slug);
      deduped.push(item);
    }
  }
  deduped.sort((a, b) => b.date.localeCompare(a.date));
  return sanitizeBrandContent(deduped);
}

export async function getNewsPostBySlug(slug: string): Promise<NewsPost | null> {
  const [articles, news] = await Promise.all([
    wpPublic<WpNewsPost[]>(`/wp/v2/posts?_embed&slug=${encodeURIComponent(slug)}`),
    wpPublic<WpNewsPost[]>(`/wp/v2/mj_news?_embed&slug=${encodeURIComponent(slug)}`),
  ]);
  const post = (articles && articles[0]) || (news && news[0]);
  if (post) {
    const featuredUrl =
      post._embedded?.["wp:featuredmedia"]?.[0]?.source_url ??
      post.featured_media_url ??
      post.jetpack_featured_media_url ??
      null;
    return sanitizeBrandContent({
      id: String(post.id),
      slug: post.slug,
      title: decodeEntities(post.title.rendered),
      excerpt: decodeEntities(stripTags(post.excerpt?.rendered ?? "")),
      body: stripTags(post.content.rendered),
      date: post.date.slice(0, 10),
      image: featuredUrl,
      published: true,
    });
  }
  return localNewsPosts().find((p) => p.slug === slug) ?? null;
}

export async function getJobOffers(): Promise<JobOffer[]> {
  const posts = await wpPublic<WpJobPost[]>("/wp/v2/mj_job?per_page=50&orderby=date&order=desc");
  if (!posts) return localJobOffers();
  return sanitizeBrandContent(posts.map((p) => ({
    id: String(p.id),
    slug: p.slug || slugifyTitle(p.title.rendered),
    title: decodeEntities(p.title.rendered),
    contract: p.meta?.mj_contract ?? "",
    location: p.meta?.mj_location ?? "",
    summary: decodeEntities(stripTags(p.content.rendered)).slice(0, 200),
    missions: (p.meta?.mj_missions ?? "").split("\n").map((s) => s.trim()).filter(Boolean),
    profile: (p.meta?.mj_profile ?? "").split("\n").map((s) => s.trim()).filter(Boolean),
    date: p.date.slice(0, 10),
    published: true,
  })));
}

export async function getJobOfferBySlug(slug: string): Promise<JobOffer | null> {
  const posts = await wpPublic<WpJobPost[]>(`/wp/v2/mj_job?slug=${encodeURIComponent(slug)}`);
  if (posts) {
    const post = posts[0];
    if (!post) return null;
    return sanitizeBrandContent({
      id: String(post.id),
      slug: post.slug,
      title: decodeEntities(post.title.rendered),
      contract: post.meta?.mj_contract ?? "",
      location: post.meta?.mj_location ?? "",
      summary: decodeEntities(stripTags(post.content.rendered)),
      missions: (post.meta?.mj_missions ?? "").split("\n").map((s) => s.trim()).filter(Boolean),
      profile: (post.meta?.mj_profile ?? "").split("\n").map((s) => s.trim()).filter(Boolean),
      date: post.date.slice(0, 10),
      published: true,
    });
  }
  return localJobOffers().find((job) => job.slug === slug) ?? null;
}

/**
 * A legal page (mentions légales, politique de confidentialité, conditions de
 * vente) edited as an ordinary WordPress Page — see
 * wordpress/plugin/maison-joubert-admin/includes/class-legal-pages.php, which
 * creates the three with the same slugs on first activation. Returns its
 * rendered HTML, or null when WordPress isn't configured/reachable (the
 * catch-all route then falls back to the local placeholder text).
 */
export async function getWpLegalPage(slug: string): Promise<{ title: string; html: string } | null> {
  const pages = await wpPublic<WpPage[]>(`/wp/v2/pages?slug=${encodeURIComponent(slug)}`);
  const page = pages?.[0];
  if (!page) return null;
  return sanitizeBrandContent({ title: page.title.rendered, html: page.content.rendered });
}
