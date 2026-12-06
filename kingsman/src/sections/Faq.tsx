"use client";

import { useRef, useState } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/animations/gsap";
import type { SiteContent } from "@/content/types";
import { Icon } from "@/components/ui/Icon";
import { SectionHeader } from "@/components/ui/SectionHeader";
import styles from "./Faq.module.css";

/** Accordion of questions: one open at a time, height animated in CSS (grid rows). */
export function Faq({ content }: { content: NonNullable<SiteContent["faq"]> }) {
  const root = useRef<HTMLElement>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from(root.current!.querySelectorAll("[data-faq-item]"), {
          autoAlpha: 0,
          y: 34,
          duration: 0.9,
          ease: "expo.out",
          stagger: 0.07,
          scrollTrigger: { trigger: root.current?.querySelector("[data-faq-list]"), start: "top 85%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id={content.id} className={`${styles.section} surface-light`} data-nav-theme="light">
      <div className={styles.layout}>
        <SectionHeader eyebrow={content.eyebrow} title={content.title} size="large" align="left" className={styles.header} />
        <ul className={styles.list} data-faq-list>
          {content.items.map((item, i) => {
            const open = openIndex === i;
            const id = `faq-${i}`;
            return (
              <li key={item.q} className={styles.item} data-open={open || undefined} data-faq-item>
                <h3 className={styles.q}>
                  <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpenIndex(open ? null : i)}>
                    <span>{item.q}</span>
                    <span className={styles.icon} aria-hidden="true">
                      <Icon name="plus" size={18} />
                    </span>
                  </button>
                </h3>
                <div id={id} className={styles.a} role="region" aria-hidden={!open}>
                  <div>
                    <p>{item.a}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
