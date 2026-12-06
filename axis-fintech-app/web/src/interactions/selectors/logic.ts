// Pure logic of the selectors (no DOM, no imports) so tests/functional/selectors.test.mjs can load it with Node.
// Sources: framer.CqLCzPVE.mjs (useQueryParam runtime ji/Mi/Ni, history pi/di), page-pricing/blog/solutions modules.

/** First value of a query parameter, or undefined when absent (runtime `ji` uses getAll()[0]). */
export function readParam(search: string, name: string): string | undefined {
  const all = new URLSearchParams(search).getAll(name);
  return all.length ? all[0] : undefined;
}

/** Boolean query param (runtime `Ni`): "yes" → true, "no" → false, anything else → initial value. */
export function readBool(search: string, name: string, initial: boolean): boolean {
  const v = readParam(search, name);
  return v === "yes" ? true : v === "no" ? false : initial;
}

/** Param value to store for a boolean (runtime `Ni`/`Mi`): the initial value removes the param. */
export const boolParam = (value: boolean, initial: boolean): string | undefined => (value === initial ? undefined : value ? "yes" : "no");

/** New search string (without "?") after setting/removing `name`; other params keep their order (runtime `ji`). */
export function writeParam(search: string, name: string, value: string | undefined): string {
  const p = new URLSearchParams(search);
  if (value === undefined) p.delete(name);
  else p.set(name, value);
  return p.toString();
}

/**
 * History method chosen by Framer's replaceSearchParams: the first change pushes an entry and remembers the previous
 * search as `queryParamBackAnchorSearch`; coming back to that anchor pushes again and clears it; otherwise replace.
 */
export function historyStep(current: string, next: string, anchor: string | undefined): { method: "push" | "replace"; anchor: string | undefined } {
  const first = anchor === undefined && next !== current;
  const back = anchor !== undefined && next === anchor;
  return { method: first || back ? "push" : "replace", anchor: back ? undefined : anchor ?? (first ? current : undefined) };
}

/** Framer's string equality for filters (`K`/`W` in the page modules, CMS collation type 0): case-insensitive. */
export const sameText = (a: unknown, b: unknown) =>
  typeof a === "string" && typeof b === "string" ? a.toLowerCase() === b.toLowerCase() : a === b;

/** "All" pill is active when the filter is unset or empty (`qt(Kt(value))`). */
export const allActive = (value: string | undefined) => value === undefined || value === "";

/** CMS query `value == null OR field == value`: which items stay rendered, in DOM order. */
export const visibleItems = (labels: string[], value: string | undefined) => labels.map((l) => value === undefined || sameText(l, value));

/** Growth card texts (page-pricing `dn`/`pn`). */
export const growthPlan = (yearly: boolean) =>
  yearly
    ? { price: "$15", note: "Billed yearly · save $36 per user" }
    : { price: "$18", note: "Billed monthly · switch to yearly to save 20%" };

/** Converter variants (ZYb0cUYgf): tap cycles EUR → GBP → JPY → EUR. */
export const CONVERTER = [
  { name: "EUR", cls: "framer-v-1goai3m", code: "EUR", rate: "0.91924", amount: "9,184.20", flag: "--token-466e4a58-6ec1-449a-bca9-bc6fd3683eeb", icon: "framer-97Va9", href: "#1500577026" },
  { name: "GBP", cls: "framer-v-8ju0us", code: "GBP", rate: "0.79193", amount: "7,912.35", flag: "--token-8a9a24be-cd43-4522-b4a2-6d2f0181d3a4", icon: "framer-JJyPx", href: "#23297021" },
  { name: "JPY", cls: "framer-v-1v6le9k", code: "JPY", rate: "148.756", amount: "1,486,240", flag: "--token-ac298f79-332f-4a85-b019-f71987006725", icon: "framer-RpVPp", href: "#890557420" },
] as const;

export type FormState = "incomplete" | "complete" | "pending" | "success" | "error";

/** Framer form reducer `ff`: once in error, edits keep the error state. */
export function formReducer(state: FormState, action: FormState | "submit"): FormState {
  if (action === "submit") return "pending";
  if ((action === "complete" || action === "incomplete") && state === "error") return "error";
  return action;
}

/** Submit Button variant for a form state (`Kt(e, {pending, success}, Default)`). */
export const submitVariant = (s: FormState) => (s === "pending" ? "Pending" : s === "success" ? "Success" : "Default");
