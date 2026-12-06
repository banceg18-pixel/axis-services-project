import { isCurrency, type Currency } from "./money";
import type { ConfigChoice } from "./configurator";

// State of the order funnel, kept in the URL so that a reload or the back
// button never loses anything (docs/RDPFLEX_SPEC.md §4). Parameter names are
// French because they are visible to customers.

export const FUNNEL_STEPS = ["configuration", "ville", "duree", "compte"] as const;
export type FunnelStep = (typeof FUNNEL_STEPS)[number];

export type FunnelState = {
  /** "offer" = door A (preset offer), "custom" = door B (free configuration). */
  mode: "offer" | "custom" | null;
  offerSlug?: string;
  /** Free configuration resources (door B). */
  custom: Partial<Omit<ConfigChoice, "windowsVersion">>;
  /** Windows Server version, chosen with an offer or a free configuration. */
  windowsVersion?: string;
  citySlug?: string;
  durationDays?: number;
  currency?: Currency;
  step?: FunnelStep;
};

type RawParams = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const positiveInt = (v: string | undefined) => {
  if (!v || !/^\d{1,5}$/.test(v)) return undefined;
  const n = Number(v);
  return n > 0 ? n : undefined;
};
const slug = (v: string | undefined) => (v && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v) && v.length <= 60 ? v : undefined);

export function parseFunnelParams(params: RawParams): FunnelState {
  const offerSlug = slug(first(params.offre));
  const custom = first(params.config) === "libre";
  const step = first(params.etape);
  const currency = first(params.devise);
  const windows = first(params.windows);
  return {
    mode: offerSlug ? "offer" : custom ? "custom" : null,
    offerSlug,
    custom: custom
      ? {
          vcpu: positiveInt(first(params.cpu)),
          ramGb: positiveInt(first(params.ram)),
          diskGb: positiveInt(first(params.disque)),
        }
      : {},
    windowsVersion: windows && /^\d{4}$/.test(windows) ? windows : undefined,
    citySlug: slug(first(params.ville)),
    durationDays: positiveInt(first(params.duree)),
    currency: isCurrency(currency) ? currency : undefined,
    step: (FUNNEL_STEPS as readonly string[]).includes(step ?? "") ? (step as FunnelStep) : undefined,
  };
}

/** URL parameters for a state, in a stable order. */
export function funnelParams(state: FunnelState): URLSearchParams {
  const p = new URLSearchParams();
  if (state.mode === "offer" && state.offerSlug) p.set("offre", state.offerSlug);
  if (state.mode === "custom") {
    p.set("config", "libre");
    if (state.custom.vcpu) p.set("cpu", String(state.custom.vcpu));
    if (state.custom.ramGb) p.set("ram", String(state.custom.ramGb));
    if (state.custom.diskGb) p.set("disque", String(state.custom.diskGb));
  }
  if (state.mode && state.windowsVersion) p.set("windows", state.windowsVersion);
  if (state.citySlug) p.set("ville", state.citySlug);
  if (state.durationDays) p.set("duree", String(state.durationDays));
  if (state.currency) p.set("devise", state.currency);
  if (state.step) p.set("etape", state.step);
  return p;
}

export function funnelHref(state: FunnelState, changes: Partial<FunnelState> = {}): string {
  const query = funnelParams({ ...state, ...changes }).toString();
  return query ? `/commander?${query}` : "/commander";
}

export type StepCompletion = { configuration: boolean; ville: boolean; duree: boolean };

/**
 * Step to display: the requested one if every previous step is complete,
 * otherwise the first incomplete step.
 */
export function resolveStep(requested: FunnelStep | undefined, done: StepCompletion): FunnelStep {
  const firstIncomplete: FunnelStep = !done.configuration ? "configuration" : !done.ville ? "ville" : !done.duree ? "duree" : "compte";
  if (!requested) return firstIncomplete;
  return FUNNEL_STEPS.indexOf(requested) <= FUNNEL_STEPS.indexOf(firstIncomplete) ? requested : firstIncomplete;
}

/**
 * Custom RDP name, also used as the Windows computer name: 1–15 characters,
 * letters, digits and hyphens, not only digits, no hyphen at either end.
 */
export function normalizeServerName(raw: string): { ok: true; value: string | null } | { ok: false } {
  const value = raw.trim();
  if (value === "") return { ok: true, value: null };
  if (value.length > 15 || !/^[A-Za-z0-9-]+$/.test(value) || /^\d+$/.test(value) || value.startsWith("-") || value.endsWith("-")) {
    return { ok: false };
  }
  return { ok: true, value: value.toUpperCase() };
}

const REFERENCE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Human-readable order reference, e.g. RDP-K7M2QX (no ambiguous characters). */
export function orderReference(random: (max: number) => number): string {
  let code = "";
  for (let i = 0; i < 6; i++) code += REFERENCE_ALPHABET[random(REFERENCE_ALPHABET.length)];
  return `RDP-${code}`;
}
