"use client";
import { animateEl } from "@/lib/animate-el";
// Navigation behaviour on the static SSR markup (docs/audit/composants.md §1, toplevel-deps.pretty.mjs l.9802-13467):
// scroll → Desktop Compact, Product mega-menu, Resources menu, phone drawer, Nav Link states, layout animation.
// The variant DOM (framer-v-* class, data-framer-name, rendered children) is applied like Framer's useVariantState;
// children absent from the SSR (Mega) are rendered in a portal inside the nav.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { animate, type AnimationPlaybackControls } from "motion";
import { ICONS } from "./navigation/icons";
import { Mega, NAV_SPRING } from "./navigation/Mega";
import { V, VARIANT_CLASS, VARIANT_NAME, nextVariant, scrollStep, view, type NavEvent, type ScrollState, type Variant } from "./navigation/logic";

const tok = (id: string) => `var(--token-${id})`;
const WHITE = "var(--token-508d8289-25ef-4942-8ace-93b0f73882a7, rgb(255, 255, 255))";
const GREY = tok("3e5e4f46-604f-47d9-b943-35de2c6526b5"); // #f0f0f0 ($ hover, Nav Link hover/Active)
const CLEAR = "rgba(0, 0, 0, 0)";
const HOVER_TWEEN = { duration: 0.2, ease: [0.44, 0, 0.56, 1] as const }; // jl
const LOGO_SPRING = { type: "spring", bounce: 0.35, duration: 0.6 } as const; // Dl
const LINK_SPRING = { type: "spring", bounce: 0.12, duration: 0.45 } as const; // Nav Link gn
const ROLL_SPRING = { type: "spring", bounce: 0.15, duration: 0.55 } as const; // Nav Link _n
const TAP_SPRING = { type: "spring", bounce: 0.3, duration: 0.3 } as const; // Menu Button whileTap
const VARIANT_CLASSES = Object.values(VARIANT_CLASS);

/** Framer injects icon templates into #svg-templates; make sure the ones the nav uses exist. */
function ensureTemplates() {
  let box = document.getElementById("svg-templates");
  if (!box) {
    box = document.createElement("div");
    box.id = "svg-templates";
    box.setAttribute("style", "position: absolute; overflow: hidden; bottom: 0; left: 0; width: 0; height: 0; z-index: 0; contain: strict");
    box.setAttribute("aria-hidden", "true");
    document.body.appendChild(box);
  }
  for (const ic of Object.values(ICONS))
    if (!document.getElementById(ic.id)) box.insertAdjacentHTML("beforeend", ic.svg.replace("<svg ", `<svg id="${ic.id}" `));
}

const q = <T extends Element = HTMLElement>(root: ParentNode | null | undefined, sel: string) => (root?.querySelector(sel) as T | null) ?? null;
const show = (el: HTMLElement | null, on: boolean) => { if (el) el.style.display = on ? "" : "none"; };
const shown = (el: HTMLElement) => el.getClientRects().length > 0;
type Off = () => void;
function on(el: EventTarget | null, type: string, fn: (e: Event) => void, offs: Off[]) {
  if (!el) return;
  el.addEventListener(type, fn);
  offs.push(() => el.removeEventListener(type, fn));
}
/** Framer onTap: click, plus Enter/Space for the focusable (tabindex=0) divs and href-less anchors. */
function onTap(el: HTMLElement | null, fn: () => void, offs: Off[]) {
  on(el, "click", fn, offs);
  on(el, "keydown", (e) => {
    const k = (e as KeyboardEvent).key;
    if (k === "Enter" || k === " ") { e.preventDefault(); fn(); }
  }, offs);
}
function setVariantClass(el: HTMLElement, v: Variant) {
  el.classList.remove(...VARIANT_CLASSES);
  el.classList.add(VARIANT_CLASS[v]);
  el.setAttribute("data-framer-name", VARIANT_NAME[v]);
}

/**
 * Layout animation (motion layout projection approximated by FLIP): the nav box animates its size, and tracked
 * children their viewport position (CSS `translate`, so motion transforms on them stay independent), same spring.
 */
type Snap = { w: number; h: number; kids: Map<HTMLElement, DOMRect> };
type Flip = { ctl?: AnimationPlaybackControls; w: string; h: string; box: string; moved: Set<HTMLElement> };
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
function snapshot(root: HTMLElement, kids: HTMLElement[], f: Flip): Snap {
  f.ctl?.stop(); // freezes the current (inline) size/translate: the next animation starts from what is on screen
  return { w: root.offsetWidth, h: root.offsetHeight, kids: new Map(kids.filter(shown).map((k) => [k, k.getBoundingClientRect()])) };
}
function resetFlip(root: HTMLElement, f: Flip) {
  root.style.width = f.w;
  root.style.height = f.h;
  root.style.boxSizing = f.box;
  for (const k of f.moved) k.style.translate = "";
  f.moved.clear();
}
function runFlip(root: HTMLElement, before: Snap, kids: HTMLElement[], f: Flip) {
  resetFlip(root, f);
  const w = root.offsetWidth, h = root.offsetHeight;
  const common = kids.filter((k) => before.kids.has(k) && shown(k));
  const after = new Map(common.map((k) => [k, k.getBoundingClientRect()]));
  const moves = common.filter((k) => { const a = before.kids.get(k)!, b = after.get(k)!; return Math.abs(a.left - b.left) > 0.5 || Math.abs(a.top - b.top) > 0.5; });
  if (Math.abs(w - before.w) < 0.5 && Math.abs(h - before.h) < 0.5 && !moves.length) return;
  const applied = new Map<HTMLElement, [number, number]>();
  f.ctl = animate(0, 1, {
    ...NAV_SPRING,
    onUpdate: (p) => {
      root.style.boxSizing = "border-box";
      if (w !== before.w) root.style.width = `${lerp(before.w, w, p)}px`;
      if (h !== before.h) root.style.height = `${lerp(before.h, h, p)}px`;
      const nat = moves.map((k) => { const r = k.getBoundingClientRect(), t = applied.get(k) ?? [0, 0]; return [r.left - t[0], r.top - t[1]]; });
      moves.forEach((k, i) => {
        const a = before.kids.get(k)!, b = after.get(k)!;
        const t: [number, number] = [lerp(a.left, b.left, p) - nat[i][0], lerp(a.top, b.top, p) - nat[i][1]];
        applied.set(k, t);
        k.style.translate = `${t[0]}px ${t[1]}px`;
        f.moved.add(k);
      });
    },
    onComplete: () => resetFlip(root, f),
  });
}

/** Variant state of one nav (Framer useVariantState): `go` snapshots before the change, the layout effect animates. */
function useNavVariant(el: HTMLElement, initial: Variant, kids: () => HTMLElement[]) {
  const [variant, setVariant] = useState<Variant>(initial);
  const cur = useRef(initial);
  const snap = useRef<Snap | null>(null);
  const flip = useRef<Flip>({ w: el.style.width, h: el.style.height, box: el.style.boxSizing, moved: new Set() });
  const go = useCallback((v: Variant) => {
    if (v === cur.current) return;
    snap.current = snapshot(el, kids(), flip.current);
    cur.current = v;
    setVariant(v);
  }, [el, kids]);
  const send = useCallback((e: NavEvent) => go(nextVariant(cur.current, e)), [go]);
  const commit = useCallback(() => {
    if (snap.current) runFlip(el, snap.current, kids(), flip.current);
    snap.current = null;
  }, [el, kids]);
  useEffect(() => () => { flip.current.ctl?.stop(); resetFlip(el, flip.current); }, [el]);
  return { variant, cur, go, send, commit };
}

/** whileHover on a static element: hover target with its own transition, back to the variant value with the nav spring. */
function hoverBg(el: HTMLElement, base: () => string, offs: Off[]) {
  let hovered = false;
  on(el, "mouseenter", () => { hovered = true; animateEl(el, { backgroundColor: GREY }, HOVER_TWEEN); }, offs);
  on(el, "mouseleave", () => { hovered = false; animateEl(el, { backgroundColor: base() }, NAV_SPRING); }, offs);
  return (next: string) => { if (!hovered) animateEl(el, { backgroundColor: next }, NAV_SPRING); };
}

/** Logo container whileHover (Ol desktop / kl compact & phone). */
function logoHover(box: HTMLElement | null, compact: () => boolean, offs: Off[]) {
  on(box, "mouseenter", () => animateEl(box!, compact() ? { rotate: 0, scale: 1.04 } : { rotate: 90, scale: 1.06 }, LOGO_SPRING), offs);
  on(box, "mouseleave", () => animateEl(box!, { rotate: 0, scale: 1 }, NAV_SPRING), offs);
}

/** Nav Link (framer-QIEkd): Default (hover gesture) / Active variants on the SSR anchor. */
function navLink(a: HTMLElement | null, offs: Off[]) {
  if (!a) return { setActive: (_: boolean) => {}, setHover: (_: boolean) => {} };
  const caret = q(a, ".framer-1mglmte");
  const roll = q(a, ".framer-1lk3rtb");
  const lines = roll ? ([...roll.children] as HTMLElement[]) : [];
  let active = false, hovered = false, state = "Default";
  const apply = () => {
    const next = active ? "Active" : hovered ? "hover" : "Default";
    if (next === state) return;
    state = next;
    const before = lines.map((l) => l.getBoundingClientRect().top);
    a.classList.toggle("framer-v-12w4g7f", !active);
    a.classList.toggle("framer-v-sy139q", active);
    a.classList.toggle("hover", next === "hover"); // enabledGestures: hover only on Default
    if (next === "hover") a.removeAttribute("data-framer-name");
    else a.setAttribute("data-framer-name", next);
    animateEl(a, { backgroundColor: next === "Default" ? WHITE : GREY }, LINK_SPRING);
    if (caret) animateEl(caret, { rotate: next === "Default" ? 0 : 180 }, LINK_SPRING);
    lines.forEach((l, i) => { // Roll: justify-content flip (CSS), animated as a layout change
      l.style.transform = "";
      const d = before[i] - l.getBoundingClientRect().top;
      if (Math.abs(d) > 0.5) animateEl(l, { y: [d, 0] }, ROLL_SPRING);
    });
  };
  on(a, "mouseleave", () => { hovered = false; apply(); }, offs);
  return {
    setActive: (v: boolean) => { active = v; apply(); },
    setHover: (v: boolean) => { hovered = v; apply(); },
  };
}

function DesktopNav({ el, route }: { el: HTMLElement; route: string }) {
  const kids = useCallback(() => [
    ...el.querySelectorAll<HTMLElement>(":scope > .framer-evwvoe > *, :scope > .framer-fe5vg8, :scope > .framer-fe5vg8 > *"),
  ], [el]);
  const { variant, cur, go, send, commit } = useNavVariant(el, V.desktop, kids);
  const ctl = useRef<{ product?: ReturnType<typeof navLink>; resources?: ReturnType<typeof navLink>; logo?: [HTMLElement, HTMLElement] }>({});

  // Variant → DOM (classes, conditional children, Nav Link variants, Logo variant, radius), then layout animation.
  useLayoutEffect(() => {
    const v = view(variant);
    setVariantClass(el, variant);
    show(q(el, ":scope > .framer-evwvoe > .framer-i6n0bo"), v.links);
    show(q(el, ":scope > .framer-evwvoe > .framer-20hqzo"), v.links);
    const logo = ctl.current.logo;
    if (logo) { show(logo[0], !v.logoFullDark); show(logo[1], v.logoFullDark); }
    ctl.current.product?.setActive(v.productActive);
    ctl.current.resources?.setActive(v.resourcesActive);
    q(el, ".framer-jcujca-container a")?.setAttribute("aria-expanded", String(v.productActive));
    q(el, ".framer-1k4h0le-container a")?.setAttribute("aria-expanded", String(v.resourcesActive));
    const radius = `${v.bottomRadius}px`;
    if (el.style.borderBottomLeftRadius !== radius) animateEl(el, { borderBottomLeftRadius: radius, borderBottomRightRadius: radius }, NAV_SPRING);
    commit();
  }, [el, variant, commit]);

  useEffect(() => {
    const offs: Off[] = [];
    const link = (c: string) => q(el, `.${c} a.framer-QIEkd`);
    const product = navLink(link("framer-jcujca-container"), offs);
    const resources = navLink(link("framer-1k4h0le-container"), offs);
    ctl.current.product = product;
    ctl.current.resources = resources;

    // Logo "Full Dark" (Compact): same markup as the phone nav's logo instance.
    const box = q(el, ".framer-1m2qsdh-container");
    const mark = q(box, ":scope > .framer-0GepW");
    const dark = document.querySelector(".framer-1m2qsdh-container > .framer-0GepW.framer-v-eb9yhy")?.cloneNode(true) as HTMLElement | undefined;
    if (box && mark && dark) {
      dark.style.display = "none";
      box.appendChild(dark);
      ctl.current.logo = [mark, dark];
      offs.push(() => { dark.remove(); mark.style.display = ""; ctl.current.logo = undefined; });
    }
    logoHover(box, () => cur.current === V.compact, offs);

    // Hover / tap wiring (bundle handlers I, _e, L, M, ge).
    for (const a of [link("framer-jcujca-container"), link("framer-1k4h0le-container")]) {
      a?.setAttribute("aria-haspopup", "true");
      a?.setAttribute("aria-expanded", "false");
    }
    const enter = (c: string, e: NavEvent | null, lk = navLinkFor(c)) => on(link(c), "mouseenter", () => {
      // Framer sets the hover gesture and the parent variant (→ Active, no hover) in the same render.
      const n = e ? nextVariant(cur.current, e) : cur.current;
      if (n === V.product) product.setActive(true);
      if (n === V.resources) resources.setActive(true);
      lk.setHover(true);
      if (e) send(e);
    }, offs);
    const plain = new Map<string, ReturnType<typeof navLink>>();
    function navLinkFor(c: string) {
      if (c === "framer-jcujca-container") return product;
      if (c === "framer-1k4h0le-container") return resources;
      if (!plain.has(c)) plain.set(c, navLink(link(c), offs));
      return plain.get(c)!;
    }
    enter("framer-jcujca-container", "productEnter");
    enter("framer-1o9wgk1-container", "closeLinkEnter");
    enter("framer-m84n5i-container", null); // About: no hoverStart handler
    enter("framer-i5s1s9-container", "closeLinkEnter");
    enter("framer-jfnuix-container", "closeLinkEnter");
    enter("framer-1k4h0le-container", "resourcesEnter");
    on(link("framer-jcujca-container"), "click", () => send("productTap"), offs);
    on(link("framer-jcujca-container"), "keydown", (e) => { // a11y: Enter/Space toggles
      const k = (e as KeyboardEvent).key;
      if (k === "Enter" || k === " ") { e.preventDefault(); go(cur.current === V.product ? V.desktop : V.product); }
    }, offs);
    on(link("framer-1k4h0le-container"), "keydown", (e) => {
      const k = (e as KeyboardEvent).key;
      if (k === "Enter" || k === " ") { e.preventDefault(); send("resourcesTap"); }
    }, offs);
    on(el, "mouseenter", () => send("navEnter"), offs);
    on(el, "mouseleave", () => send("navLeave"), offs);
    // a11y: keyboard focus mirrors hover (expand compact nav; close menus when focus leaves the nav), Escape closes.
    on(el, "focusin", () => send("navEnter"), offs);
    on(el, "focusout", (e) => {
      const to = (e as FocusEvent).relatedTarget as Node | null;
      if (!to || !el.contains(to)) { if (view(cur.current).mega) send("navLeave"); }
    }, offs);
    on(document, "keydown", (e) => {
      if ((e as KeyboardEvent).key !== "Escape" || !view(cur.current).mega) return;
      const trigger = link(cur.current === V.product ? "framer-jcujca-container" : "framer-1k4h0le-container");
      const inside = el.contains(document.activeElement);
      send("escape");
      if (inside) trigger?.focus();
    }, offs);

    // Scroll direction (Main Layout: __framer__scrollDirection {direction:"down", target:Desktop Compact}, repeat).
    let s: ScrollState = { anchor: 0 };
    const onScroll = () => {
      const r = scrollStep(s, scrollY, document.documentElement.scrollHeight - innerHeight, { direction: "down", target: V.compact });
      s = r.state;
      if (r.emit) go((r.value as Variant | undefined) ?? V.desktop); // the variant prop changed: internal state resets to it
    };
    addEventListener("scroll", onScroll, { passive: true });
    offs.push(() => removeEventListener("scroll", onScroll));
    onScroll();

    return () => {
      offs.forEach((f) => f());
      ctl.current = {};
    };
  }, [el, go, send, cur]);

  return createPortal(view(variant).mega ? <Mega route={route} variant={variant} /> : null, el);
}

function PhoneNav({ el }: { el: HTMLElement }) {
  const drawer = q(el, ":scope > .framer-pjy1wz");
  const kids = useCallback(() => (drawer ? ([...drawer.children] as HTMLElement[]) : []), [drawer]);
  const { variant, cur, send, commit } = useNavVariant(el, V.phone, kids);
  const ctl = useRef<{ rows: ((bg: string) => void)[]; productSubs: ((bg: string) => void)[]; resourceSubs: ((bg: string) => void)[] }>({ rows: [], productSubs: [], resourceSubs: [] });

  useLayoutEffect(() => {
    const v = view(variant);
    setVariantClass(el, variant);
    show(q(drawer, ":scope > .framer-1fmrc2k"), v.productLinks);
    show(q(drawer, ":scope > .framer-aw36n5"), v.resourceLinks);
    drawer?.querySelectorAll<HTMLElement>(":scope > a > svg.framer-mbPBj").forEach((s) => show(s, v.rowArrows));
    ctl.current.rows.forEach((f) => f(v.rowsWhite ? WHITE : CLEAR));
    ctl.current.productSubs.forEach((f) => f(v.productSubWhite ? WHITE : CLEAR));
    ctl.current.resourceSubs.forEach((f) => f(v.resourceSubWhite ? WHITE : CLEAR));
    const chevron = (row: string, deg: number) => { const c = q(drawer, `:scope > .${row} > svg`); if (c) animateEl(c, { rotate: deg }, NAV_SPRING); };
    chevron("framer-q1szwi", v.productChevron);
    chevron("framer-pgt7dg", v.resourcesChevron);
    const icon = q<SVGElement>(el, ".framer-2v3lcr > svg");
    if (icon) {
      const [from, to] = v.menuIconX ? [ICONS.ia, ICONS.jo] : [ICONS.jo, ICONS.ia];
      icon.classList.replace(from.cls, to.cls);
      q(icon, "use")?.setAttribute("href", `#${to.id}`);
    }
    q(el, ".framer-2v3lcr")?.setAttribute("aria-expanded", String(v.menuIconX));
    q(drawer, ":scope > .framer-q1szwi")?.setAttribute("aria-expanded", String(variant === V.phoneProduct));
    q(drawer, ":scope > .framer-pgt7dg")?.setAttribute("aria-expanded", String(variant === V.phoneResources));
    commit();
  }, [el, drawer, variant, commit]);

  useEffect(() => {
    const offs: Off[] = [];
    const view0 = () => view(cur.current);
    // Menu Button: whileTap scale 0.9, tap toggles Phone ↔ Phone Open (xe / Se).
    const btn = q(el, ".framer-2v3lcr");
    if (btn) {
      btn.setAttribute("role", "button");
      btn.setAttribute("aria-label", "Menu");
      on(btn, "pointerdown", () => animateEl(btn, { scale: 0.9 }, TAP_SPRING), offs);
      for (const t of ["pointerup", "pointerleave", "pointercancel"]) on(btn, t, () => animateEl(btn, { scale: 1 }, NAV_SPRING), offs);
      onTap(btn, () => send("menuTap"), offs);
    }
    // Drawer rows and sub-links: whileHover $ over the variant background.
    const rows = drawer ? ([...drawer.children].filter((c) => c.matches("a, .framer-q1szwi, .framer-pgt7dg")) as HTMLElement[]) : [];
    ctl.current.rows = rows.map((r) => hoverBg(r, () => (view0().rowsWhite ? WHITE : CLEAR), offs));
    ctl.current.productSubs = [...(drawer?.querySelectorAll<HTMLElement>(":scope > .framer-1fmrc2k > a") ?? [])].map((r) =>
      hoverBg(r, () => (view0().productSubWhite ? WHITE : CLEAR), offs));
    ctl.current.resourceSubs = [...(drawer?.querySelectorAll<HTMLElement>(":scope > .framer-aw36n5 > a") ?? [])].map((r) =>
      hoverBg(r, () => (view0().resourceSubWhite ? WHITE : CLEAR), offs));
    for (const [cls, e] of [["framer-q1szwi", "productRowTap"], ["framer-pgt7dg", "resourcesRowTap"]] as const) {
      const row = q(drawer, `:scope > .${cls}`);
      row?.setAttribute("role", "button");
      row?.setAttribute("aria-expanded", "false");
      onTap(row, () => send(e), offs);
    }
    logoHover(q(el, ".framer-1m2qsdh-container"), () => true, offs);
    on(document, "keydown", (e) => { if ((e as KeyboardEvent).key === "Escape") send("escape"); }, offs);
    return () => { offs.forEach((f) => f()); ctl.current = { rows: [], productSubs: [], resourceSubs: [] }; };
  }, [el, drawer, send, cur]);

  return null;
}

export function NavigationMount({ route }: { route: string }) {
  const [navs, setNavs] = useState<HTMLElement[]>([]);
  useEffect(() => {
    ensureTemplates();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the nav elements come from the mounted static markup
    setNavs([...document.querySelectorAll<HTMLElement>("nav.framer-TfGKT")]);
  }, [route]);
  return (
    <>
      {navs.map((el, i) =>
        el.classList.contains(VARIANT_CLASS[V.phone]) ? <PhoneNav key={`${route}${i}`} el={el} /> : <DesktopNav key={`${route}${i}`} el={el} route={route} />,
      )}
    </>
  );
}
