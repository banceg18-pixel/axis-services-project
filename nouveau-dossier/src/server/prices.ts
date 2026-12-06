// Precious-metal quotes for the price widgets (/prix-actuel-de-lor/,
// /prix-actuel-de-largent/, /cours-actuel-du-platine/, …).
//
// The source site reads a live feed. Locally there is no upstream provider, so
// this module:
//   1. calls METALS_API_URL when one is configured (same response shape as
//      below), otherwise
//   2. serves the reference quotes captured by the crawler with a small
//      deterministic intraday drift, so the widgets behave like the live site
//      (values move, never wildly) and the replica stays fully offline.
import { getCatalogItems } from "./data";

const TROY_OUNCE_IN_GRAMS = 31.1034768;
const CACHE_TTL_MS = 60_000;

export type MetalCode = "gold" | "silver" | "platinum" | "palladium";

export interface MetalQuote {
  metal: MetalCode;
  label: string;
  currency: "EUR";
  pricePerKilo: number;
  pricePerGram: number;
  pricePerOunce: number;
  /** Change versus the previous close, in percent. */
  changePercent: number;
  previousClosePerKilo: number;
  updatedAt: string;
  source: "reference-feed" | "external";
}

const LABELS: Record<MetalCode, string> = {
  gold: "Or",
  silver: "Argent",
  platinum: "Platine",
  palladium: "Palladium",
};

// Fallback reference quotes (EUR per kilo), overridden below by whatever the
// crawler captured on /prix-actuel-de-lor/ and /prix-actuel-de-largent/.
const REFERENCE_PER_KILO: Record<MetalCode, number> = {
  gold: 122543.54,
  silver: 1857.67,
  platinum: 43120.0,
  palladium: 34980.0,
};

function referenceFor(metal: MetalCode): number {
  const fromCatalog = (path: string): number | null => {
    const item = getCatalogItems().find((c) => c.path === path);
    return item && typeof item.price === "number" && item.price > 0 ? item.price : null;
  };
  if (metal === "gold") return fromCatalog("/prix-actuel-de-lor/") ?? REFERENCE_PER_KILO.gold;
  if (metal === "silver")
    return fromCatalog("/prix-actuel-de-largent/") ?? REFERENCE_PER_KILO.silver;
  return REFERENCE_PER_KILO[metal];
}

/** Deterministic pseudo-random in [-1, 1] from an integer seed. */
function wobble(seed: number): number {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

function round(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function buildQuote(metal: MetalCode, now: Date): MetalQuote {
  const reference = referenceFor(metal);
  const dayIndex = Math.floor(now.getTime() / 86_400_000);
  const slot = Math.floor(now.getTime() / (5 * 60_000)); // 5-minute ticks
  const metalSeed = metal.length * 97 + metal.charCodeAt(0);

  const previousClose = reference * (1 + wobble(dayIndex + metalSeed) * 0.01);
  const pricePerKilo = previousClose * (1 + wobble(slot + metalSeed) * 0.004);
  const changePercent = ((pricePerKilo - previousClose) / previousClose) * 100;

  return {
    metal,
    label: LABELS[metal],
    currency: "EUR",
    pricePerKilo: round(pricePerKilo, 2),
    pricePerGram: round(pricePerKilo / 1000, 2),
    pricePerOunce: round((pricePerKilo / 1000) * TROY_OUNCE_IN_GRAMS, 2),
    changePercent: round(changePercent, 2),
    previousClosePerKilo: round(previousClose, 2),
    updatedAt: now.toISOString(),
    source: "reference-feed",
  };
}

let cache: { at: number; quotes: MetalQuote[] } | null = null;

async function fetchExternal(): Promise<MetalQuote[] | null> {
  const url = process.env.METALS_API_URL;
  if (!url) return null;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return null;
    const payload = (await res.json()) as { quotes?: MetalQuote[] };
    if (!Array.isArray(payload.quotes) || payload.quotes.length === 0) return null;
    return payload.quotes.map((q) => ({ ...q, source: "external" as const }));
  } catch {
    // An unreachable provider must never take the page down — fall through to
    // the reference feed.
    return null;
  }
}

export async function getQuotes(): Promise<MetalQuote[]> {
  const now = Date.now();
  if (cache && now - cache.at < CACHE_TTL_MS) return cache.quotes;

  const external = await fetchExternal();
  const quotes =
    external ??
    (["gold", "silver", "platinum", "palladium"] as MetalCode[]).map((m) =>
      buildQuote(m, new Date(now))
    );

  cache = { at: now, quotes };
  return quotes;
}

export async function getQuote(metal: MetalCode): Promise<MetalQuote | null> {
  const quotes = await getQuotes();
  return quotes.find((q) => q.metal === metal) ?? null;
}

export function isMetalCode(value: string): value is MetalCode {
  return value === "gold" || value === "silver" || value === "platinum" || value === "palladium";
}

/** Accepts the French slugs used in the site's URLs. */
export function metalFromSlug(slug: string): MetalCode | null {
  const table: Record<string, MetalCode> = {
    or: "gold",
    gold: "gold",
    argent: "silver",
    silver: "silver",
    platine: "platinum",
    platinum: "platinum",
    palladium: "palladium",
  };
  return table[slug.toLowerCase()] ?? null;
}
