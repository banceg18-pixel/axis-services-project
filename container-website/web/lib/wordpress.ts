import { homeContent } from "./content";
import type { HomeContent } from "./types";

/**
 * Content gateway for the headless setup.
 *
 * While WORDPRESS_API_URL / WORDPRESS_GRAPHQL_URL are empty, the site renders
 * from the local content (design phase). Once WordPress is connected, implement
 * the fetch + mapping inside `fetchHomeFromWordPress` and the rest of the app
 * keeps working unchanged because it only depends on the `HomeContent` shape.
 */

const REST_URL = process.env.WORDPRESS_API_URL;
const GRAPHQL_URL = process.env.WORDPRESS_GRAPHQL_URL;

export function isWordpressConnected(): boolean {
  return Boolean(REST_URL || GRAPHQL_URL);
}

async function fetchHomeFromWordPress(): Promise<HomeContent> {
  // Placeholder for the real integration. Example (REST/ACF):
  //   const res = await fetch(`${REST_URL}/simontransit/v1/home`, { next: { revalidate: 60 } });
  //   const data = await res.json();
  //   return mapWpHomeToContent(data);
  // For now, until the mapping is written, fall back to local content so the
  // site never breaks.
  return homeContent;
}

export async function getHomeContent(): Promise<HomeContent> {
  if (isWordpressConnected()) {
    try {
      return await fetchHomeFromWordPress();
    } catch (err) {
      console.error("WordPress fetch failed, falling back to local content:", err);
    }
  }
  return homeContent;
}
