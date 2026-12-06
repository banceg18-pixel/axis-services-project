"use client";

import { useEffect } from "react";

/**
 * Keeps the page's top offset equal to the fixed header's real height.
 *
 * theme.css hard-codes `body { padding-top: 192px }` (117px under 1024px,
 * 50px under 768px) — the values the source site ships. The replica's header
 * can land a few pixels taller than that: its rotating USP list is absolutely
 * positioned and the local font metrics differ slightly, so the first rows of
 * content were being clipped under it. Measuring the element removes the
 * guesswork while keeping the source values as the server-rendered default.
 */
export default function HeaderOffset() {
  useEffect(() => {
    const header = document.querySelector("header");
    if (!header) return;

    const apply = () => {
      const height = Math.ceil(header.getBoundingClientRect().height);
      if (height > 0) {
        document.documentElement.style.setProperty("--cdo-header-height", `${height}px`);
      }
    };

    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(header);
    window.addEventListener("orientationchange", apply);
    return () => {
      observer.disconnect();
      window.removeEventListener("orientationchange", apply);
    };
  }, []);

  return null;
}
