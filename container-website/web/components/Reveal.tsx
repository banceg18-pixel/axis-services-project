"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type Ref } from "react";
import { cn } from "@/components/ui";

/**
 * Reveal — fades/slides its children in once they scroll into view.
 * Uses IntersectionObserver, fires once, and is fully neutralised by
 * prefers-reduced-motion (handled in globals.css). Server-rendered
 * content stays in the DOM; only opacity/transform animate.
 */
export default function Reveal({
  children,
  className,
  variant = "up",
  delay = 0,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  variant?: "up" | "left" | "right";
  delay?: number;
  as?: "div" | "li" | "section" | "span";
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            io.disconnect();
            break;
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const style = delay
    ? ({ "--reveal-delay": `${delay}ms` } as unknown as CSSProperties)
    : undefined;

  const Tag = as as "div";
  return (
    <Tag
      ref={ref as Ref<HTMLDivElement>}
      style={style}
      className={cn(
        "reveal",
        variant === "left" && "reveal-left",
        variant === "right" && "reveal-right",
        visible && "is-visible",
        className
      )}
    >
      {children}
    </Tag>
  );
}
