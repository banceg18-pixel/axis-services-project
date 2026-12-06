"use client";

import { useEffect, useRef } from "react";
import type { SiteContent } from "@/content/types";
import { ZigzagEdge } from "@/components/ui/ZigzagEdge";
import styles from "./Marquee.module.css";

/**
 * Infinite band (R9 / K5): CSS animation over two copies of the items, speed
 * measured on the reference (60 px/s). The duration is derived from the real
 * track width; the animation pauses when off-screen.
 */
export function Marquee({ content, edge }: { content: SiteContent["marquee"]; edge?: boolean }) {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = track.current;
    const section = root.current;
    if (!el || !section) return;
    const setDuration = () => {
      const half = el.scrollWidth / 2;
      el.style.setProperty("--marquee-duration", `${Math.max(half / content.speed, 8)}s`);
    };
    setDuration();
    const ro = new ResizeObserver(setDuration);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => section.toggleAttribute("data-paused", !e?.isIntersecting));
    io.observe(section);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, [content.speed]);

  const items = content.items;
  return (
    <section ref={root} className={`${styles.marquee} surface-light`} data-nav-theme="light" aria-label={content.eyebrow}>
      {edge ? <ZigzagEdge side="top" /> : null}
      <p className={`${styles.eyebrow} t-eyebrow`}>{content.eyebrow}</p>
      <div className={styles.viewport}>
        <div ref={track} className={styles.track}>
          {[0, 1].map((copy) => (
            <ul key={copy} className={styles.list} aria-hidden={copy === 1 ? true : undefined}>
              {items.map((item, i) => (
                <li key={i} className={styles.item} data-variant={i % 3}>
                  {item.label}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
