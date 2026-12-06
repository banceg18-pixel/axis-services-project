import fs from "node:fs";
import path from "node:path";

export type PageStyle = { href?: string; css?: string };
export type PageData = {
  route: string;
  title: string;
  description: string;
  bodyClass: string;
  styles: PageStyle[];
  scripts: string[];
  bodyHtml: string;
};
type Manifest = {
  pages: { route: string; key: string }[];
  redirects: { source: string; destination: string }[];
  favicons: Record<string, string>;
};

const contentDir = path.join(process.cwd(), "content");

export const manifest: Manifest = JSON.parse(
  fs.readFileSync(path.join(contentDir, "manifest.json"), "utf8"),
);

export function slugToKey(slug: string[] | undefined): string {
  return ["vendre", ...(slug ?? []).map((s) => decodeURIComponent(s).trim().toLowerCase())].join("__");
}

export function getPage(slug: string[] | undefined): PageData | null {
  try {
    const key = slugToKey(slug);
    // Exact key match
    let matched = manifest.pages.find((p) => p.key === key);
    
    // If not found, try matching by route
    if (!matched) {
      const route = "/" + ["vendre", ...(slug ?? []).map((s) => decodeURIComponent(s).trim())].filter(Boolean).join("/") + "/";
      matched = manifest.pages.find((p) => p.route === route);
    }
    
    if (!matched) return null;
    
    const filePath = path.join(contentDir, "pages", matched.key + ".json");
    if (!fs.existsSync(filePath)) return null;
    
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (err) {
    console.error("Error in getPage:", err);
    return null;
  }
}
