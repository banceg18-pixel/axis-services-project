"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/animations/gsap";
import type { SiteContent } from "@/content/types";
import { Icon } from "@/components/ui/Icon";
import { Picture } from "@/components/ui/Picture";
import { SectionHeader } from "@/components/ui/SectionHeader";
import styles from "./Features.module.css";

/**
 * Argument cards (R15, R16 / K10): white cards alternating left/right, the
 * illustrative object straddles the card edge and drifts 40 px with scroll.
 */
export function Features({ content }: { content: SiteContent["features"] }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>("[data-feature]", root.current).forEach((card) => {
          gsap.from(card, {
            autoAlpha: 0,
            y: 60,
            duration: 1.1,
            ease: "expo.out",
            scrollTrigger: { trigger: card, start: "top 85%", once: true },
          });
          const obj = card.querySelector("[data-object]");
          if (obj) {
            gsap.fromTo(
              obj,
              { y: 0 },
              { y: 40, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: 0.8 } },
            );
          }
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id={content.id} className={`${styles.section} surface-light`} data-nav-theme="light">
      <div className={styles.halo} aria-hidden="true" />
      <div className="container">
        <SectionHeader eyebrow={content.eyebrow} title={content.title} text={content.text} />
      </div>
      <div className={styles.list}>
        {content.items.map((item) => (
          <article
            key={item.title}
            className={styles.card}
            data-side={item.side}
            data-feature
            style={{ "--obj-w": `${item.imageWidth ?? 270}px` } as React.CSSProperties}
          >
            <div className={styles.objectWrap} aria-hidden={item.image.alt ? undefined : true}>
              <div className={styles.glow} />
              <div data-object style={{ rotate: `${item.imageRotate ?? 0}deg` }}>
                <Picture image={item.image} sizes={`${item.imageWidth ?? 270}px`} />
              </div>
            </div>
            <div className={styles.body}>
              <h3 className={`${styles.title} t-title`}>{item.title}</h3>
              <p className={`${styles.text} t-body`}>{item.text}</p>
              <ul className={styles.bullets}>
                {item.bullets.map((b) => (
                  <li key={b}>
                    <Icon name="check" size={20} className={styles.check} />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Icon name="arrow" size={20} className={styles.corner} />
          </article>
        ))}
      </div>
    </section>
  );
}
