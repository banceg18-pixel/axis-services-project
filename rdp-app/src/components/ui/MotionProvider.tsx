"use client";

import { LazyMotion } from "framer-motion";
import type { ReactNode } from "react";

const loadFeatures = () => import("./motion-features").then((module) => module.default);

/**
 * Framer Motion in lazy mode: components use the light `m.*` elements and the
 * animation features arrive in a separate chunk after the page has loaded,
 * so they are not part of the JavaScript that delays the first interaction.
 * `strict` makes any full `motion.*` component an error.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      {children}
    </LazyMotion>
  );
}
