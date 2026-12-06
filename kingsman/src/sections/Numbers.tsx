"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/animations/gsap";
import type { SiteContent } from "@/content/types";
import styles from "./Numbers.module.css";

/**
 * Stats (R14 / K8): columns land from (−80,80), (0,80), (80,80) like the
 * reference springs, then each value counts up from 0. Values are rendered in
 * the HTML so they exist without JS and for screen readers.
 */
export function Numbers({ content }: { content: SiteContent["numbers"] }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const cols = gsap.utils.toArray<HTMLElement>("[data-col]", root.current);
        const offsets = [-80, 0, 80];
        const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 80%", once: true } });
        cols.forEach((col, i) => {
          tl.from(col, { autoAlpha: 0, x: offsets[i % 3], y: 80, duration: 1.1, ease: "expo.out" }, i * 0.08);
          const num = col.querySelector<HTMLElement>("[data-num]");
          const target = Number(num?.dataset.num ?? 0);
          if (num) {
            const counter = { v: 0 };
            tl.to(
              counter,
              {
                v: target,
                duration: 1.6,
                ease: "power3.out",
                onUpdate: () => {
                  num.textContent = String(Math.round(counter.v));
                },
              },
              i * 0.08 + 0.1,
            );
          }
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className={`${styles.numbers} surface-light`} data-nav-theme="light">
      <ul className={styles.grid}>
        {content.items.map((item, i) => (
          <li key={item.label} className={styles.col} data-col data-index={i}>
            <p className={styles.value}>
              {item.prefix}
              <span data-num={item.value}>{item.value}</span>
              {item.suffix}
            </p>
            <p className={`${styles.label} t-eyebrow`}>{item.label}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
