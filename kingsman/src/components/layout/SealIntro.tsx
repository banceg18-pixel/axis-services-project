"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/animations/gsap";
import { introWillPlay, markIntroRevealed, markIntroSeen } from "@/animations/intro-state";
import { Picture } from "../ui/Picture";
import styles from "./SealIntro.module.css";

/**
 * K1 — "Le Sceau": in the dark the crest lights up, the orange frame of the
 * box is drawn around it, then the frame grows past the screen edges and the
 * veil lifts on the hero ("opening the box"). ≈ 1.7 s, once per session,
 * skippable by any click / key / wheel / touch, absent with reduced motion.
 * The overlay is server-rendered (no flash of the hero before it) and hidden
 * by CSS when the boot script finds the intro already seen.
 */
export function SealIntro() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      if (!introWillPlay(true)) {
        setGone(true);
        markIntroRevealed();
        return;
      }
      const q = gsap.utils.selector(el);
      const finish = () => {
        markIntroSeen();
        setGone(true);
      };
      const tl = gsap.timeline({ onComplete: finish });
      tl.fromTo(
        q("[data-crest]"),
        { autoAlpha: 0, scale: 0.86, filter: "brightness(2.2) blur(6px)" },
        { autoAlpha: 1, scale: 1, filter: "brightness(1) blur(0px)", duration: 0.7, ease: "power3.out" },
        0.05,
      )
        .fromTo(q("[data-frame-path]"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.75, ease: "power2.inOut" }, 0.15)
        .add(markIntroRevealed, 0.85)
        .to(q("[data-frame]"), { scale: 9, autoAlpha: 0, duration: 0.8, ease: "power3.in" }, 0.9)
        .to(q("[data-crest]"), { scale: 0.45, y: () => -(window.innerHeight / 2 - 45), autoAlpha: 0, duration: 0.7, ease: "power3.inOut" }, 0.9)
        .to(q("[data-veil]"), { autoAlpha: 0, duration: 0.6, ease: "power1.out" }, 1.05);

      const skip = () => tl.progress(1);
      const events = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
      events.forEach((e) => window.addEventListener(e, skip, { once: true, passive: true }));
      return () => {
        events.forEach((e) => window.removeEventListener(e, skip));
        tl.kill();
      };
    },
    { scope: root },
  );

  if (gone) return null;

  return (
    <div ref={root} className={styles.seal} aria-hidden="true">
      <div className={styles.veil} data-veil />
      <div className={styles.frame} data-frame>
        <svg viewBox="0 0 240 290" className={styles.svg}>
          <rect x="2" y="2" width="236" height="286" rx="10" pathLength={1} strokeDasharray="1 1" data-frame-path />
        </svg>
      </div>
      <div className={styles.crest} data-crest>
        <Picture image={{ kind: "media", name: "crest", alt: "" }} sizes="120px" priority />
      </div>
    </div>
  );
}
