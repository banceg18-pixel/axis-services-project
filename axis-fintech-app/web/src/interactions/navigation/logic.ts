// Pure logic of the Navigation component (toplevel-deps.pretty.mjs l.9802-13467, docs/audit/composants.md §1).
// No imports: loaded as-is by tests/functional/navigation.test.mjs (Node type stripping).

export const V = {
  desktop: "V4IpOkDEJ",
  compact: "h7dfvDZWE",
  product: "bGrBL_3bf",
  resources: "r9OxJWGoy",
  phone: "voJJXPoU5",
  phoneOpen: "iQFh3bwWg",
  phoneProduct: "HxK8tcOh8",
  phoneResources: "da8tsJPbx",
} as const;
export type Variant = (typeof V)[keyof typeof V];

/** variantClassNames (Tl) and data-framer-name per variant. */
export const VARIANT_CLASS: Record<Variant, string> = {
  V4IpOkDEJ: "framer-v-1is6x80",
  h7dfvDZWE: "framer-v-1vbcxfg",
  bGrBL_3bf: "framer-v-n598nh",
  r9OxJWGoy: "framer-v-sy6eos",
  voJJXPoU5: "framer-v-l94ncv",
  iQFh3bwWg: "framer-v-1a27zwa",
  HxK8tcOh8: "framer-v-1b33ylx",
  da8tsJPbx: "framer-v-11gvyxb",
};
export const VARIANT_NAME: Record<Variant, string> = {
  V4IpOkDEJ: "Desktop",
  h7dfvDZWE: "Desktop Compact",
  bGrBL_3bf: "Product Open",
  r9OxJWGoy: "Resources Open",
  voJJXPoU5: "Phone",
  iQFh3bwWg: "Phone Open",
  HxK8tcOh8: "Phone Product",
  da8tsJPbx: "Phone Resources",
};

const PHONE: readonly Variant[] = [V.phone, V.phoneOpen, V.phoneProduct, V.phoneResources];
const PHONE_OPEN: readonly Variant[] = [V.phoneOpen, V.phoneProduct, V.phoneResources];
export const isPhone = (v: Variant) => PHONE.includes(v);

export type NavEvent =
  | "productEnter" // Nav Link "Product" hoverStart
  | "productTap" // Nav Link "Product" tap (click / Enter)
  | "resourcesEnter" // Nav Link "Resources" hoverStart
  | "resourcesTap" // a11y addition: Enter on "Resources" (no tap handler in the bundle)
  | "closeLinkEnter" // "Solutions" / "Pricing" / "Customers" hoverStart ("About" has none)
  | "navEnter" // nav onMouseEnter (only bound in Desktop Compact)
  | "navLeave" // nav onMouseLeave (and a11y: focus leaving the nav)
  | "escape" // a11y addition
  | "menuTap" // phone Menu Button
  | "productRowTap" // phone Drawer "Product" row
  | "resourcesRowTap"; // phone Drawer "Resources" row

/** Variant transitions, as wired by the bundle's activeVariantCallback handlers. */
export function nextVariant(v: Variant, e: NavEvent): Variant {
  const phone = isPhone(v);
  const linksShown = !phone && v !== V.compact; // F(): the Links row is only rendered then
  switch (e) {
    case "productEnter":
    case "productTap":
      return linksShown ? V.product : v;
    case "resourcesEnter":
      return linksShown ? V.resources : v;
    case "resourcesTap":
      return linksShown ? (v === V.resources ? V.desktop : V.resources) : v;
    case "closeLinkEnter":
      return linksShown ? V.desktop : v;
    case "navEnter":
      return v === V.compact ? V.desktop : v; // ge: compact nav re-expands on hover
    case "navLeave":
      return phone ? v : V.desktop; // M on desktop variants; phone variants re-set themselves
    case "escape":
      return v === V.product || v === V.resources ? V.desktop : PHONE_OPEN.includes(v) ? V.phone : v;
    case "menuTap":
      return !phone ? v : v === V.phone ? V.phoneOpen : V.phone; // xe / Se
    case "productRowTap":
      return !phone ? v : v === V.phoneProduct ? V.phoneOpen : V.phoneProduct; // Oe / xe
    case "resourcesRowTap":
      return !phone ? v : v === V.phoneResources ? V.phoneOpen : V.phoneResources; // je / xe
  }
}

/** What each variant renders / styles (F, R, Ce, Te, De, ke, Ae, Me and the variants:{} maps). */
export function view(v: Variant) {
  const phoneOpen = PHONE_OPEN.includes(v);
  return {
    links: !isPhone(v) && v !== V.compact, // Links row + Divider
    mega: v === V.product || v === V.resources,
    productPanel: v !== V.resources,
    resourcesPanel: v !== V.product,
    productActive: v === V.product, // Nav Link variant Active (Y4BpxcbWM)
    resourcesActive: v === V.resources,
    logoFullDark: v === V.compact || isPhone(v), // Logo variant cb_53EZO9
    bottomRadius: v === V.product || v === V.resources ? 32 : 28,
    // phone drawer
    menuIconX: phoneOpen,
    productLinks: v !== V.phoneOpen && v !== V.phoneResources,
    resourceLinks: v !== V.phoneOpen && v !== V.phoneProduct,
    rowArrows: !phoneOpen,
    rowsWhite: phoneOpen,
    productSubWhite: v === V.phoneProduct,
    resourceSubWhite: v === V.phoneResources,
    productChevron: v === V.phoneProduct ? 180 : 0,
    resourcesChevron: v === V.phoneResources ? 180 : 0,
  };
}

/**
 * Framer runtime scroll-direction hook (framer.mjs `Xl`, threshold `GS = 4`), one step per scroll event.
 * `emitted` mirrors the hook's last value (`c`): target when scrolling in `direction`, undefined otherwise.
 */
export type ScrollState = { last?: number; anchor: number; dir?: "up" | "down"; emitted?: string };
export const SCROLL_THRESHOLD = 4;
export function scrollStep(
  s: ScrollState,
  y: number,
  scrollLength: number,
  cfg: { direction: "up" | "down"; target: string; repeat?: boolean },
): { state: ScrollState; emit: boolean; value?: string } {
  const repeat = cfg.repeat ?? true;
  if ((!repeat && s.emitted === cfg.target) || y > scrollLength || y < 0) return { state: s, emit: false, value: s.emitted };
  const dir = y < (s.last ?? 0) ? "up" : "down";
  const next: ScrollState = { ...s, last: y, dir };
  if (dir !== s.dir) return { state: { ...next, anchor: y }, emit: false, value: s.emitted };
  if (Math.abs(y - s.anchor) < SCROLL_THRESHOLD) return { state: next, emit: false, value: s.emitted };
  const value = dir === cfg.direction ? cfg.target : undefined;
  return { state: { ...next, emitted: value }, emit: value !== s.emitted, value };
}

/** Framer-style relative href from the current route to a target path ("/" based). */
export function relHref(from: string, to: string) {
  const dir = from.split("/").filter(Boolean).slice(0, -1);
  const parts = to.split("/").filter(Boolean);
  let i = 0;
  while (i < dir.length && i < parts.length - 1 && dir[i] === parts[i]) i++;
  const up = dir.length - i;
  return (up ? "../".repeat(up) : "./") + parts.slice(i).join("/");
}
