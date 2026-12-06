"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/animations/gsap";
import { getLenis } from "@/animations/smooth-scroll";
import type { SiteContent } from "@/content/types";
import { Icon } from "../ui/Icon";
import { Picture } from "../ui/Picture";
import styles from "./Footer.module.css";

type Props = { brand: SiteContent["brand"]; content: SiteContent["footer"]; surface?: "light" | "dark" };

/**
 * Footer. Kingsman ("columns" given): a full-screen closing page — brand
 * block, three link columns, notices, legal bar with "back to top" and a giant
 * carbon wordmark rising from the bottom. While it is on screen the navbar and
 * the mobile order bar step aside (html[data-footer] / html[data-footer-in]).
 * The reference keeps its measured layout (R24).
 */
export function Footer({ brand, content, surface = "light" }: Props) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const html = document.documentElement;
      // navbar: hides once the footer reaches it; mobile bar: as soon as the footer shows
      const under = ScrollTrigger.create({
        trigger: root.current,
        start: "top 100px",
        end: "bottom top",
        onToggle: (self) => html.toggleAttribute("data-footer", self.isActive),
      });
      const shown = ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => html.toggleAttribute("data-footer-in", self.isActive),
      });
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from(root.current!.querySelectorAll("[data-rise]"), {
          autoAlpha: 0,
          y: 60,
          duration: 1,
          ease: "expo.out",
          stagger: 0.08,
          scrollTrigger: { trigger: root.current, start: "top 90%", once: true },
        });
        const mark = root.current!.querySelector("[data-wordmark]");
        if (mark) {
          gsap.fromTo(
            mark,
            { yPercent: 45 },
            { yPercent: 0, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom bottom", scrub: true } },
          );
        }
      });
      return () => {
        under.kill();
        shown.kill();
        html.removeAttribute("data-footer");
        html.removeAttribute("data-footer-in");
        mm.revert();
      };
    },
    { scope: root },
  );

  const logo = brand.logo ? (
    <Picture image={brand.logo} sizes="140px" imgClassName={styles.logoImg} />
  ) : (
    <span className={styles.logoText}>{brand.logoText ?? brand.name}</span>
  );

  if (!content.columns) {
    return (
      <footer ref={root} className={`${styles.footer} surface-${surface}`} data-nav-theme={surface}>
        <ul className={styles.features}>
          {(content.features ?? []).map((f) => (
            <li key={f.label} data-rise>
              <Icon name={f.icon} size={26} className={styles.featureIcon} />
              {f.label}
            </li>
          ))}
        </ul>
        <div className={styles.wrapper}>
          <div className={styles.top}>
            <a href={brand.homeHref} className={styles.logo} aria-label={`${brand.name} — accueil`}>
              {logo}
            </a>
            <ul className={styles.contacts}>
              {content.contacts.map((c) => (
                <li key={c.label} data-rise>
                  <a href={c.href} className={styles.pill} {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                    <Icon name={c.icon} size={22} />
                    <span>{c.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <Notes content={content} />
          <Bottom content={content} />
        </div>
      </footer>
    );
  }

  return (
    <footer ref={root} className={`${styles.footer} ${styles.rich} surface-${surface}`} data-nav-theme={surface}>
      <div className={styles.inner}>
        {content.features?.length ? (
          <ul className={styles.strip}>
            {content.features.map((f) => (
              <li key={f.label} data-rise>
                <span className={styles.stripIcon}>
                  <Icon name={f.icon} size={20} />
                </span>
                {f.label}
              </li>
            ))}
          </ul>
        ) : null}

        <div className={styles.grid}>
          <div className={styles.brandCol} data-rise>
            <a href={brand.homeHref} className={styles.logo} aria-label={`${brand.name} — accueil`}>
              {logo}
            </a>
            {content.tagline ? <p className={styles.tagline}>{content.tagline}</p> : null}
            {content.payments?.length ? (
              <div className={styles.payments}>
                <p className={styles.payLabel}>
                  <Icon name="lock" size={16} />
                  Paiement sécurisé
                </p>
                <ul>
                  {content.payments.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          {content.columns.map((col) => (
            <nav key={col.title} className={styles.col} aria-label={col.title} data-rise>
              <p className={styles.colTitle}>{col.title}</p>
              <ul>
                {col.links.map((l) => (
                  <li key={l.label + l.href}>
                    <a href={l.href} className={styles.colLink} {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                      {l.icon ? <Icon name={l.icon} size={18} /> : null}
                      <span>{l.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <Notes content={content} />
        <Bottom content={content} backToTop />
      </div>
      <div className={styles.wordmark} aria-hidden="true">
        <span data-wordmark data-text={brand.name.toUpperCase()} />
      </div>
    </footer>
  );
}

function Notes({ content }: { content: SiteContent["footer"] }) {
  return (
    <div className={styles.notes} data-rise>
      {content.paragraphs.map((p, i) => (
        <p key={i}>
          {p.title ? (
            <>
              <strong>{p.title}</strong>
              <br />
            </>
          ) : null}
          {p.text}
        </p>
      ))}
    </div>
  );
}

function Bottom({ content, backToTop = false }: { content: SiteContent["footer"]; backToTop?: boolean }) {
  const toTop = () => {
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(0, { duration: 1.6 });
    else window.scrollTo({ top: 0, behavior: "smooth" });
    // keyboard users continue from the top of the content
    document.getElementById("contenu")?.focus({ preventScroll: true });
  };
  return (
    <div className={styles.bottom} data-rise>
      {content.copyright || content.credit ? (
        <p className={styles.copy}>
          {content.copyright}
          {content.credit ? <span className={styles.credit}> {content.credit}</span> : null}
        </p>
      ) : null}
      <ul className={styles.links}>
        {content.links.map((l) => (
          <li key={l.label}>
            <a href={l.href}>{l.label}</a>
          </li>
        ))}
      </ul>
      {backToTop ? (
        <button type="button" className={styles.toTop} onClick={toTop}>
          Haut de page
          <span className={styles.toTopIcon} aria-hidden="true">
            <Icon name="arrow" size={16} />
          </span>
        </button>
      ) : null}
    </div>
  );
}
