"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "./gsap";

let instance: Lenis | null = null;

/** The running Lenis instance (null with reduced motion or before mount). */
export const getLenis = () => instance;

/** Pause / resume page scrolling (modals). */
export function lockScroll(locked: boolean) {
  const html = document.documentElement;
  if (locked) {
    instance?.stop();
    html.style.overflow = "hidden";
  } else {
    html.style.overflow = "";
    instance?.start();
  }
}

/**
 * Inertial wheel scrolling (Lenis) driven by GSAP's ticker so ScrollTrigger
 * animations stay perfectly in sync. Touch screens keep native scrolling;
 * nothing runs when the visitor prefers reduced motion.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 90;
    // lerp (rather than a fixed duration) follows the wheel closely: smooth, never floaty
    const lenis = new Lenis({ lerp: 0.11, smoothWheel: true, anchors: { offset: -navH + 8 } });
    instance = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    // Lenis scrolls to in-page anchors itself: move keyboard focus there too
    // (skip link, menu links) so keyboard and screen-reader users follow.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a[href^='#']");
      const id = a?.getAttribute("href")?.slice(1);
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      gsap.ticker.remove(tick);
      lenis.destroy();
      instance = null;
    };
  }, []);
  return null;
}
