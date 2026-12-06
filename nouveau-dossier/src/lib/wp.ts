// Headless content data-access layer.
//
// The replica ships with its own backend (src/server/** + src/app/api/**),
// which exposes the same read model a headless WordPress would: pages, posts,
// media and menus. These helpers read from it by default and switch to a real
// WordPress REST API the moment NEXT_PUBLIC_WORDPRESS_API_URL is set — without
// any component change.
const WP_API_BASE = process.env.NEXT_PUBLIC_WORDPRESS_API_URL ?? "";
const LOCAL_API_BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export interface WpPage {
  id: number;
  slug: string;
  title: string;
  content: string;
  excerpt?: string;
  featuredMediaUrl?: string;
}

export interface WpPost extends WpPage {
  date: string;
  categories: string[];
}

export interface WpMenuItem {
  label: string;
  url: string;
  children?: WpMenuItem[];
}

export const usingWordPress = (): boolean => WP_API_BASE.length > 0;

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { next: { revalidate: 60 } });
  if (!res.ok) throw new Error(`Requête échouée : ${res.status} ${url}`);
  return (await res.json()) as T;
}

interface LocalPageResponse {
  page: { route: string; slug: string; title: string; kind: string };
  blocks?: { tag: string; className: string; html: string }[] | null;
}

function toWpPage(payload: LocalPageResponse): WpPage {
  return {
    id: 0,
    slug: payload.page.slug,
    title: payload.page.title,
    content: (payload.blocks ?? []).map((block) => block.html).join("\n"),
  };
}

/** A route ("/faq/") or a crawler slug ("faq", "vendre__or__lingots"). */
export async function getPageBySlug(slug: string): Promise<WpPage> {
  if (usingWordPress()) {
    const pages = await getJson<WpPage[]>(
      `${WP_API_BASE}/wp-json/wp/v2/pages?slug=${encodeURIComponent(slug)}`
    );
    if (!pages.length) throw new Error(`Page introuvable : ${slug}`);
    return pages[0];
  }
  const route = slug.startsWith("/") ? slug : `/${slug.split("__").join("/")}/`;
  const payload = await getJson<LocalPageResponse>(
    `${LOCAL_API_BASE}/api/pages?route=${encodeURIComponent(route)}&blocks=1`
  );
  return toWpPage(payload);
}

export async function getPostBySlug(slug: string): Promise<WpPost> {
  if (usingWordPress()) {
    const posts = await getJson<WpPost[]>(
      `${WP_API_BASE}/wp-json/wp/v2/posts?slug=${encodeURIComponent(slug)}`
    );
    if (!posts.length) throw new Error(`Article introuvable : ${slug}`);
    return posts[0];
  }
  const page = await getPageBySlug(slug);
  return { ...page, date: new Date().toISOString(), categories: [] };
}

export async function getAllPosts(): Promise<WpPost[]> {
  if (usingWordPress()) {
    return getJson<WpPost[]>(`${WP_API_BASE}/wp-json/wp/v2/posts`);
  }
  const payload = await getJson<{ items: { route: string; title: string }[] }>(
    `${LOCAL_API_BASE}/api/pages?kind=news&limit=200`
  );
  return payload.items.map((item) => ({
    id: 0,
    slug: item.route,
    title: item.title,
    content: "",
    date: new Date().toISOString(),
    categories: ["Actualités"],
  }));
}

export async function getMenu(location: string): Promise<WpMenuItem[]> {
  if (usingWordPress()) {
    return getJson<WpMenuItem[]>(
      `${WP_API_BASE}/wp-json/menus/v1/menus/${encodeURIComponent(location)}`
    );
  }
  // The replica's menus are static (src/content/navigation.ts), matching the
  // source site's hard-coded mega-menu.
  const { mainMenu } = await import("@/content/navigation");
  return mainMenu.map((item) => ({
    label: item.label,
    url: item.href,
    children: item.columns.map((column) => ({
      label: column.label,
      url: column.href,
      children: column.children?.map((child) => ({ label: child.label, url: child.href })),
    })),
  }));
}

export async function getMediaById(id: number): Promise<{ source_url: string }> {
  if (usingWordPress()) {
    return getJson<{ source_url: string }>(`${WP_API_BASE}/wp-json/wp/v2/media/${id}`);
  }
  throw new Error("Les médias locaux sont servis depuis public/ — voir src/lib/assets.ts.");
}
