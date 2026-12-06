"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/animations/gsap";
import type { SiteContent } from "@/content/types";
import { Picture } from "@/components/ui/Picture";
import { PillButton } from "@/components/ui/PillButton";
import { RichText } from "@/components/ui/RichText";
import styles from "./FullBleed.module.css";

/** Polygon of a zigzag-edged slit, `open` ∈ [0, 1] (0 = thin slit, 1 = full frame). */
function tearPolygon(w: number, h: number, open: number, tooth: number) {
  const amp = tooth * 0.5;
  const half = (0.06 + open * 0.62) * h; // slit half-height grows past the frame
  const cy = h / 2;
  const n = Math.ceil(w / tooth);
  const top: string[] = [];
  const bottom: string[] = [];
  for (let i = 0; i <= n * 2; i++) {
    const x = Math.min((i * tooth) / 2, w);
    const dy = i % 2 === 0 ? 0 : amp;
    top.push(`${x.toFixed(1)}px ${(cy - half - dy).toFixed(1)}px`);
    bottom.push(`${(w - x).toFixed(1)}px ${(cy + half + dy).toFixed(1)}px`);
  }
  return `polygon(${top.join(",")},${bottom.join(",")})`;
}

/**
 * Full-bleed image (R17 / K9, K11): the photo zooms out from 1.3 to 1 and
 * drifts 300 px while the section crosses the viewport (scrubbed, as on the
 * reference). With `tear`, the frame first opens like the crimped sachet:
 * a zigzag slit widens until it reveals the whole picture. No pinning: the
 * visitor is never held back.
 */
export function FullBleed({ content }: { content: SiteContent["fullBleed"] }) {
  const root = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const section = root.current!;
        const img = section.querySelector("[data-zoom]");
        // framed: gentle zoom inside the frame (the photo is only 1080 px wide)
        const framed = content.layout === "framed";
        gsap.fromTo(
          img,
          { scale: framed ? 1.18 : 1.3, y: 0 },
          {
            scale: 1,
            y: framed ? 0 : 300,
            ease: "power1.out",
            scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: 0.6 },
          },
        );
        gsap.from(section.querySelectorAll("[data-copy]"), {
          autoAlpha: 0,
          y: 40,
          duration: 1,
          ease: "framer",
          stagger: 0.1,
          scrollTrigger: { trigger: section, start: content.tear ? "top 30%" : "top 72%", once: true },
        });

        if (content.tear && frame.current) {
          const el = frame.current;
          const state = { open: 0 };
          const tooth = window.innerWidth < 768 ? 34 : 26;
          const apply = () => {
            if (state.open >= 0.999) {
              el.style.clipPath = "none";
              return;
            }
            el.style.clipPath = tearPolygon(el.offsetWidth, el.offsetHeight, state.open, tooth);
          };
          apply();
          gsap.to(state, {
            open: 1,
            ease: "power2.inOut",
            onUpdate: apply,
            scrollTrigger: { trigger: section, start: "top 90%", end: "top 10%", scrub: 0.4, invalidateOnRefresh: true },
          });
          return () => {
            el.style.clipPath = "";
          };
        }
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  if (content.layout === "framed") {
    return (
      <section
        ref={root}
        className={`${styles.section} ${styles.framedLayout} surface-dark`}
        data-nav-theme="dark"
        data-tear={content.tear || undefined}
      >
        <div ref={frame} className={styles.frame}>
          <span className={styles.ember} aria-hidden="true" />
        </div>
        <div className={styles.split}>
          <div className={styles.content}>
            {content.eyebrow ? (
              <p className={styles.eyebrow} data-copy>
                {content.eyebrow}
              </p>
            ) : null}
            <h2 className={styles.title} data-copy>
              <RichText text={content.title} />
            </h2>
            <p className={styles.text} data-copy>
              {content.text}
            </p>
            <div data-copy className={styles.cta}>
              <PillButton cta={content.cta} />
            </div>
          </div>
          <figure className={styles.photoFrame} data-copy>
            <div className={styles.photoClip}>
              <div className={styles.photoMedia} data-zoom>
                <Picture image={content.image} sizes="(min-width: 1024px) 620px, 92vw" imgClassName={styles.img} />
              </div>
            </div>
          </figure>
        </div>
      </section>
    );
  }

  return (
    <section ref={root} className={`${styles.section} surface-dark`} data-nav-theme="dark" data-tear={content.tear || undefined}>
      <div ref={frame} className={styles.frame}>
        <div className={styles.media} data-zoom>
          <Picture image={content.image} sizes="100vw" imgClassName={styles.img} />
        </div>
        <div className={styles.gradient} aria-hidden="true" />
      </div>
      <div className={styles.content}>
        {content.eyebrow ? (
          <p className={styles.eyebrow} data-copy>
            {content.eyebrow}
          </p>
        ) : null}
        <h2 className={styles.title} data-copy>
          <RichText text={content.title} />
        </h2>
        <p className={styles.text} data-copy>
          {content.text}
        </p>
        <div data-copy className={styles.cta}>
          <PillButton cta={content.cta} />
        </div>
      </div>
    </section>
  );
}
