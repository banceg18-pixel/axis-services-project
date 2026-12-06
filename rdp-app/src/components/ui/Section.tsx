import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type SectionProps = {
  id: string;
  label: string;
  children: ReactNode;
  className?: string;
  /** Classes for the inner framed column (padding, gap…). */
  contentClassName?: string;
};

/**
 * Page section: 32/20/12px side gutters and a framed #fafafa column with
 * 0.5px hairlines left & right (the vertical rules running down the page).
 * Sections sit below the hero: `content-visibility: auto` lets the browser
 * skip their layout and paint until they near the screen (the first frame
 * only lays out what is visible). Nothing is clipped that `overflow-clip`
 * did not already clip; `auto` in the intrinsic size keeps the real height
 * once rendered, so the page does not jump.
 */
export function Section({ id, label, children, className, contentClassName }: SectionProps) {
  return (
    <section
      id={id}
      aria-label={label}
      className={cn(
        "relative flex w-full flex-col items-center justify-center overflow-clip px-3 md:px-5 lg:px-8",
        "[contain-intrinsic-size:auto_1200px] [content-visibility:auto]",
        className,
      )}
    >
      <div
        className={cn(
          "frame-x flex w-full flex-col items-center gap-12 overflow-clip bg-canvas pt-[140px]",
          contentClassName,
        )}
      >
        {children}
      </div>
    </section>
  );
}

type SectionHeadingProps = {
  title: string;
  description: string;
  className?: string;
  /** Balanced line wrapping (all headings except "Capabilities"). */
  balance?: boolean;
};

/** Heading and supporting paragraph (eyebrow badge removed). */
export function SectionHeading({ title, description, className, balance = true }: SectionHeadingProps) {
  const wrap = balance ? "text-balance" : "whitespace-pre-wrap break-words";
  return (
    <div className={cn("flex w-full flex-col items-center justify-center gap-4 overflow-clip px-3 md:px-0", className)}>
      <h2 className={cn("type-heading w-full max-w-[640px] text-center text-ink", wrap)}>{title}</h2>
      <p className={cn("type-lead w-full max-w-[300px] text-center text-muted md:max-w-[470px]", wrap)}>{description}</p>
    </div>
  );
}
