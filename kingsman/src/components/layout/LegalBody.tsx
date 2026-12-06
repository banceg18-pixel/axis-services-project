"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/animations/gsap";
import type { LegalPageContent } from "@/content/legal";
import styles from "./LegalPage.module.css";

type Section = LegalPageContent["sections"][number];

const slug = (s: Section, i: number) =>
  s.id ??
  `${i + 1}-${s.heading
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}`;

/** "[À compléter : …]" placeholders are highlighted so nothing provisional goes unnoticed. */
function Paragraph({ text }: { text: string }) {
  const parts = text.split(/(\[À compléter : [^\]]+\])/g);
  return (
    <p>
      {parts.map((part, i) => {
        const m = part.match(/^\[À compléter : ([^\]]+)\]$/);
        return m ? (
          <mark key={i} className={styles.todo}>
            À compléter : {m[1]}
          </mark>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        );
      })}
    </p>
  );
}

/**
 * Document body: sticky table of contents that follows the reading position,
 * numbered section cards that rise into view.
 */
export function LegalBody({ sections }: { sections: Section[] }) {
  const root = useRef<HTMLDivElement>(null);
  const ids = useMemo(() => sections.map(slug), [sections]);
  const [active, setActive] = useState(ids[0]);

  // active entry = last section whose top has passed 35 % of the viewport
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    let frame = 0;
    const measure = () => {
      frame = 0;
      const line = window.innerHeight * 0.35;
      let current = ids[0];
      for (const el of els) if (el.getBoundingClientRect().top <= line) current = el.id;
      // at the very bottom the last section may never reach the line
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        const last = els.findLast((el) => el.getBoundingClientRect().top < window.innerHeight);
        if (last) current = last.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ids]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>("[data-doc-section]", root.current).forEach((el) => {
          gsap.from(el, {
            autoAlpha: 0,
            y: 40,
            duration: 0.9,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} className={styles.layout}>
      <aside className={styles.toc} aria-label="Sommaire">
        <p className={styles.tocTitle}>Sommaire</p>
        <ol>
          {sections.map((s, i) => (
            <li key={ids[i]}>
              <a href={`#${ids[i]}`} aria-current={active === ids[i] ? "true" : undefined} className={styles.tocLink}>
                <span className={styles.tocNum}>{String(i + 1).padStart(2, "0")}</span>
                {s.heading}
              </a>
            </li>
          ))}
        </ol>
      </aside>

      <div className={styles.doc}>
        {sections.map((s, i) => (
          <section key={ids[i]} id={ids[i]} className={styles.card} data-doc-section aria-labelledby={`${ids[i]}-h`}>
            <p className={styles.num} aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </p>
            <div className={styles.cardBody}>
              <h2 id={`${ids[i]}-h`}>{s.heading}</h2>
              {s.body.map((b, k) => (
                <Paragraph key={k} text={b} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
