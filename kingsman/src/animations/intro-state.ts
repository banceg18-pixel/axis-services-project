"use client";

/**
 * Coordination between the opening "Le Sceau" (K1) and the load-time
 * entrances of the navbar and hero, which wait for the seal to open.
 * The decision to play is computed once per page load so React strict-mode
 * double effects cannot disagree with each other.
 */
const SEEN_KEY = "kingsman-intro-seen";
let decided: boolean | null = null;
let revealed = false;
const listeners = new Set<() => void>();

export function introWillPlay(enabled: boolean): boolean {
  if (!enabled || typeof window === "undefined") return false;
  if (decided === null) {
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {
      seen = false;
    }
    decided = !seen && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  return decided;
}

export function markIntroSeen() {
  try {
    window.sessionStorage.setItem(SEEN_KEY, "1");
  } catch {
    /* storage unavailable (private mode): the intro simply plays again */
  }
}

/** Runs `cb` when the seal opens (immediately if there is no intro). */
export function onIntroReveal(cb: () => void, enabled: boolean): () => void {
  if (!introWillPlay(enabled) || revealed) {
    cb();
    return () => {};
  }
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function markIntroRevealed() {
  revealed = true;
  listeners.forEach((cb) => cb());
  listeners.clear();
}
