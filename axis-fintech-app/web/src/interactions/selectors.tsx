"use client";
import { animateEl } from "@/lib/animate-el";
// Selectors & forms (docs/audit/composants.md §3c, §3d, §6–§10, §13): Monthly/Yearly toggle, blog & /solutions filters,
// Filter Pill, Switch (/products/treasury), Converter (/, /products/payouts), forms + Submit Button.
// Attaches to the static markup; variants = same framer-v-* classes / attributes / motion transitions as the bundle.
// /products/cards frequency list is static in the original (no handler in its module): nothing to attach.
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { type AnimationPlaybackControls } from "motion";
import { submitForm } from "@/lib/submitForm";
import { ICON_CSS, SVG_TEMPLATES } from "./selectors/icons";
import {
  CONVERTER, allActive, boolParam, formReducer, growthPlan, historyStep, readBool, readParam, sameText, submitVariant,
  visibleItems, writeParam, type FormState,
} from "./selectors/logic";

const tok = (id: string) => `var(${id})`;
const T = {
  white: "--token-508d8289-25ef-4942-8ace-93b0f73882a7",
  f7: "--token-dc5d3ffd-db03-41bd-8265-f8668ab12f72",
  f0: "--token-3e5e4f46-604f-47d9-b943-35de2c6526b5",
  ink: "--token-466e4a58-6ec1-449a-bca9-bc6fd3683eeb",
  ink2: "--token-5a5dcd74-1b26-4017-9e13-3e84b8dae42d",
  onInk: "--token-ad88ec39-610d-4049-b505-52d900326a21",
  blue: "--token-e74bb192-828a-4c9f-acc8-19214660ae49",
  grey: "--token-41aea45d-2894-4d03-acf2-e27640811581",
  green: "--token-60b8ca88-0c47-40e2-812f-695d3a683809",
  blueTint: "--token-a812ab1a-54de-4671-96ba-8bd8c81d09b9",
};
const spring = (bounce: number, duration: number) => ({ type: "spring" as const, bounce, duration, delay: 0 });
const tween = (duration: number, ease: readonly [number, number, number, number]) => ({ type: "tween" as const, duration, ease, delay: 0 });
const PILL_COLORS = tween(0.2, [0.44, 0, 0.56, 1]); // Filter Pill L
const ROLL = spring(0.15, 0.55); // Label Roll (Filter Pill R, Submit si)
const ICON_ROLL = tween(0.45, [0.65, 0, 0.35, 1]); // Submit li
const SUBMIT = spring(0.15, 0.4); // Submit oi
const SWITCH = spring(0.25, 0.3); // Switch Xt
const CONV = spring(0.15, 0.35); // Converter Y
const CONV_HOVER = tween(0.18, [0.44, 0, 0.56, 1]); // Converter whileHover X
type Tr = ReturnType<typeof spring> | ReturnType<typeof tween>;

type Off = () => void;
function on<E extends Event>(el: EventTarget, type: string, fn: (e: E) => void, offs: Off[]) {
  el.addEventListener(type, fn as EventListener);
  offs.push(() => el.removeEventListener(type, fn as EventListener));
}
/** motion tap: pointer click, or Enter on the focused element (motion's keyboard press fires on keyup). */
function onTap(el: HTMLElement, fn: () => void, offs: Off[]) {
  on(el, "click", fn, offs);
  on(el, "keyup", (e: KeyboardEvent) => e.key === "Enter" && fn(), offs);
}
/** motion hover ignores touch pointers. */
function onHover(el: HTMLElement, fn: (hovered: boolean) => void, offs: Off[]) {
  on(el, "pointerenter", (e: PointerEvent) => e.pointerType !== "touch" && fn(true), offs);
  on(el, "pointerleave", (e: PointerEvent) => e.pointerType !== "touch" && fn(false), offs);
}
/** Replace a RichText paragraph's text without dropping the node React rendered. */
function setText(el: Element | null | undefined, text: string) {
  if (!el) return;
  if (el.childNodes.length === 1 && el.firstChild?.nodeType === Node.TEXT_NODE) el.firstChild.nodeValue = text;
  else el.textContent = text;
}

/**
 * Layout animation as FLIP (Framer animates layout changes with the variant transition): measure, mutate, then animate
 * each element's translation back from its old position. Translation only; nested deltas are made parent-relative.
 */
const flips = new WeakMap<Element, AnimationPlaybackControls>();
function flip(groups: [Element[], Tr][], mutate: () => void, animated = true) {
  if (!animated) return mutate();
  const els = groups.flatMap(([g]) => g);
  const before = els.map((e) => e.getBoundingClientRect());
  for (const e of els) { flips.get(e)?.stop(); (e as HTMLElement).style.transform = "none"; }
  mutate();
  const d = els.map((e, i) => { const r = e.getBoundingClientRect(); return [before[i].left - r.left, before[i].top - r.top]; });
  let i = 0;
  for (const [g, t] of groups) for (const e of g) {
    let p = e.parentElement as Element | null;
    while (p && !els.includes(p)) p = p.parentElement;
    const j = p ? els.indexOf(p) : -1;
    const dx = d[i][0] - (j >= 0 ? d[j][0] : 0), dy = d[i][1] - (j >= 0 ? d[j][1] : 0);
    i++;
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue;
    flips.set(e, animateEl(e as HTMLElement, { x: [dx, 0], y: [dy, 0] }, t));
  }
}
/** Animate (or set) style values; token colours are resolved first since motion interpolates computed colours. */
const paint = (el: HTMLElement, values: Record<string, string | number>, t: Tr, animated = true) => {
  if (!animated) {
    for (const [k, v] of Object.entries(values)) el.style.setProperty(k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase()), String(v));
    return;
  }
  const cs = getComputedStyle(el);
  const resolved = Object.fromEntries(Object.entries(values).map(([k, v]) => {
    const m = typeof v === "string" ? /^var\((--[\w-]+)\)$/.exec(v) : null;
    return [k, (m && cs.getPropertyValue(m[1]).trim()) || v];
  }));
  animateEl(el, resolved, t);
};

// ---------------------------------------------------------------- Filter Pill (pgngK5a0T)

const PILL = { Default: "framer-v-8rbrb3", Active: "framer-v-z3obfd" };
function filterPill(el: HTMLElement, tap: () => void, offs: Off[]) {
  const label = el.querySelector<HTMLElement>(".framer-e6de2k");
  const p = label?.querySelector("p");
  const roll = [...el.querySelectorAll(".framer-8s00oa > *")];
  let active = el.classList.contains(PILL.Active), hovered = false, hoverCls = false;
  const render = (animated: boolean) => {
    const hover = hovered && !active; // hover gesture only enabled in Default/Light
    flip([[roll, ROLL]], () => {
      el.classList.remove(PILL.Default, PILL.Active);
      el.classList.add(active ? PILL.Active : PILL.Default);
      el.classList.toggle("hover", hover);
      // "tRLYPjmek-hover": {"data-framer-name": undefined}
      if (hover) el.removeAttribute("data-framer-name");
      else el.setAttribute("data-framer-name", active ? "Active" : "Default");
      if (active) {
        label?.style.setProperty("--extracted-r6o4lv", tok(T.onInk));
        p?.setAttribute("style", `--framer-text-alignment:start;--framer-text-color:var(--extracted-r6o4lv, ${tok(T.onInk)})`);
      } else {
        label?.style.removeProperty("--extracted-r6o4lv");
        p?.removeAttribute("style");
      }
    }, animated && hover !== hoverCls);
    hoverCls = hover;
    paint(el, { backgroundColor: tok(active ? T.ink : hover ? T.f0 : T.f7) }, PILL_COLORS, animated);
  };
  onHover(el, (h) => { hovered = h; render(true); }, offs);
  onTap(el, tap, offs);
  return { label: label?.textContent?.trim() ?? "", set(a: boolean, animated: boolean) { if (a !== active) { active = a; render(animated); } } };
}

// ---------------------------------------------------------------- URL state (Framer useQueryParam + replaceSearchParams)

type AnchorState = { queryParamBackAnchorSearch?: string } | null;
function setParam(name: string, value: string | undefined) {
  const current = location.search.slice(1);
  const next = writeParam(current, name, value);
  const { method, anchor } = historyStep(current, next, (history.state as AnchorState)?.queryParamBackAnchorSearch);
  const url = new URL(location.href);
  url.search = next;
  // Next.js merges its own router state into native pushState/replaceState data.
  history[method === "push" ? "pushState" : "replaceState"]({ queryParamBackAnchorSearch: anchor }, "", url.href);
}

function pricing(offs: Off[]) {
  const pills = new Map<string, ReturnType<typeof filterPill>>();
  for (const el of document.querySelectorAll<HTMLElement>('[data-framer-name="Billing"] .framer-B2mW5')) {
    const name = el.getAttribute("name");
    if (name !== "Monthly" && name !== "Yearly") continue;
    pills.set(name, filterPill(el, () => { setParam("yearly", boolParam(name === "Yearly", true)); apply(true); }, offs));
  }
  if (!pills.size) return;
  const apply = (animated: boolean) => {
    const yearly = readBool(location.search, "yearly", true);
    pills.get("Monthly")?.set(!yearly, animated);
    pills.get("Yearly")?.set(yearly, animated);
    const g = growthPlan(yearly); // text swaps are instant in the original (no transition on the RichText)
    for (const card of document.querySelectorAll('[data-framer-name="Growth Plan"]')) {
      setText(card.querySelector(".framer-6u9g25 .framer-1883ie4 p"), g.price);
      setText(card.querySelector(":scope > .framer-1laphfv p"), g.note);
    }
  };
  apply(false);
  on(window, "popstate", () => apply(true), offs);
}

/** Blog (?category=) and /solutions (?industry=): pills + CMS grid filtered by `value == null OR field == value`. */
function collectionFilter(param: string, grid: string, labelSel: string, offs: Off[]) {
  const gridEl = document.querySelector(grid);
  if (!gridEl) return;
  const items = [...gridEl.children].filter((c): c is HTMLElement => c.getAttribute("data-framer-name") === "Item");
  const labels = items.map((i) => i.querySelector(labelSel)?.textContent?.trim() ?? "");
  const pills: ReturnType<typeof filterPill>[] = [];
  for (const el of document.querySelectorAll<HTMLElement>(".framer-B2mW5")) {
    const pill = filterPill(el, () => { setParam(param, pill.label === "All" ? undefined : pill.label); apply(true); }, offs);
    pills.push(pill);
  }
  const apply = (animated: boolean) => {
    const value = readParam(location.search, param);
    for (const p of pills) p.set(p.label === "All" ? allActive(value) : sameText(value, p.label), animated);
    // No transition on the grid in the original: the query result replaces the list instantly.
    visibleItems(labels, value).forEach((v, i) => { items[i].style.display = v ? "" : "none"; });
  };
  apply(false);
  on(window, "popstate", () => apply(true), offs);
}

// ---------------------------------------------------------------- Switch (/products/treasury, decorative)

function switches(offs: Off[]) {
  for (const el of document.querySelectorAll<HTMLElement>(".framer-0ESGv")) {
    const thumb = el.querySelector(".framer-nrcmjj");
    onTap(el, () => {
      const turnOn = el.classList.contains("framer-v-ajziq6");
      flip([[thumb ? [thumb] : [], SWITCH]], () => {
        el.classList.remove("framer-v-18m6i80", "framer-v-ajziq6");
        el.classList.add(turnOn ? "framer-v-18m6i80" : "framer-v-ajziq6");
        el.setAttribute("data-framer-name", turnOn ? "On" : "Off");
      });
      paint(el, { backgroundColor: tok(turnOn ? T.blue : T.grey) }, SWITCH);
    }, offs);
  }
}

// ---------------------------------------------------------------- Converter (ZYb0cUYgf)

function converters(offs: Off[]) {
  for (const root of document.querySelectorAll<HTMLElement>(".framer-t8fMd")) {
    const pill = root.querySelector<HTMLElement>(".framer-1qzqcwv");
    if (!pill) continue;
    let idx = Math.max(0, CONVERTER.findIndex((c) => root.classList.contains(c.cls)));
    const texts = [".framer-1mgi5zk p", ".framer-1q6d8qs p", ".framer-1tppqt2 p"].map((s) => root.querySelector<HTMLElement>(s));
    const flag = root.querySelector<HTMLElement>(".framer-oimzal");
    const icon = flag?.querySelector("svg");
    onTap(pill, () => {
      idx = (idx + 1) % CONVERTER.length;
      const v = CONVERTER[idx];
      flip([[[...root.querySelectorAll("div")], CONV]], () => {
        root.classList.remove(...CONVERTER.map((c) => c.cls));
        root.classList.add(v.cls);
        root.setAttribute("data-framer-name", v.name);
        [v.code, v.rate, v.amount].forEach((t, i) => {
          const p = texts[i];
          if (!p) return;
          setText(p, t);
          if (idx) p.style.setProperty("--framer-text-alignment", "start");
          else { p.style.removeProperty("--framer-text-alignment"); if (!p.getAttribute("style")) p.removeAttribute("style"); }
        });
        if (icon) {
          icon.setAttribute("class", [v.icon, ...[...icon.classList].slice(1)].join(" "));
          icon.querySelector("use")?.setAttribute("href", v.href);
        }
      });
      if (flag) paint(flag, { backgroundColor: tok(v.flag) }, CONV);
    }, offs);
    onHover(pill, (h) => paint(pill, { backgroundColor: tok(h ? T.blueTint : T.white) }, h ? CONV_HOVER : CONV), offs);
  }
}

// ---------------------------------------------------------------- Forms (FormContainer runtime Ow) + Submit Button

const SUBMIT_V = { Default: "framer-v-1h7e1w3", Pending: "framer-v-kf6y95", Success: "framer-v-cu1ync" };
const SUBMIT_ICON = { Pending: ["framer-sbCmE", "#3882473804"], Success: ["framer-uMwCf", "#4119102008"] } as const;
function submitButton(btn: HTMLElement, offs: Off[]) {
  const p = btn.querySelector<HTMLElement>(".framer-js14pk > p");
  const pOrig = p && { cls: p.className, style: p.getAttribute("style"), preset: p.getAttribute("data-styles-preset"), text: p.textContent ?? "" };
  const icon = btn.querySelector(".framer-1747bdj");
  const use = icon?.querySelector("use");
  const iconOrig = icon && { first: icon.classList[0], href: use?.getAttribute("href") ?? "" };
  const labels = [...btn.querySelectorAll(".framer-1iefan7 > *")], icons = [...btn.querySelectorAll(".framer-1axprpj > *")];
  let variant: keyof typeof SUBMIT_V = "Default", hovered = false, hoverCls = false;
  const render = (animated: boolean) => {
    const hover = hovered && variant === "Default";
    flip([[labels, ROLL], [icons, ICON_ROLL]], () => {
      btn.classList.remove(...Object.values(SUBMIT_V));
      btn.classList.add(SUBMIT_V[variant]);
      btn.classList.toggle("hover", hover);
      if (hover) btn.removeAttribute("data-framer-name");
      else btn.setAttribute("data-framer-name", variant);
      if (p && pOrig) {
        // Success replaces the label with <p dir="auto">Subscribed</p> whatever the label prop is.
        const ok = variant === "Success";
        p.className = ok ? "framer-text" : pOrig.cls;
        for (const [a, v] of [["style", pOrig.style], ["data-styles-preset", pOrig.preset]] as const)
          if (ok || v === null) p.removeAttribute(a); else p.setAttribute(a, v);
        setText(p, ok ? "Subscribed" : pOrig.text);
      }
      if (icon && iconOrig) {
        const [cls, href] = variant === "Default" ? [iconOrig.first, iconOrig.href] : SUBMIT_ICON[variant];
        icon.setAttribute("class", [cls, ...[...icon.classList].slice(1)].join(" "));
        use?.setAttribute("href", href);
      }
    }, animated && hover !== hoverCls);
    hoverCls = hover;
    const bg = variant === "Success" ? T.green : hover ? T.ink2 : T.ink;
    paint(btn, { backgroundColor: tok(bg), opacity: variant === "Pending" ? 0.7 : 1 }, SUBMIT, animated);
  };
  onHover(btn, (h) => { hovered = h; render(true); }, offs);
  return (v: keyof typeof SUBMIT_V) => { if (v !== variant) { variant = v; render(true); } };
}

const hasEmptyRequired = (form: HTMLFormElement) =>
  [...form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("input, select, textarea")].some((f) => f.required && f.value === "");

function forms(offs: Off[]) {
  for (const form of document.querySelectorAll<HTMLFormElement>("form[data-framer-form]")) {
    const btn = form.querySelector<HTMLElement>("button.framer-6jaDo");
    const setVariant = btn ? submitButton(btn, offs) : () => {};
    let state: FormState = "incomplete", busy = false;
    const dispatch = (a: FormState | "submit") => { state = formReducer(state, a); setVariant(submitVariant(state)); };
    const send = async () => {
      if (busy) return;
      busy = true;
      const honeypots = new Set([...form.querySelectorAll<HTMLInputElement>('input[aria-hidden="true"]')].map((i) => i.name));
      const fields: Record<string, string> = {};
      for (const [k, v] of new FormData(form)) if (!honeypots.has(k) && typeof v === "string") fields[k] = v;
      dispatch("submit");
      try {
        await submitForm({ form: form.getAttribute("data-framer-name") ?? "", fields });
        dispatch("success");
      } catch (e) {
        dispatch("error"); // no visible message in the original: the button returns to Default
        console.error(e);
      }
      busy = false;
    };
    const changed = (e: Event) => {
      const t = e.target;
      if (t instanceof HTMLInputElement && t.classList.contains("framer-form-input")) t.classList.toggle("framer-form-input-empty", !t.value);
      requestAnimationFrame(() => dispatch(hasEmptyRequired(form) ? "incomplete" : "complete"));
    };
    on(form, "input", changed, offs);
    on(form, "change", changed, offs);
    // Native validation (required, type=email) runs before this; resubmission is only allowed from incomplete/complete.
    on(form, "submit", (e: SubmitEvent) => { e.preventDefault(); if (state === "incomplete" || state === "complete") void send(); }, offs);
    // Enter outside a textarea submits a valid form whatever the state (runtime `ee`).
    on(form, "keydown", (e: KeyboardEvent) => {
      if (e.target instanceof HTMLTextAreaElement || e.key !== "Enter" || !form.checkValidity()) return;
      e.preventDefault();
      void send();
    }, offs);
  }
}

// ---------------------------------------------------------------- Mount

export function SelectorsMount({ route }: { route: string }) {
  const [templates, setTemplates] = useState<string[] | null>(null);
  useEffect(() => {
    const offs: Off[] = [];
    if (route === "/pricing") pricing(offs);
    if (route === "/blog") collectionFilter("category", ".framer-wj9v32", ".framer-10xsca", offs);
    if (route === "/solutions") collectionFilter("industry", ".framer-dtm11g", ".framer-1gtyo84", offs);
    switches(offs);
    converters(offs);
    forms(offs);
    // Icons swapped in by variants use Framer's SVG templates (<use href="#id">): add the missing ones, like useSVGTemplate.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read from the mounted static markup; no render-time source exists
    setTemplates(Object.keys(SVG_TEMPLATES).filter((id) => !document.getElementById(id)));
    return () => offs.forEach((off) => off());
  }, [route]);
  if (!templates) return null;
  return createPortal(
    <div aria-hidden="true" style={{ position: "absolute", overflow: "hidden", bottom: 0, left: 0, width: 0, height: 0, zIndex: 0, contain: "strict" }}>
      <style>{ICON_CSS}</style>
      {templates.length > 0 && <div dangerouslySetInnerHTML={{ __html: templates.map((id) => SVG_TEMPLATES[id]).join("\n") }} />}
    </div>,
    document.body,
  );
}
