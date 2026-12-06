"use client";
import { useSyncExternalStore } from "react";

/** matchMedia as React state; false during prerender (desktop-first, like the CSS). */
export function useMedia(query: string) {
  return useSyncExternalStore(
    (cb) => { const m = matchMedia(query); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); },
    () => matchMedia(query).matches,
    () => false,
  );
}
