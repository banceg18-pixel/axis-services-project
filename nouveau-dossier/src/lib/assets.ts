import manifest from "@/content/assetManifest.json";

const table = manifest as Record<string, string>;

/**
 * Resolves a locally-downloaded asset by its original basename (without hash suffix),
 * e.g. asset("logo-1984") -> "/icons/logo-1984-6859696bf6.svg".
 * Falls back to a placeholder path (rendered as a broken image, easy to grep for)
 * when the crawler hasn't fetched that asset yet.
 */
export function asset(name: string): string {
  return table[name] ?? `/missing/${name}`;
}
