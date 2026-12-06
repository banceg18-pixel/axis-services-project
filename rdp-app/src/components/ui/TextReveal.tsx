import { Fragment, type CSSProperties, type ElementType } from "react";

type TextRevealProps = {
  text: string;
  as?: "h1" | "h2" | "p";
  className?: string;
  /** Delay before the first word starts (s). */
  startDelay?: number;
  /** Extra delay added per word (s). */
  stagger?: number;
  duration?: number;
  y?: number;
};

/**
 * Framer "Appear" text effect: text split like Framer does it (no-wrap word
 * spans holding inline-block characters, which also disables kerning the same
 * way); every word slides up from `y` and fades in, one after another.
 * Pure CSS (the `appear` animation in globals.css): it starts with the first
 * paint, before any JavaScript, and runs off the main thread. The animation
 * is on the word, not on each character (same motion, a sixth of the
 * compositor layers: the first paint is ~100 ms sooner).
 */
export function TextReveal({ text, as = "p", className, startDelay = 0, stagger = 0.025, duration = 1.75, y = 35 }: TextRevealProps) {
  const Tag = as as ElementType;
  const words = text.split(" ");
  return (
    <Tag className={className} style={{ "--appear-duration": `${duration}s`, "--appear-y": `${y}px` } as CSSProperties}>
      {/* Read by screen readers; the animated characters below are hidden from them. */}
      <span className="sr-only">{text}</span>
      {words.map((word, wi) => (
        <Fragment key={wi}>
          <span aria-hidden className="appear inline-block whitespace-nowrap" style={{ "--appear-delay": `${(startDelay + wi * stagger).toFixed(3)}s` } as CSSProperties}>
            {Array.from(word).map((ch, ci) => (
              <span key={ci} className="inline-block">
                {ch}
              </span>
            ))}
          </span>
          {wi < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}
