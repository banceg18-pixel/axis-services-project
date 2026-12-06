"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/animations/gsap";
import { onIntroReveal } from "@/animations/intro-state";
import type { SiteContent } from "@/content/types";
import { Icon } from "../ui/Icon";
import { Picture } from "../ui/Picture";
import styles from "./Navbar.module.css";

type Mode = "hero" | "dark" | "light";

type Props = Pick<SiteContent, "brand" | "nav"> & {
  waitForIntro?: boolean;
  /** "bar": full-width bar of the reference · "pill": floating rounded bar (Kingsman) */
  variant?: "bar" | "pill";
};

/** Label shown twice: on hover the first copy rolls up and the second rolls in. */
function Roll({ label }: { label: string }) {
  return (
    <span className={styles.roll}>
      <span>{label}</span>
      <span aria-hidden="true">{label}</span>
    </span>
  );
}

/**
 * Fixed navbar (R1–R5, R25). Its theme follows the section underneath:
 * every section declares data-nav-theme; a ScrollTrigger per section updates
 * `mode`, and CSS transitions the colours (GSAP never animates them).
 * Hover effects (sliding highlight, rolling labels, CTA shine) are pure CSS;
 * JS only positions the highlight under the hovered link.
 */
export function Navbar({ brand, nav, waitForIntro = false, variant = "bar" }: Props) {
  const root = useRef<HTMLElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const linksRef = useRef<HTMLUListElement>(null);
  const [mode, setMode] = useState<Mode>("hero");
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      // the theme switches when a section passes under the middle of the bar
      const probe = () => {
        const r = shellRef.current?.getBoundingClientRect();
        return r ? Math.round(r.top + r.height / 2) : 45;
      };
      const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-nav-theme]"));
      // sections can be nested (a dark header inside a light <main>): the last
      // active one in document order is the innermost, so it wins
      const triggers: ScrollTrigger[] = [];
      const update = () => {
        const i = triggers.findLastIndex((t) => t.isActive);
        if (i >= 0) setMode((sections[i]?.dataset.navTheme as Mode) ?? "light");
      };
      sections.forEach((el) =>
        triggers.push(
          ScrollTrigger.create({
            trigger: el,
            start: () => `top top+=${probe()}`,
            end: () => `bottom top+=${probe()}`,
            invalidateOnRefresh: true,
            onToggle: update,
          }),
        ),
      );
      update();

      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const items = root.current?.querySelectorAll("[data-nav-item]");
        if (!items?.length) return;
        gsap.set(items, { autoAlpha: 0, y: -20 });
        const off = onIntroReveal(() => {
          gsap.to(items, { autoAlpha: 1, y: 0, duration: 1, ease: "framer", delay: waitForIntro ? 0.5 : 1.2, stagger: 0.06 });
        }, waitForIntro);
        return off;
      });
      return () => {
        triggers.forEach((t) => t.kill());
        mm.revert();
      };
    },
    { scope: root },
  );

  /** Moves the hover highlight under `link` (or hides it). */
  const highlight = useCallback((link: HTMLElement | null) => {
    const ul = linksRef.current;
    if (!ul) return;
    if (!link) {
      ul.removeAttribute("data-hover");
      return;
    }
    const first = !ul.hasAttribute("data-hover");
    const r = link.getBoundingClientRect();
    ul.style.setProperty("--ind-x", `${r.left - ul.getBoundingClientRect().left}px`);
    ul.style.setProperty("--ind-w", `${r.width}px`);
    if (first) {
      // appear in place (no slide from the previous position), then slide between links
      void ul.offsetWidth;
      ul.setAttribute("data-hover", "");
    }
  }, []);

  const close = useCallback((restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) toggleRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!panelRef.current?.contains(t) && !toggleRef.current?.contains(t)) close(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open, close]);

  const ctaExternal = nav.cta.external || /^https?:/.test(nav.cta.href);

  return (
    <header ref={root} className={styles.nav} data-mode={mode} data-variant={variant} data-open={open || undefined}>
      <div ref={shellRef} className={styles.shell}>
        <div className={styles.bar} aria-hidden="true" />
        <div className={styles.inner}>
          <a href={brand.homeHref} className={styles.logo} data-nav-item aria-label={`${brand.name} — accueil`}>
            {brand.logo ? (
              <Picture image={brand.logo} sizes="100px" priority imgClassName={styles.logoImg} />
            ) : (
              <span className={styles.logoText}>{brand.logoText ?? brand.name}</span>
            )}
          </a>

          <nav className={styles.links} aria-label="Navigation principale">
            <ul ref={linksRef} onPointerLeave={() => highlight(null)}>
              <li className={styles.indicator} aria-hidden="true" />
              {nav.links.map((l) => (
                <li key={l.href} data-nav-item>
                  <a
                    href={l.href}
                    className={styles.link}
                    onPointerEnter={(e) => highlight(e.currentTarget)}
                    onFocus={(e) => highlight(e.currentTarget)}
                    onBlur={() => highlight(null)}
                  >
                    <Roll label={l.label} />
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className={styles.actions} data-nav-item>
            <a
              href={nav.cta.href}
              className={styles.cta}
              {...(ctaExternal
                ? { target: "_blank", rel: "noopener noreferrer", "aria-label": `${nav.cta.label} (nouvelle fenêtre)` }
                : {})}
            >
              <Roll label={nav.cta.label} />
              <span className={styles.ctaArrow} aria-hidden="true">
                <Icon name="arrow" size={15} />
              </span>
            </a>
            <button
              ref={toggleRef}
              type="button"
              className={styles.toggle}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? nav.closeLabel : nav.menuLabel}
              onClick={() => setOpen((o) => !o)}
            >
              <Icon name={open ? "close" : "menu"} size={18} />
            </button>
          </div>
        </div>
      </div>

      <div ref={panelRef} id="mobile-menu" className={styles.panel} hidden={!open}>
        <nav aria-label="Menu">
          <ul>
            {nav.links.map((l) => (
              <li key={l.href}>
                <a href={l.href} onClick={() => close(false)}>
                  {l.label}
                </a>
              </li>
            ))}
            <li>
              <a
                href={nav.cta.href}
                className={styles.panelCta}
                onClick={() => close(false)}
                {...(nav.cta.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                {nav.cta.label}
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
