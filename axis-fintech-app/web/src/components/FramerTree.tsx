// Server-only renderer for the node trees produced by scripts/extract.mjs.
import { createElement, Fragment, type ReactNode, type CSSProperties } from "react";

export type TreeNode = string | { t: string; a?: Record<string, string>; c?: TreeNode[] };

const ATTR: Record<string, string> = {
  class: "className", for: "htmlFor", tabindex: "tabIndex", autocomplete: "autoComplete", readonly: "readOnly",
  maxlength: "maxLength", srcset: "srcSet", crossorigin: "crossOrigin", fetchpriority: "fetchPriority",
  colspan: "colSpan", rowspan: "rowSpan", spellcheck: "spellCheck", datetime: "dateTime", "xlink:href": "xlinkHref",
  enterkeyhint: "enterKeyHint", inputmode: "inputMode", contenteditable: "contentEditable",
};
const BOOL = new Set(["required", "disabled", "checked", "selected", "multiple", "autofocus", "readonly", "hidden", "novalidate"]);
const camel = (s: string) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());

export function parseStyle(s: string): CSSProperties {
  const out: Record<string, string> = {};
  // split on ';' outside parentheses (url(), var(), calc() may contain ';' or ':' rarely)
  let depth = 0, start = 0;
  const decls: string[] = [];
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === "(") depth++;
    else if (ch === ")") depth--;
    else if (ch === ";" && depth === 0) { decls.push(s.slice(start, i)); start = i + 1; }
  }
  decls.push(s.slice(start));
  for (const d of decls) {
    const i = d.indexOf(":");
    if (i < 0) continue;
    const k = d.slice(0, i).trim(), v = d.slice(i + 1).trim();
    if (!k) continue;
    if (k.startsWith("--")) out[k] = v;
    else if (k.startsWith("-")) out[camel(k.slice(1)).replace(/^./, (c) => c.toUpperCase())] = v;
    else out[camel(k)] = v;
  }
  return out as CSSProperties;
}

function props(tag: string, a: Record<string, string> = {}, svg: boolean, kids?: TreeNode[]) {
  const p: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(a)) {
    if (k === "style") { p.style = parseStyle(v); continue; }
    if (k.startsWith("data-") || k.startsWith("aria-")) { p[k] = v; continue; }
    if (BOOL.has(k)) { p[ATTR[k] ?? k] = true; continue; }
    if (ATTR[k]) { p[ATTR[k]] = v; continue; }
    if (svg && k.includes("-")) { p[camel(k)] = v; continue; }
    p[k] = v;
  }
  // Uncontrolled form fields (static markup, behaviour added by client components)
  if (tag === "input" && "value" in p && p.type !== "submit" && p.type !== "hidden") { p.defaultValue = p.value; delete p.value; }
  if (tag === "input" && p.checked) { p.defaultChecked = true; delete p.checked; }
  if (tag === "textarea" && kids?.length) p.defaultValue = kids.join("");
  if (tag === "select") {
    const sel = kids?.find((k) => typeof k === "object" && k.a && "selected" in k.a);
    if (sel && typeof sel === "object") p.defaultValue = sel.a!.value ?? "";
  }
  if (tag === "option") delete p.selected;
  return p;
}

const SVG_TAGS = new Set(["svg", "path", "circle", "use", "g", "rect", "line", "polyline", "polygon", "ellipse", "defs", "clipPath", "linearGradient", "radialGradient", "stop", "mask", "pattern", "symbol", "text", "tspan"]);

export type Override = (node: Exclude<TreeNode, string>, render: (n: TreeNode[]) => ReactNode, key: number) => ReactNode | undefined;

export function renderNodes(nodes: TreeNode[] | undefined, override?: Override, inSvg = false): ReactNode {
  if (!nodes) return null;
  return nodes.map((n, i) => renderNode(n, i, override, inSvg));
}

function renderNode(n: TreeNode, key: number, override?: Override, inSvg = false): ReactNode {
  if (typeof n === "string") return <Fragment key={key}>{n}</Fragment>;
  if (override) {
    const o = override(n, (c) => renderNodes(c, override, inSvg), key);
    if (o !== undefined) return o;
  }
  const svg = inSvg || n.t === "svg" || SVG_TAGS.has(n.t);
  const p = props(n.t, n.a, svg, n.c);
  p.key = key;
  const kids = n.t === "textarea" ? undefined : renderNodes(n.c, override, svg && n.t !== "foreignObject");
  if (["img", "input", "br", "hr", "meta", "link", "source"].includes(n.t)) return createElement(n.t, p);
  return createElement(n.t, p, kids);
}
