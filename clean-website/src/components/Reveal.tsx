import type { ElementType, ReactNode } from "react";

/**
 * Presentational wrapper that marks a block for scroll reveal.
 * The actual animation is driven globally by <ScrollReveal/>.
 */
export default function Reveal({
  as,
  delay = 0,
  className = "",
  children,
}: {
  as?: ElementType;
  delay?: number;
  className?: string;
  children: ReactNode;
}) {
  const Tag = as ?? "div";
  return (
    <Tag className={`reveal ${className}`} data-delay={delay}>
      {children}
    </Tag>
  );
}
