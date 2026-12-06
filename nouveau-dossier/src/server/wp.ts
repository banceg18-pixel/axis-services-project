// The WordPress connection.
//
// Set WORDPRESS_URL (+ WORDPRESS_APP_USER / WORDPRESS_APP_PASSWORD, an
// Application Password created under the WP user's own profile page) in
// .env.local to switch content and operational data over to WordPress. Until
// then every caller below returns `null`/`false` and the site keeps using its
// local files — nothing breaks by leaving WordPress unconfigured.
//
// Two request helpers, matching the plugin's own trust split
// (wordpress/plugin/maison-joubert-admin/includes/class-cpts.php):
//   wpPublic()  — no credentials. Only ever reads content that is genuinely
//                 public on the source site too (FAQ, news, jobs, locations,
//                 pages, appointment slots, enabled payment methods).
//   wpAuth()    — HTTP Basic with the Application Password, sent only from
//                 this server, never from the browser. Required for anything
//                 that touches personal data (appointments, messages,
//                 estimations, applications, subscribers) or the shop's own
//                 settings (identity, IBAN, accent colour).
const BASE = (process.env.WORDPRESS_URL ?? "").replace(/\/+$/, "");
const APP_USER = process.env.WORDPRESS_APP_USER ?? "";
const APP_PASSWORD = process.env.WORDPRESS_APP_PASSWORD ?? "";

export function isWordPressConfigured(): boolean {
  return Boolean(BASE);
}

function isWordPressAuthConfigured(): boolean {
  return Boolean(BASE && APP_USER && APP_PASSWORD);
}

function authHeader(): string {
  return "Basic " + Buffer.from(`${APP_USER}:${APP_PASSWORD}`).toString("base64");
}

/**
 * `/wp/v2/mj_faq?per_page=100`, `/mj/v1/appointment-availability&date=…` — any
 * route, with or without its own query string, no credentials.
 *
 * WordPress's `?rest_route=` bridge (used instead of `/wp-json/...` so this
 * never depends on the host's pretty-permalink rewrite rules) takes the route
 * *path only* in `rest_route`; anything after the route's own `?` has to
 * travel as separate top-level query parameters, or WordPress fails to match
 * a route at all. `path` is split on its first `?` to build that correctly.
 */
function restRouteUrl(base: string, path: string): string {
  const [route, query] = path.split("?");
  return `${base}/?rest_route=${encodeURIComponent(route)}${query ? `&${query}` : ""}`;
}

export async function wpPublic<T>(path: string, init?: RequestInit): Promise<T | null> {
  if (!BASE) return null;
  try {
    const res = await fetch(restRouteUrl(BASE, path), {
      ...init,
      // Content data changes from wp-admin, not from a deploy: never let the
      // platform cache a stale answer.
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export interface WpResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
  error?: string;
}

/** Same routes, sent with the Application Password. Server-side only. */
export async function wpAuth<T>(
  path: string,
  init: RequestInit & { params?: Record<string, string> } = {}
): Promise<WpResult<T>> {
  if (!isWordPressAuthConfigured()) {
    return { ok: false, status: 0, data: null, error: "WordPress non configuré (WORDPRESS_APP_USER/PASSWORD)." };
  }
  const { params, ...rest } = init;
  const qs = params ? "&" + new URLSearchParams(params).toString() : "";
  try {
    const res = await fetch(`${restRouteUrl(BASE, path)}${qs}`, {
      ...rest,
      cache: "no-store",
      headers: { Authorization: authHeader(), ...(rest.headers ?? {}) },
    });
    const body = await res.json().catch(() => null);
    if (!res.ok) {
      return { ok: false, status: res.status, data: null, error: body?.message ?? `HTTP ${res.status}` };
    }
    return { ok: true, status: res.status, data: body as T };
  } catch (error) {
    return { ok: false, status: 0, data: null, error: error instanceof Error ? error.message : "réseau" };
  }
}

/** POST body helper: the plugin's generic CRUD routes read plain form fields. */
export function wpForm(fields: Record<string, string | number | null | undefined>): RequestInit {
  const body = new URLSearchParams();
  for (const [key, value] of Object.entries(fields)) {
    if (value !== null && value !== undefined) body.set(key, String(value));
  }
  return {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  };
}

/* ------------------------------------------------------------- content types */

export interface WpFaqPost {
  id: number;
  title: { rendered: string };
  content: { rendered: string };
  meta: { mj_order?: number };
}

export interface WpNewsPost {
  id: number;
  slug: string;
  date: string;
  title: { rendered: string };
  excerpt?: { rendered: string };
  content: { rendered: string };
  featured_media?: number;
  featured_media_url?: string;
  jetpack_featured_media_url?: string;
  _embedded?: {
    "wp:featuredmedia"?: Array<{
      source_url: string;
    }>;
  };
}

export interface WpJobPost {
  id: number;
  slug: string;
  date: string;
  title: { rendered: string };
  content: { rendered: string };
  meta: { mj_contract?: string; mj_location?: string; mj_missions?: string; mj_profile?: string };
}

export interface WpLocationPost {
  id: number;
  slug: string;
  title: { rendered: string };
  meta: Record<string, string>;
}

export interface WpPage {
  id: number;
  slug: string;
  title: { rendered: string };
  content: { rendered: string };
}
