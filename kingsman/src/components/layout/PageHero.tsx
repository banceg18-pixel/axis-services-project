import Link from "next/link";
import { WHATSAPP_URL } from "@/content/kingsman";
import { Icon } from "../ui/Icon";
import { PillButton } from "../ui/PillButton";
import styles from "./PageHero.module.css";

type HeroProps = {
  title: React.ReactNode;
  text?: React.ReactNode;
  /** oversized decorative word behind the title (e.g. "404") */
  watermark?: string;
  /** small element above the title (status badge…) */
  badge?: React.ReactNode;
  children?: React.ReactNode;
};

/**
 * Dark header of the satellite pages (legal, 404, thank-you): title, intro,
 * then a free slot (document switcher, actions…). It sits under the floating
 * navbar, so the navbar reads it as a dark section.
 */
export function PageHero({ title, text, watermark, badge, children }: HeroProps) {
  return (
    <header className={`${styles.hero} surface-dark`} data-nav-theme="hero">
      <span className={styles.glow} aria-hidden="true" />
      <span className={styles.weave} aria-hidden="true" />
      {watermark ? (
        <span className={styles.watermark} aria-hidden="true">
          {watermark}
        </span>
      ) : null}
      <div className={styles.inner}>
        {badge}
        <h1 className={styles.title}>{title}</h1>
        {text ? <p className={styles.text}>{text}</p> : null}
        {children}
      </div>
    </header>
  );
}

/** Primary pill + outlined secondary link, used inside the PageHero. */
export function PageActions({ primary, secondary }: { primary: { label: string; href: string }; secondary?: { label: string; href: string } }) {
  return (
    <div className={styles.actions}>
      <PillButton cta={primary} />
      {secondary ? (
        <Link href={secondary.href} className={styles.ghost}>
          {secondary.label}
        </Link>
      ) : null}
    </div>
  );
}

/** Closing "need help?" card shared by the satellite pages. */
export function HelpCard({ title = "Une question ?", text = "Notre équipe vous répond sur WhatsApp, du lundi au samedi." }: { title?: string; text?: string }) {
  return (
    <section className={styles.help} aria-labelledby="page-help">
      <div className={`${styles.helpCard} surface-dark`}>
        <span className={styles.helpIcon} aria-hidden="true">
          <Icon name="whatsapp" size={26} />
        </span>
        <div className={styles.helpText}>
          <h2 id="page-help">{title}</h2>
          <p>{text}</p>
        </div>
        <div className={styles.helpActions}>
          <PillButton cta={{ label: "Écrire sur WhatsApp", href: WHATSAPP_URL }} />
          <Link href="/" className={styles.ghost}>
            Retour à l&apos;accueil
          </Link>
        </div>
      </div>
    </section>
  );
}
