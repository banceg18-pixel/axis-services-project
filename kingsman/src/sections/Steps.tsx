"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/animations/gsap";
import type { SiteContent } from "@/content/types";
import { Icon } from "@/components/ui/Icon";
import { SectionHeader } from "@/components/ui/SectionHeader";
import styles from "./Steps.module.css";

/** Bento "3 steps" (R21 / K14): each card lands from a corner (±40 px). */
export function Steps({ content }: { content: SiteContent["steps"] }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const corners = [
          [-40, -40],
          [40, -40],
          [-40, 40],
        ];
        gsap.utils.toArray<HTMLElement>("[data-step]", root.current).forEach((el, i) => {
          const [x, y] = corners[i % 3]!;
          gsap.from(el, {
            autoAlpha: 0,
            x,
            y,
            duration: 1.1,
            ease: "expo.out",
            delay: i * 0.06,
            scrollTrigger: { trigger: root.current?.querySelector("[data-bento]"), start: "top 85%", once: true },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id={content.id} className={`${styles.section} surface-light`} data-nav-theme="light">
      <div className="container">
        <SectionHeader eyebrow={content.eyebrow} title={content.title} size="large" />
      </div>
      <ol className={styles.bento} data-bento>
        {content.items.map((s, i) => (
          <li key={s.title} className={styles.card} data-step data-index={i}>
            <span className={styles.ellipse} aria-hidden="true" />
            <Icon name="arrow" size={20} className={styles.corner} />
            <p className={styles.kicker}>{s.kicker}</p>
            <h3 className={styles.title}>{s.title}</h3>
            <p className={styles.text}>{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
