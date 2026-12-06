// Builds a page header (the site's own hero block) for pages written by hand.
//
// The hero markup is the one /contact/ carries, taken from its extracted block,
// so hand-written pages open exactly like the replicated ones.
import type { Block } from "@/components/LegacyBlock";
import { getPageBlocks } from "./data";

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function heroHeader({ title, intro }: { title: string; intro?: string }): Block | null {
  const source = (getPageBlocks("mj-contact") as Block[] | null)?.[0];
  if (!source) return null;

  // The last word carries the <strong> accent, as in the site's other titles.
  const words = title.trim().split(/\s+/);
  const last = words.pop() ?? "";
  const heading = words.length
    ? `${escapeHtml(words.join(" "))} <strong>${escapeHtml(last)}</strong>`
    : `<strong>${escapeHtml(last)}</strong>`;

  let html = source.html
    .replace(/<h1 class="text--wit">[\s\S]*?<\/h1>/, `<h1 class="text--wit">${heading}</h1>`)
    .replace(/(<span class="breadcrumb_last"[^>]*>)[^<]*/, `$1${escapeHtml(title)}`);
  html = intro
    ? html.replace(/<p>Vous souhaitez obtenir[\s\S]*?<\/p>/, `<p>${escapeHtml(intro)}</p>`)
    : html.replace(/\s*<p>Vous souhaitez obtenir[\s\S]*?<\/p>/, "");
  return { ...source, html };
}
