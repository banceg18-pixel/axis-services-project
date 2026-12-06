"use client";

import { useCallback, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { gsap, MOTION_OK, useGSAP } from "@/animations/gsap";
import type { SiteContent, StackCardContent } from "@/content/types";
import { Icon } from "@/components/ui/Icon";
import { Picture } from "@/components/ui/Picture";
import styles from "./StackRotator.module.css";

/** Rest pose per depth, measured on the reference: 0°, −9°, +9°, scale .9 */
const POSE = [
  { rotate: 0, scale: 1 },
  { rotate: -9, scale: 1 },
  { rotate: 9, scale: 1 },
  { rotate: 0, scale: 0.9 },
];
const pose = (depth: number) => POSE[Math.min(depth, POSE.length - 1)]!;

/**
 * Stack rotator (R10–R13 / K6, K7).
 * - next/prev: two-phase timeline measured on the reference (≈ 950 ms):
 *   the front card slides out (+250 px, tilts to 7.5°) while the others slide
 *   the other way; at 320 ms the depth order swaps; everything springs home.
 * - flip: rotateY 0 → 180° with a ~6 % overshoot (perspective 1200 px).
 * Rest poses live in CSS ([data-depth]); GSAP only animates the transitions
 * and then clears its inline transforms.
 */
export function StackRotator({ content }: { content: SiteContent["stack"] }) {
  const root = useRef<HTMLElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const innerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [order, setOrder] = useState(() => content.cards.map((_, i) => i));
  const [flipped, setFlipped] = useState<number | null>(null);
  const busy = useRef(false);
  const pointerStart = useRef<number | null>(null);

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const section = root.current!;
        const bg = section.querySelector("[data-bg-text]");
        if (bg) {
          // gentle drift; the words stay inside the section (see .bgTextWrap)
          const drift = window.innerWidth < 768 ? 50 : 120;
          gsap.fromTo(
            bg,
            { yPercent: 0, y: -drift },
            { y: drift, ease: "none", scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: true } },
          );
          if (content.carbon) {
            gsap.fromTo(
              bg,
              { backgroundPosition: "0px 0px" },
              { backgroundPosition: "180px 120px", ease: "none", scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: true } },
            );
          }
        }
        const float = section.querySelector("[data-float]");
        if (float) {
          gsap.fromTo(
            float,
            { y: 0 },
            {
              keyframes: { y: [0, -24, 0] },
              ease: "none",
              scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: 0.8 },
            },
          );
        }
        // stage entrance
        gsap.from(section.querySelectorAll("[data-card-shell]"), {
          autoAlpha: 0,
          y: 60,
          duration: 1.1,
          ease: "expo.out",
          stagger: 0.08,
          scrollTrigger: { trigger: section, start: "top 75%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const flip = contextSafe((cardIndex: number, toBack: boolean) => {
    const inner = innerRefs.current[cardIndex];
    if (!inner) return;
    setFlipped(toBack ? cardIndex : null);
    gsap.to(inner, {
      rotationY: toBack ? 180 : 0,
      transformPerspective: 1200,
      duration: reduced() ? 0 : 0.95,
      ease: "back.out(1.25)",
      overwrite: true,
    });
    // move focus to the control on the visible face
    requestAnimationFrame(() => {
      const card = cardRefs.current[cardIndex];
      card?.querySelector<HTMLElement>(toBack ? "[data-close]" : "[data-flip]")?.focus({ preventScroll: true });
    });
  });

  const rotate = contextSafe((dir: 1 | -1) => {
    if (busy.current || order.length < 2) return;
    busy.current = true;
    if (flipped !== null) {
      const inner = innerRefs.current[flipped];
      if (inner) gsap.to(inner, { rotationY: 0, duration: 0.3, ease: "power2.out", overwrite: true });
      setFlipped(null);
    }
    const nextOrder = dir === 1 ? [...order.slice(1), order[0]!] : [order[order.length - 1]!, ...order.slice(0, -1)];
    const mover = dir === 1 ? order[0]! : order[order.length - 1]!;
    const els = order.map((i) => cardRefs.current[i]!).filter(Boolean);
    const moverEl = cardRefs.current[mover]!;
    const others = els.filter((el) => el !== moverEl);
    const dist = Math.min(250, (moverEl.offsetWidth || 400) * 0.55) * dir;

    if (reduced()) {
      setOrder(nextOrder);
      busy.current = false;
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(els, { clearProps: "transform" });
        busy.current = false;
      },
    });
    tl.to(moverEl, { x: dist, rotate: 7.5 * dir, duration: 0.32, ease: "power2.inOut" }, 0)
      .to(others, { x: -dist, duration: 0.32, ease: "power2.inOut" }, 0)
      // depth order swaps at the turning point, then every card springs home
      .add(() => flushSync(() => setOrder(nextOrder)), 0.32);
    nextOrder.forEach((cardIndex, depth) => {
      const el = cardRefs.current[cardIndex];
      if (el) tl.to(el, { x: 0, rotate: pose(depth).rotate, scale: pose(depth).scale, duration: 0.65, ease: "expo.out" }, 0.32);
    });
  });

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        rotate(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        rotate(-1);
      } else if (e.key === "Escape" && flipped !== null) {
        flip(flipped, false);
      }
    },
    [rotate, flip, flipped],
  );

  const total = content.cards.length;

  return (
    <section ref={root} className={`${styles.section} surface-light`} data-nav-theme="light" aria-label={content.labels.region}>
      <div className={styles.halo} aria-hidden="true" />
      <div className={styles.bgTextWrap} aria-hidden="true">
        <p className={`${styles.bgText} ${content.carbon ? styles.carbon : ""}`} data-bg-text>
          <span>{content.bgWords[0]}</span>
          <span>{content.bgWords[1]}</span>
        </p>
      </div>

      <div
        className={styles.stage}
        role="group"
        aria-roledescription="carrousel"
        aria-label={content.labels.region}
        onKeyDown={onKeyDown}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("button")) return;
          pointerStart.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (pointerStart.current === null) return;
          const dx = e.clientX - pointerStart.current;
          pointerStart.current = null;
          if (Math.abs(dx) > 50) rotate(dx < 0 ? 1 : -1);
        }}
        onPointerCancel={() => (pointerStart.current = null)}
      >
        <button type="button" className={`${styles.arrow} ${styles.prev}`} onClick={() => rotate(-1)} aria-label={content.labels.prev}>
          <Icon name="chevron-left" size={22} />
        </button>

        <div className={styles.cards}>
          {content.cards.map((card, i) => {
            const depth = order.indexOf(i);
            const isFront = depth === 0;
            const isFlipped = flipped === i;
            return (
              <div
                key={card.id}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                className={`${styles.card} ${card.front.kind === "product" ? styles.productCard : styles.photoCard}`}
                data-depth={Math.min(depth, 3)}
                style={{ zIndex: total - depth }}
                role="group"
                aria-roledescription="carte"
                aria-label={`${depth + 1} / ${total}`}
                aria-hidden={!isFront}
                inert={!isFront}
              >
                <div data-card-shell className={styles.shell}>
                  <div
                    ref={(el) => {
                      innerRefs.current[i] = el;
                    }}
                    className={styles.inner}
                  >
                    <div className={styles.face} inert={isFlipped}>
                      <CardFront card={card} onFlip={() => flip(i, true)} flipped={isFlipped} />
                    </div>
                    <div className={`${styles.face} ${styles.back}`} inert={!isFlipped} aria-hidden={!isFlipped}>
                      <CardBack card={card} closeLabel={content.labels.close} onClose={() => flip(i, false)} />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <button type="button" className={`${styles.arrow} ${styles.next}`} onClick={() => rotate(1)} aria-label={content.labels.next}>
          <Icon name="chevron-right" size={22} />
        </button>
      </div>
      <p className="visually-hidden" aria-live="polite">
        {`${(order[0] ?? 0) + 1} / ${total}`}
      </p>
    </section>
  );
}

function CardFront({ card, onFlip, flipped }: { card: StackCardContent; onFlip: () => void; flipped: boolean }) {
  const f = card.front;
  const flipButton = (
    <button type="button" className={styles.more} onClick={onFlip} data-flip aria-expanded={flipped} aria-label={card.flipLabel}>
      <svg className={styles.ring} viewBox="0 0 100 100" aria-hidden="true">
        <defs>
          <path id={`ring-${card.id}`} d="M50 50 m-38 0 a38 38 0 1 1 76 0 a38 38 0 1 1 -76 0" />
        </defs>
        <text>
          <textPath href={`#ring-${card.id}`}>{`${card.flipLabel} · ${card.flipLabel} · `}</textPath>
        </text>
      </svg>
      <span className={styles.moreDot}>
        <Icon name="plus" size={18} />
      </span>
    </button>
  );

  if (f.kind === "product") {
    return (
      <div className={styles.product}>
        <div className={styles.brand}>
          <p className={styles.brandName}>{f.brand}</p>
          <p className={styles.brandSub}>{f.brandSub}</p>
        </div>
        <div className={styles.molecule} aria-hidden="true" />
        <div className={styles.productImg}>
          <div data-float>
            <Picture image={f.image} sizes="320px" />
          </div>
        </div>
        <ul className={styles.labels}>
          {f.labels.map((l, k) => (
            <li key={l.name} className={styles.label} data-slot={k}>
              <span className={styles.labelName}>{l.name}</span>
              <span className={styles.labelRole}>{l.role}</span>
            </li>
          ))}
        </ul>
        <div className={styles.productText}>
          <h3 className={styles.productTitle}>{f.title}</h3>
          <p className={styles.productSub}>{f.text}</p>
        </div>
        {flipButton}
      </div>
    );
  }

  return (
    <div className={styles.photo}>
      <Picture image={f.image} sizes="(min-width: 768px) 520px, 80vw" className={styles.photoPicture} imgClassName={styles.photoImg} imgStyle={{ objectPosition: f.focal }} />
      <div className={styles.photoShade} aria-hidden="true" />
      <div className={styles.photoText}>
        <h3 className={styles.photoTitle}>{f.title}</h3>
        <p className={styles.photoSubtitle}>{f.subtitle}</p>
        <p className={styles.photoLine}>{f.text}</p>
      </div>
      {flipButton}
    </div>
  );
}

function CardBack({ card, closeLabel, onClose }: { card: StackCardContent; closeLabel: string; onClose: () => void }) {
  return (
    <div className={styles.backFace}>
      <div className={styles.backHead}>
        <p className={styles.backLogo}>{card.back.logo}</p>
        <button type="button" className={styles.close} onClick={onClose} data-close aria-label={closeLabel}>
          <Icon name="close" size={20} />
        </button>
      </div>
      <div className={styles.backVisual} aria-hidden="true" />
      <dl className={styles.rows}>
        {card.back.rows.map((r) => (
          <div key={r.label} className={styles.row}>
            <dt>{r.label}</dt>
            <dd className={r.strong ? styles.strong : undefined}>{r.value}</dd>
          </div>
        ))}
      </dl>
      {card.back.footnote ? <p className={styles.footnote}>{card.back.footnote}</p> : null}
    </div>
  );
}
