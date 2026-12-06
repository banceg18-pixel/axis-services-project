"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/animations/gsap";
import { RichText } from "./RichText";
import styles from "./SectionHeader.module.css";

type Props = {
  eyebrow?: string;
  title: string;
  text?: string;
  as?: "h2" | "h3";
  size?: "display" | "large";
  align?: "center" | "left";
  className?: string;
  children?: React.ReactNode;
};

/** Eyebrow + monumental title + supporting line, with a fade-up entrance. */
export function SectionHeader({ eyebrow, title, text, as: Tag = "h2", size = "display", align = "center", className, children }: Props) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from(root.current!.children, {
          autoAlpha: 0,
          y: 32,
          duration: 1,
          ease: "framer",
          stagger: 0.1,
          scrollTrigger: { trigger: root.current, start: "top 85%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} className={[styles.header, styles[align], className].filter(Boolean).join(" ")}>
      {eyebrow ? <p className={`${styles.eyebrow} t-eyebrow`}>{eyebrow}</p> : null}
      <Tag className={`${styles.title} ${size === "display" ? "t-display" : styles.large}`}>
        <RichText text={title} />
      </Tag>
      {text ? <p className={`${styles.text} t-body`}>{text}</p> : null}
      {children}
    </div>
  );
}
