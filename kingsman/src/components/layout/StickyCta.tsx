import type { SiteContent } from "@/content/types";
import { Icon } from "../ui/Icon";
import styles from "./StickyCta.module.css";

/** Mobile-only bottom bar (R26): price hint + primary action, always reachable. */
export function StickyCta({ content }: { content: NonNullable<SiteContent["stickyCta"]> }) {
  const external = content.cta.external || /^https?:/.test(content.cta.href);
  return (
    <div className={styles.bar}>
      <div className={styles.price}>
        <span className={styles.kicker}>{content.kicker}</span>
        <span className={styles.value}>{content.value}</span>
        {content.detail ? <span className={styles.detail}>{content.detail}</span> : null}
      </div>
      <a
        href={content.cta.href}
        className={styles.cta}
        {...(external ? { target: "_blank", rel: "noopener noreferrer", "aria-label": `${content.cta.label} (nouvelle fenêtre)` } : {})}
      >
        {content.cta.label}
        <Icon name="arrow" size={16} />
      </a>
    </div>
  );
}
