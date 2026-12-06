import type { Cta } from "@/content/types";
import { Icon } from "./Icon";
import styles from "./PillButton.module.css";

type Props = {
  cta: Cta;
  size?: "md" | "sm";
  /** overrides cta.variant */
  variant?: "primary" | "alt";
  className?: string;
};

/**
 * The reference's pill CTA: label + round "dot" with a ↗ arrow (md), or a
 * compact uppercase pill (sm, navbar). External links open in a new tab.
 */
export function PillButton({ cta, size = "md", variant, className }: Props) {
  const v = variant ?? cta.variant ?? "primary";
  const external = cta.external || /^https?:/.test(cta.href);
  return (
    <a
      href={cta.href}
      className={[styles.btn, styles[size], styles[v], className].filter(Boolean).join(" ")}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      aria-label={cta.ariaLabel ?? (external ? `${cta.label} (nouvelle fenêtre)` : undefined)}
    >
      <span className={styles.label}>{cta.label}</span>
      {size === "md" ? (
        <span className={styles.dot} aria-hidden="true">
          <Icon name="arrow" size={18} />
        </span>
      ) : null}
    </a>
  );
}
