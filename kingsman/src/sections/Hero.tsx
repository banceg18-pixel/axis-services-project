"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, SplitText, useGSAP } from "@/animations/gsap";
import { onIntroReveal } from "@/animations/intro-state";
import type { SiteContent } from "@/content/types";
import { Icon } from "@/components/ui/Icon";
import { Picture } from "@/components/ui/Picture";
import { PillButton } from "@/components/ui/PillButton";
import { RichText } from "@/components/ui/RichText";
import styles from "./Hero.module.css";

type Props = { content: SiteContent["hero"]; waitForIntro?: boolean };

/**
 * Hero.
 * - "cover" (reference R6–R8): full-bleed photo, product tilted to 13°.
 * - "stage" (Kingsman): HD night photo in slow push-in, a warm light that
 *   follows the pointer, optional product cut-outs floating at three depths,
 *   words that come into focus one by one, and a scroll-out where the
 *   products rise faster than the photo (depth).
 */
export function Hero({ content, waitForIntro = false }: Props) {
  const root = useRef<HTMLElement>(null);
  const isStage = content.layout === "stage";

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        const title = q("[data-hero-title]")[0] as HTMLElement | undefined;
        const split = title ? SplitText.create(title, { type: "words", wordsClass: styles.word, aria: "none" }) : null;
        const eyebrow = q("[data-hero-eyebrow]")[0] as HTMLElement | undefined;
        const chars = eyebrow ? SplitText.create(eyebrow, { type: "chars" }) : null;

        gsap.set(q("[data-load]"), { autoAlpha: 1 });
        const tl = gsap.timeline({ paused: true, defaults: { ease: "framer", duration: 1 } });
        // optional blocks (proof line, eyebrow) are only animated when present
        const top = q("[data-hero-top]");
        if (top.length) tl.from(top, { autoAlpha: 0, y: -20 }, 0.4);
        tl.from(q("[data-hero-bottom]"), { autoAlpha: 0, y: 26, stagger: 0.1 }, 0.55);
        if (chars?.chars.length) {
          tl.from(chars.chars, { autoAlpha: 0, filter: "blur(6px)", duration: 0.5, stagger: 0.018, ease: "power2.out" }, 0.7);
        }
        if (split?.words.length) {
          // blur filters are costly on phones: rise + fade only there
          const small = window.matchMedia("(max-width: 767.98px)").matches;
          tl.from(
            split.words,
            { autoAlpha: 0, ...(small ? {} : { filter: "blur(16px)" }), yPercent: 40, duration: 1.2, stagger: 0.09, ease: "expo.out" },
            0.35,
          );
        }
        if (q("[data-hero-product]").length) {
          tl.fromTo(q("[data-hero-product]"), { autoAlpha: 0, y: -20, rotate: 0 }, { autoAlpha: 1, y: 0, rotate: content.product?.rotate ?? 0 }, 0.4);
        }

        if (isStage) {
          const bg = q("[data-bg]");
          const pieces = q("[data-piece]");
          // zoom only: the photo is the LCP element and stays fully painted
          tl.fromTo(bg, { scale: 1.18 }, { scale: 1.06, duration: 2.4, ease: "expo.out" }, 0);
          // entrance on the picture, idle float on its wrapper, pointer parallax on
          // the piece itself: three nested layers, no property animated twice
          if (pieces.length) {
            tl.from(
              q("[data-piece] picture"),
              {
                autoAlpha: 0,
                y: 140,
                rotate: (i: number) => [-18, 12, 22][i % 3] ?? 0,
                scale: 0.7,
                duration: 1.6,
                ease: "expo.out",
                stagger: 0.14,
              },
              0.5,
            );
          }
          // idle float, each piece on its own phase
          pieces.forEach((p, i) => {
            gsap.to(p.firstElementChild, {
              y: i % 2 ? 14 : -16,
              rotate: i % 2 ? -2.5 : 2,
              duration: 3.6 + i * 0.7,
              ease: "sine.inOut",
              yoyo: true,
              repeat: -1,
              delay: 1.8 + i * 0.3,
            });
          });
          // scroll-out depth
          const section = root.current!;
          gsap.to(bg, { yPercent: 14, ease: "none", scrollTrigger: { trigger: section, start: "top top", end: "bottom top", scrub: true } });
          if (pieces.length) {
            gsap.to(q("[data-products]"), { y: -160, ease: "none", scrollTrigger: { trigger: section, start: "top top", end: "bottom top", scrub: true } });
          }
          gsap.to(q("[data-copy]"), { y: -70, autoAlpha: 0.2, ease: "none", scrollTrigger: { trigger: section, start: "40% top", end: "bottom top", scrub: true } });
        }

        const off = onIntroReveal(() => tl.play(), waitForIntro);
        return () => {
          off();
          split?.revert();
          chars?.revert();
        };
      });

      // pointer light + parallax (mouse only)
      if (isStage) {
        mm.add(`${MOTION_OK} and (pointer: fine)`, () => {
          const section = root.current!;
          const q = gsap.utils.selector(section);
          const lightX = gsap.quickTo(section, "--lx", { duration: 0.9, ease: "power3.out" });
          const lightY = gsap.quickTo(section, "--ly", { duration: 0.9, ease: "power3.out" });
          const layers = q("[data-piece]").map((el) => ({
            depth: Number((el as HTMLElement).dataset.depth ?? 1),
            x: gsap.quickTo(el, "x", { duration: 1.2, ease: "power3.out" }),
            y: gsap.quickTo(el, "y", { duration: 1.2, ease: "power3.out" }),
          }));
          const bgX = gsap.quickTo(q("[data-bg-shift]"), "x", { duration: 1.6, ease: "power3.out" });
          const onMove = (e: PointerEvent) => {
            const r = section.getBoundingClientRect();
            const nx = (e.clientX - r.left) / r.width;
            const ny = (e.clientY - r.top) / r.height;
            lightX(nx * 100);
            lightY(ny * 100);
            bgX((nx - 0.5) * -18);
            layers.forEach((l) => {
              l.x((nx - 0.5) * 34 * l.depth);
              l.y((ny - 0.5) * 22 * l.depth);
            });
          };
          section.addEventListener("pointermove", onMove);
          return () => section.removeEventListener("pointermove", onMove);
        });
      }
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      className={`${styles.hero} ${isStage ? styles.stageLayout : styles.coverLayout} surface-dark`}
      data-nav-theme="hero"
      id="top"
    >
      <div className={styles.cover} aria-hidden={content.background.alt ? undefined : true}>
        <div className={styles.bgShift} data-bg-shift>
          <div className={styles.bg} data-bg>
            <Picture
              image={content.background}
              priority
              sizes="100vw"
              className={styles.bgPicture}
              imgClassName={styles.coverImg}
              imgStyle={{ objectPosition: content.focal, transform: content.flip ? "scaleX(-1)" : undefined }}
            />
          </div>
        </div>
        {isStage ? (
          <>
            <span className={styles.shade} />
            <span className={styles.light} />
          </>
        ) : null}
      </div>

      {content.product ? (
        <div className={styles.product} data-hero-product data-load style={{ width: content.product.width }}>
          <Picture image={content.product.image} sizes={`${content.product.width}px`} priority />
        </div>
      ) : null}

      {content.products?.length ? (
        <div className={styles.products} data-products aria-hidden="true">
          {content.products.map((p, i) => (
            <div
              key={i}
              className={styles.piece}
              data-piece
              data-depth={p.depth}
              style={{ "--px": `${p.x}%`, "--py": `${p.y}%`, "--pw": p.width, zIndex: Math.round(p.depth * 10) } as React.CSSProperties}
            >
              <div className={styles.pieceFloat}>
                <Picture
                  image={p.image}
                  sizes={`(max-width: 767px) ${Math.round(p.width * 0.62)}px, ${p.width}px`}
                  priority
                  imgStyle={{ rotate: `${p.rotate}deg` }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : null}

      <div className={styles.content} data-copy>
        {content.proof.length ? (
          <ul className={styles.proof} data-hero-top data-load>
            {content.proof.map((p, i) => (
              <li key={i} className={i === 0 ? styles.proofMain : styles.proofSub}>
                {p.icon === "star" ? (
                  <span className={styles.stars} aria-hidden="true">
                    {Array.from({ length: 5 }, (_, k) => (
                      <span key={k} className={k === 4 ? styles.starHalf : styles.star}>
                        <Icon name="star" size={14} />
                      </span>
                    ))}
                  </span>
                ) : p.icon ? (
                  <span className={styles.proofIcon} aria-hidden="true">
                    <Icon name={p.icon} size={i === 0 ? 18 : 16} />
                  </span>
                ) : null}
                {p.strong ? <strong>{p.strong}</strong> : null}
                {p.text ? <span>{p.text}</span> : null}
              </li>
            ))}
          </ul>
        ) : null}

        <h1 className={styles.titleBlock}>
          {content.eyebrow ? (
            <span className={styles.eyebrow} data-hero-eyebrow data-load>
              {content.eyebrow}
            </span>
          ) : null}
          <span className={styles.title} data-hero-title data-load>
            <RichText text={content.title} />
          </span>
        </h1>

        <div className={styles.copy} data-hero-bottom data-load>
          <p className={styles.lead}>{content.lead}</p>
          <p className={styles.text}>{content.text}</p>
        </div>

        <div className={styles.ctaRow} data-hero-bottom data-load>
          <PillButton cta={content.cta} variant={isStage ? "primary" : "alt"} />
          {content.secondary ? (
            <a href={content.secondary.href} className={styles.secondary}>
              {content.secondary.label}
            </a>
          ) : null}
          {content.priceHint ? <p className={styles.priceHint}>{content.priceHint}</p> : null}
        </div>
      </div>

      {isStage ? (
        <a href="#le-bonbon" className={styles.scrollCue} aria-label="Faire défiler vers la suite" data-hero-bottom data-load>
          <span />
        </a>
      ) : null}
    </section>
  );
}
