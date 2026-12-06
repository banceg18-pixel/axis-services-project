"use client";

import { gsap } from "./gsap";

/**
 * Shared motion presets. Values come from the reference measurements
 * (docs/interaction-inventory.md): Framer springs are approximated with GSAP
 * eases whose curves were compared to the sampled transforms.
 */

/** In-view entrance (R14, R16, R20, R21, R24): from an offset to rest, once. */
export function enterOnScroll(
  targets: gsap.TweenTarget,
  from: gsap.TweenVars,
  opts: { trigger?: Element | null; start?: string; stagger?: number; duration?: number; delay?: number } = {},
) {
  return gsap.from(targets, {
    opacity: 0,
    duration: opts.duration ?? 1.1,
    ease: "expo.out",
    stagger: opts.stagger ?? 0,
    delay: opts.delay ?? 0,
    ...from,
    scrollTrigger: {
      trigger: (opts.trigger ?? (targets as Element)) as Element,
      start: opts.start ?? "top 85%",
      once: true,
    },
  });
}

/** Scroll-linked translation (R10, R13, R15, R19, R23). */
export function scrubY(
  target: gsap.TweenTarget,
  trigger: Element,
  from: number,
  to: number,
  opts: { start?: string; end?: string; smooth?: number | boolean; extra?: gsap.TweenVars } = {},
) {
  return gsap.fromTo(
    target,
    { y: from },
    {
      y: to,
      ease: "none",
      ...opts.extra,
      scrollTrigger: {
        trigger,
        start: opts.start ?? "top bottom",
        end: opts.end ?? "bottom top",
        scrub: opts.smooth ?? true,
      },
    },
  );
}
