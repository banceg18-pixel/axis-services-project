"use client";

/**
 * Single GSAP entry point: plugins are registered once, and every component
 * imports from here so tree-shaking and registration stay consistent.
 * GSAP owns transforms/opacity of animated elements; CSS owns hover/focus and
 * colour transitions. The two never animate the same property.
 */
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, useGSAP);
  // Framer "appear" curve measured on the reference: cubic-bezier(.2,0,.2,1)
  CustomEase.create("framer", "M0,0 C0.2,0 0.2,1 1,1");
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
export const DESKTOP = "(min-width: 768px)";

export { gsap, ScrollTrigger, SplitText, useGSAP };
