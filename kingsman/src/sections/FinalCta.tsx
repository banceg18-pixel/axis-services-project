"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/animations/gsap";
import type { SiteContent } from "@/content/types";
import { PillButton } from "@/components/ui/PillButton";
import { RichText } from "@/components/ui/RichText";
import { ZigzagEdge } from "@/components/ui/ZigzagEdge";
import { createEmbers, type EmbersHandle } from "@/gfx/embers";
import styles from "./FinalCta.module.css";

type Props = { content: SiteContent["finalCta"]; surface?: "light" | "dark"; embers?: boolean; edge?: boolean };

/** Last call to action (reference "Text Section"); Kingsman adds K16 embers. */
export function FinalCta({ content, surface = "light", embers = false, edge = false }: Props) {
  const root = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from(root.current!.querySelectorAll("[data-reveal]"), {
          autoAlpha: 0,
          y: 40,
          duration: 1,
          ease: "framer",
          stagger: 0.1,
          scrollTrigger: { trigger: root.current, start: "top 75%", once: true },
        });
        if (!embers || !canvasRef.current) return;
        let handle: EmbersHandle | null = null;
        let cancelled = false;
        const small = window.matchMedia("(max-width: 767.98px)").matches;
        createEmbers(canvasRef.current, {
          src: "/media/crest-113.webp",
          count: small ? 90 : 200,
          interactive: window.matchMedia("(pointer: fine)").matches,
        }).then((h) => {
          if (cancelled) h?.destroy();
          else handle = h;
        });
        return () => {
          cancelled = true;
          handle?.destroy();
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className={`${styles.section} surface-${surface}`} data-nav-theme={surface}>
      {edge ? <ZigzagEdge side="top" /> : null}
      {embers ? <canvas ref={canvasRef} className={styles.embers} aria-hidden="true" /> : null}
      <div className={styles.inner}>
        <h2 className={`${styles.title} t-display`} data-reveal>
          <RichText text={content.title} />
        </h2>
        <p className={`${styles.text} t-body`} data-reveal>
          {content.text}
        </p>
        <div className={styles.actions} data-reveal>
          <PillButton cta={content.cta} />
          {content.secondary ? (
            <a
              href={content.secondary.href}
              className={styles.secondary}
              {...(content.secondary.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              {content.secondary.label}
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
