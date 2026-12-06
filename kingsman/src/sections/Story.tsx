"use client";

import { useRef, useState } from "react";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/animations/gsap";
import type { SiteContent } from "@/content/types";
import { Icon } from "@/components/ui/Icon";
import { Picture } from "@/components/ui/Picture";
import { RichText } from "@/components/ui/RichText";
import styles from "./Story.module.css";

type Props = { content: NonNullable<SiteContent["story"]> };

/**
 * "Tout savoir" — the client's long-form copy as an editorial chapter book:
 * a dark inset panel, numbered chapters whose titles stay pinned while their
 * text scrolls, ingredient cards, figures, check lists and reason cards that
 * rise in sequence. On phones, chapters after the first open on demand.
 */
export function Story({ content }: Props) {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number[]>([0]);
  const toggle = (i: number) => {
    setOpen((o) => (o.includes(i) ? o.filter((x) => x !== i) : [...o, i]));
    // positions below change: let the scroll animations re-measure
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        gsap.from(q("[data-story-head]"), {
          autoAlpha: 0,
          y: 48,
          duration: 1.1,
          ease: "expo.out",
          stagger: 0.12,
          scrollTrigger: { trigger: q("[data-story-top]")[0], start: "top 80%", once: true },
        });
        const photo = q("[data-story-photo] img")[0];
        if (photo) {
          gsap.fromTo(
            photo,
            { scale: 1.18 },
            { scale: 1, ease: "none", scrollTrigger: { trigger: photo, start: "top bottom", end: "bottom top", scrub: true } },
          );
        }
        q("[data-chapter]").forEach((chapter) => {
          const c = gsap.utils.selector(chapter);
          const tl = gsap.timeline({ scrollTrigger: { trigger: chapter, start: "top 78%", once: true } });
          tl.from(c("[data-chapter-head] > *"), { autoAlpha: 0, x: -36, duration: 1, ease: "expo.out", stagger: 0.08 }, 0)
            .from(c("[data-chapter-body] > *"), { autoAlpha: 0, y: 36, duration: 1, ease: "expo.out", stagger: 0.1 }, 0.1)
            .from(c("[data-item]"), { autoAlpha: 0, y: 26, scale: 0.97, duration: 0.8, ease: "expo.out", stagger: 0.06 }, 0.3);
          const num = c("[data-num]")[0];
          if (num) {
            // the outlined number fills with ember as its chapter is read
            gsap.fromTo(
              num,
              { "--fill": "0%" },
              { "--fill": "100%", ease: "none", scrollTrigger: { trigger: chapter, start: "top 70%", end: "bottom 60%", scrub: true } },
            );
          }
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id={content.id} className={`${styles.section} surface-dark`} data-nav-theme="dark" aria-labelledby={`${content.id}-title`}>
      <span className={styles.weave} aria-hidden="true" />
      <span className={styles.glow} aria-hidden="true" />

      <div className={styles.top} data-story-top>
        <div className={styles.topText}>
          <h2 id={`${content.id}-title`} className={styles.title} data-story-head>
            <RichText text={content.title} />
          </h2>
          <p className={styles.lead} data-story-head>
            {content.lead}
          </p>
        </div>
        {content.image ? (
          <div className={styles.photo} data-story-head data-story-photo>
            <Picture image={content.image} sizes="(max-width: 1023px) 92vw, 480px" />
          </div>
        ) : null}
      </div>

      <div className={styles.chapters}>
        {content.chapters.map((ch, i) => (
          <article key={i} className={styles.chapter} data-chapter data-open={open.includes(i) || undefined}>
            <header className={styles.chapterHead} data-chapter-head>
              <p className={styles.num} data-num aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </p>
              <h3 className={styles.chapterTitle}>
                <RichText text={ch.title} />
              </h3>
              {ch.image ? (
                <div className={styles.chapterPhoto}>
                  <Picture image={ch.image} sizes="(max-width: 1023px) 92vw, 420px" />
                </div>
              ) : null}
            </header>

            <div className={styles.chapterBody} id={`${content.id}-${i + 1}`} data-chapter-body>
              {ch.paragraphs.map((p, k) => (
                <p key={k} className={styles.text}>
                  {p}
                </p>
              ))}

              {ch.ingredients ? (
                <ul className={styles.ingredients}>
                  {ch.ingredients.map((ing, k) => (
                    <li key={ing.name} className={styles.ingredient} data-item>
                      <span className={styles.ingredientNum} aria-hidden="true">
                        {String(k + 1).padStart(2, "0")}
                      </span>
                      <h4>{ing.name}</h4>
                      <p>{ing.text}</p>
                    </li>
                  ))}
                </ul>
              ) : null}

              {ch.facts ? (
                <ul className={styles.facts}>
                  {ch.facts.map((f) => (
                    <li key={f.label} data-item>
                      <strong>{f.value}</strong>
                      <span>{f.label}</span>
                    </li>
                  ))}
                </ul>
              ) : null}

              {ch.lists ? (
                <div className={styles.lists} data-count={ch.lists.length}>
                  {ch.lists.map((l, k) => (
                    <div key={k} className={styles.list}>
                      {l.title ? <h4 className={styles.listTitle}>{l.title}</h4> : null}
                      <ul>
                        {l.items.map((item) => (
                          <li key={item} data-item>
                            <span className={styles.check} aria-hidden="true">
                              <Icon name="check" size={14} />
                            </span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : null}

              {ch.reasons ? (
                <ul className={styles.reasons}>
                  {ch.reasons.map((r) => (
                    <li key={r.title} className={styles.reason} data-item>
                      <span className={styles.reasonIcon} aria-hidden="true">
                        <Icon name={r.icon} size={22} />
                      </span>
                      <h4>{r.title}</h4>
                      <p>{r.text}</p>
                    </li>
                  ))}
                </ul>
              ) : null}

              {ch.closing ? <p className={styles.closing}>{ch.closing}</p> : null}
            </div>
            {i > 0 && ch.paragraphs.length ? (
              <button
                type="button"
                className={styles.more}
                aria-expanded={open.includes(i)}
                aria-controls={`${content.id}-${i + 1}`}
                onClick={() => toggle(i)}
              >
                {open.includes(i) ? "Réduire" : "Lire la suite"}
                <span className={styles.moreIcon} aria-hidden="true">
                  <Icon name="chevron-down" size={16} />
                </span>
              </button>
            ) : null}
          </article>
        ))}
      </div>

      {content.note ? <p className={styles.note}>{content.note}</p> : null}
    </section>
  );
}
