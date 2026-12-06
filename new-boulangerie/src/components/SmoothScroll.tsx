"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

// Original "Smooth Scroll" component = Lenis 1.1.9, intensity 8 → duration 0.8 (docs/audit/shared.md)
let lenis: Lenis | null = null;

export default function SmoothScroll() {
  const path = usePathname();
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    lenis = new Lenis({ duration: 0.8 });
    let id = requestAnimationFrame(function raf(t) { lenis?.raf(t); id = requestAnimationFrame(raf); });
    return () => { cancelAnimationFrame(id); lenis?.destroy(); lenis = null; };
  }, []);
  // SPA navigation resets scroll to the top, like Framer
  useEffect(() => { lenis?.scrollTo(0, { immediate: true }); }, [path]);
  return null;
}
