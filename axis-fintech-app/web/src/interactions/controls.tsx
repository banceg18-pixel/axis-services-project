"use client";
// Framer variant components on the static markup (docs/audit/composants.md §3-5, §10, §14-15, §18):
// rolling-label buttons, FAQ items, home Feature Nav, Segmented, Saro / Phone / Mock cards, hover cards.
// Variant tables come from the bundles (controls/specs.ts); the engine swaps the same framer-v-* / hover /
// pressed classes as Framer and replays motion values + layout animations with the same transitions.
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal, flushSync } from "react-dom";
import { SPECS, type SpecName } from "./controls/specs";
import { SPRITES } from "./controls/sprites";
import { apply, bindGestures, onTap, register, setVariant, type Inst } from "./controls/engine";
import {
  FAQ_OPEN, MOCK_DEFAULT, MOCK_DONE, MOCK_RESET_MS, SEGMENTS, arrowIndex, nextPhone, scrollTargetIndex, toggleFaq, toggleSaro,
} from "./controls/logic";

type Portals = Map<HTMLElement, ReactNode>;
const css = (s: Record<string, string | number>) => s as CSSProperties;

/** Framer registers icon templates in #svg-templates on first use (runtime g(id, svg)). */
function ensureSprite(id: string) {
  if (document.getElementById(id)) return;
  let c = document.getElementById("svg-templates");
  if (!c) {
    c = document.createElement("div");
    c.id = "svg-templates";
    c.setAttribute("style", "position: absolute; overflow: hidden; bottom: 0; left: 0; width: 0; height: 0; z-index: 0; contain: strict");
    c.setAttribute("aria-hidden", "true");
    document.body.prepend(c);
  }
  c.insertAdjacentHTML("beforeend", SPRITES[id].replace("<svg ", `<svg id="${id}" `));
}

// Saro Card "Frost" layer (NKd2GPa3e l.363-425), rendered only in the Frozen variant.
const FROST = (
  <div className="framer-56zb69" data-framer-name="Frost" style={css({ backdropFilter: "blur(6px)", backgroundColor: "rgba(235, 243, 255, 0.72)", WebkitBackdropFilter: "blur(6px)" })}>
    <div className="framer-1myg7j2" data-framer-name="Frozen Pill" style={css({ backgroundColor: "var(--token-508d8289-25ef-4942-8ace-93b0f73882a7)", borderBottomLeftRadius: 100, borderBottomRightRadius: 100, borderTopLeftRadius: 100, borderTopRightRadius: 100 })}>
      <svg className="framer-gXmjg framer-1jazgrm" role="presentation" viewBox="0 0 24 24" style={css({ "--1m6trwb": 0, "--21h8s6": "var(--token-e74bb192-828a-4c9f-acc8-19214660ae49)", "--pgex8v": 2 })}>
        <use href="#3637716128" />
      </svg>
      <div className="framer-1fqbjbi" data-framer-name="Frozen" data-framer-component-type="RichTextContainer" style={css({ "--extracted-r6o4lv": "var(--token-e74bb192-828a-4c9f-acc8-19214660ae49)", transform: "none" })}>
        <p className="framer-text framer-styles-preset-iep5lb" data-styles-preset="wens8DLlJ" dir="auto" style={css({ "--framer-text-color": "var(--extracted-r6o4lv, var(--token-e74bb192-828a-4c9f-acc8-19214660ae49))" })}>Frozen · tap to unfreeze</p>
      </div>
    </div>
  </div>
);

// Mock Button "Done" block (Y9I4KtJ_n l.386-433), replaces the Label in the Done variant.
const done = (label: string) => (
  <div className="framer-16tb7iv" data-framer-name="Done">
    <svg className="framer-30Bgq framer-15ugr9e" role="presentation" viewBox="0 0 24 24" style={css({ "--1m6trwb": 0, "--21h8s6": "var(--token-ad88ec39-610d-4049-b505-52d900326a21)", "--pgex8v": 2.5 })}>
      <use href="#2883338743" />
    </svg>
    <div className="framer-10hjxkl" data-framer-name="Done Label" data-framer-component-type="RichTextContainer" style={css({ "--extracted-r6o4lv": "var(--token-ad88ec39-610d-4049-b505-52d900326a21)", transform: "none" })}>
      <p className="framer-text framer-styles-preset-1wbrttb" data-styles-preset="kCliGLO73" dir="auto" style={css({ "--framer-text-color": "var(--extracted-r6o4lv, var(--token-ad88ec39-610d-4049-b505-52d900326a21))" })}>{label}</p>
    </div>
  </div>
);

// Feature Nav scroll targets (page-home l.19633): sections sc-*, offset 120, threshold 0.5.
const FEATURE_TARGETS = ["TLrEKuWX5", "u_XTxQwio", "iPSCIzLOg", "muc8B63yx", "G62zYmhqV"];
const FEATURE_SECTIONS = ["sc-analytics", "sc-accounts", "sc-cards", "sc-budgeting", "sc-fx"];
const offsetTop = (el: HTMLElement) => { let n = 0; for (let r: HTMLElement | null = el; r && r !== document.documentElement; r = r.offsetParent as HTMLElement | null) n += r.offsetTop; return n; };

let uid = 0;

export function ControlsMount({ route }: { route: string }) {
  const [portals, setPortals] = useState<Portals>(new Map());

  useEffect(() => {
    const cleanups: (() => void)[] = [];
    const show = (el: HTMLElement, node: ReactNode | null) => flushSync(() => setPortals((prev) => {
      const m = new Map(prev);
      if (node) m.set(el, node); else m.delete(el);
      return m;
    }));

    // Register every instance first so nested components are excluded from their parents' layout animation.
    const all: [SpecName, Inst][] = [];
    // Filter Pill and Submit Button are owned by selectors.tsx (URL / form state + their hovers).
    for (const name of (Object.keys(SPECS) as SpecName[]).filter((n) => n !== "FilterPill" && n !== "SubmitButton"))
      for (const root of document.querySelectorAll<HTMLElement>("." + SPECS[name].scope))
        if (!root.closest("nav.framer-TfGKT")) all.push([name, register(name, root)]); // navigation.tsx owns the nav bar

    for (const [name, inst] of all) {
      const { root } = inst;
      if (Object.keys(inst.spec.gestures).length) cleanups.push(bindGestures(inst));

      if (name === "FAQItem") {
        const header = root.querySelector<HTMLElement>(".framer-ayv3wj");
        const answer = root.querySelector<HTMLElement>(".framer-te1fu1");
        if (!header || !answer) continue;
        answer.id ||= `faq-answer-${++uid}`;
        header.setAttribute("role", "button");
        header.setAttribute("aria-controls", answer.id);
        const aria = () => {
          header.setAttribute("aria-expanded", String(inst.base === FAQ_OPEN));
          answer.setAttribute("aria-hidden", String(inst.base !== FAQ_OPEN));
        };
        aria();
        cleanups.push(onTap(header, () => setVariant(inst, toggleFaq(inst.base), aria)));
      }

      if (name === "SaroCard") {
        cleanups.push(onTap(root, () => setVariant(inst, toggleSaro(inst.base), () => {
          const frozen = inst.base !== "UQl769PHf";
          if (frozen) ensureSprite("3637716128");
          show(root, frozen ? FROST : null);
        })));
      }

      if (name === "PhoneCard") cleanups.push(onTap(root, () => setVariant(inst, nextPhone(inst.base))));

      if (name === "Segmented")
        [".framer-qw3e6g", ".framer-1qm28o0", ".framer-r6mx37"].forEach((s, i) => {
          const opt = root.querySelector<HTMLElement>(s);
          if (opt) cleanups.push(onTap(opt, () => setVariant(inst, SEGMENTS[i])));
        });

      if (name === "MockButton") {
        const label = root.querySelector<HTMLElement>(".framer-bipstn");
        if (!label) continue;
        const doneLabel = route === "/products/payouts" ? "Sent" : "Paid"; // Fj7QOrgtu of each instance
        let timer: ReturnType<typeof setTimeout> | undefined;
        const toDefault = () => setVariant(inst, MOCK_DEFAULT, () => { show(root, null); root.prepend(label); });
        cleanups.push(onTap(root, () => {
          inst.pressed = false;
          if (inst.base === MOCK_DONE) return;
          ensureSprite("2883338743");
          setVariant(inst, MOCK_DONE, () => { label.remove(); show(root, done(doneLabel)); });
          timer = setTimeout(toDefault, MOCK_RESET_MS);
        }));
        cleanups.push(() => { clearTimeout(timer); if (!label.isConnected) root.prepend(label); });
      }

      if (name === "FeatureNav") {
        const ssrBase = inst.base;
        const links = [...root.querySelectorAll<HTMLAnchorElement>("a")];
        const update = () => {
          const secs = FEATURE_SECTIONS.map((id) => document.getElementById(id));
          if (secs.some((s) => !s)) return;
          const i = scrollTargetIndex(scrollY, secs.map((s) => offsetTop(s!)), 120, 0.5, innerHeight);
          setVariant(inst, i < 0 ? ssrBase : FEATURE_TARGETS[i]);
          const active = FEATURE_TARGETS.indexOf(inst.base);
          links.forEach((a, j) => (j === active ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current")));
        };
        const key = (e: KeyboardEvent) => {
          const cur = links.indexOf(e.target as HTMLAnchorElement);
          const next = cur < 0 ? undefined : arrowIndex(e.key, cur, links.length);
          if (next === undefined) return;
          e.preventDefault();
          links[next].focus();
        };
        update();
        addEventListener("scroll", update, { passive: true });
        addEventListener("resize", update);
        root.addEventListener("keydown", key);
        cleanups.push(() => { removeEventListener("scroll", update); removeEventListener("resize", update); root.removeEventListener("keydown", key); });
      }
    }
    // Initial values without animation (SSR already shows the variant; this aligns motion's state).
    for (const [, inst] of all) apply(inst, true);

    return () => { cleanups.forEach((c) => c()); setPortals(new Map()); };
  }, [route]);

  return <>{[...portals].map(([el, node], i) => createPortal(node, el, String(i)))}</>;
}
