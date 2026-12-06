"use client";
import { useEffect } from "react";
import { acquire, isMobile, release } from "./engine";
import { SMOOTH_SCROLL } from "./config";

/** Mounted once in the root layout (the original has one instance on every page). */
export default function SmoothScroll() {
  useEffect(() => {
    if (!SMOOTH_SCROLL.enabled || isMobile()) return;
    acquire(SMOOTH_SCROLL.intensity);
    return release;
  }, []);
  return null;
}
