"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";

type PauseOffscreenProps = { as?: "div" | "section" } & ComponentPropsWithoutRef<"div">;

/**
 * Pauses every CSS animation inside while the block is off screen
 * (`[data-offscreen]` in globals.css): decorative loops (marching dashes,
 * shimmer, floating shapes) then cost nothing until the visitor gets there.
 * Rendered paused; the observer starts them as soon as the block is near.
 */
export function PauseOffscreen({ as: Tag = "div", children, ...rest }: PauseOffscreenProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? el.removeAttribute("data-offscreen") : el.setAttribute("data-offscreen", "")),
      { rootMargin: "100px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <Tag ref={ref} data-offscreen="" {...rest}>
      {children}
    </Tag>
  );
}
