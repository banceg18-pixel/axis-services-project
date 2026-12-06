"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/animations/gsap";
import type { SiteContent } from "@/content/types";
import { Icon } from "@/components/ui/Icon";
import { SectionHeader } from "@/components/ui/SectionHeader";
import styles from "./Testimonials.module.css";

type Item = SiteContent["testimonials"]["items"][number];
type Rating = NonNullable<SiteContent["testimonials"]["rating"]>;

/**
 * Testimonials (R22, R23 / K15), two layouts:
 * - "marquee" (reference): continuous marquee on desktop (paused on
 *   hover/focus), native scroll-snap carousel with dots on mobile;
 * - "wall" (Kingsman, few real reviews): a light rating card with an
 *   animated star distribution next to calm review cards, stacked on mobile.
 * Giant background words in parallax on the marquee only.
 */
export function Testimonials({ content }: { content: SiteContent["testimonials"] }) {
  const root = useRef<HTMLElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const wall = content.layout === "wall";

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const bg = root.current?.querySelector("[data-bg-text]");
        if (bg) {
          gsap.fromTo(bg, { y: -120 }, { y: 120, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
        }
        const rating = root.current!.querySelector("[data-rating]");
        if (rating) {
          gsap.from(rating, {
            autoAlpha: 0,
            y: 30,
            duration: 1,
            ease: "framer",
            scrollTrigger: { trigger: rating, start: "top 90%", once: true },
          });
          const bars = rating.querySelectorAll("[data-bar]");
          if (bars.length) {
            gsap.from(bars, {
              scaleX: 0,
              transformOrigin: "left center",
              duration: 1.4,
              ease: "expo.out",
              stagger: 0.08,
              delay: 0.3,
              scrollTrigger: { trigger: rating, start: "top 85%", once: true },
            });
          }
        }
        const reviews = root.current!.querySelector("[data-reviews]");
        if (reviews) {
          gsap.from(reviews.querySelectorAll("[data-card]"), {
            autoAlpha: 0,
            y: 32,
            duration: 1,
            ease: "expo.out",
            stagger: 0.1,
            scrollTrigger: { trigger: reviews, start: "top 85%", once: true },
          });
        }
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  // marquee duration from real width; pause off-screen; active dot on mobile
  useEffect(() => {
    const el = scroller.current;
    const section = root.current;
    if (!el || !section) return;
    const track = el.firstElementChild as HTMLElement | null;
    const setDuration = () => {
      if (track) track.style.setProperty("--duration", `${Math.max(track.scrollWidth / 2 / 40, 20)}s`);
    };
    setDuration();
    const ro = new ResizeObserver(setDuration);
    if (track) ro.observe(track);
    const io = new IntersectionObserver(([e]) => section.toggleAttribute("data-paused", !e?.isIntersecting));
    io.observe(section);
    const onScroll = () => {
      const card = el.querySelector<HTMLElement>("[data-card]");
      if (!card) return;
      setActive(Math.round(el.scrollLeft / (card.offsetWidth + 16)));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("scroll", onScroll);
    };
  }, []);

  const goTo = (i: number) => {
    const el = scroller.current;
    const card = el?.querySelector<HTMLElement>("[data-card]");
    if (el && card) el.scrollTo({ left: i * (card.offsetWidth + 16), behavior: "smooth" });
  };

  return (
    <section ref={root} id={content.id} className={`${styles.section} surface-light`} data-nav-theme="light" data-layout={content.layout ?? "marquee"}>
      <div className="container">
        <SectionHeader eyebrow={content.eyebrow} title={content.title}>
          {content.disclaimer ? (
            <p className={styles.disclaimer}>
              <Icon name="spark" size={14} />
              {content.disclaimer}
            </p>
          ) : null}
        </SectionHeader>
      </div>

      {wall ? (
        <div className={styles.wallGrid}>
          {content.rating ? <Summary rating={content.rating} /> : null}
          <ul className={styles.reviews} data-reviews>
            {content.items.map((t) => (
              <Review key={t.name} item={t} />
            ))}
          </ul>
        </div>
      ) : (
        <div className={styles.wall}>
          {/* decorative words rendered as generated content (not text nodes) */}
          <div className={styles.bgText} data-bg-text aria-hidden="true">
            <span data-text={content.bgText[0]} />
            <span data-text={content.bgText[1]} />
          </div>
          <div
            ref={scroller}
            className={styles.scroller}
            tabIndex={0}
            role="region"
            aria-label={content.eyebrow ?? "Avis clients"}
          >
            <div className={styles.track}>
              {[0, 1].map((copy) => (
                <ul key={copy} className={styles.list} aria-hidden={copy === 1 ? true : undefined} data-copy={copy}>
                  {content.items.map((t) => (
                    <Card key={`${copy}-${t.name}`} item={t} />
                  ))}
                </ul>
              ))}
            </div>
          </div>
          <div className={styles.dots}>
            {content.items.map((t, i) => (
              <button
                key={t.name}
                type="button"
                aria-current={active === i ? "true" : undefined}
                aria-label={`${content.eyebrow ?? "Avis"} ${i + 1} / ${content.items.length}`}
                className={styles.dotBtn}
                onClick={() => goTo(i)}
              />
            ))}
          </div>
        </div>
      )}

      {content.rating && !wall ? (
        <div className={styles.rating} data-rating>
          <p className={styles.ratingSource}>
            <Icon name="star" size={18} className={styles.ratingStar} />
            {content.rating.source}
          </p>
          <span className={styles.ratingStars} aria-hidden="true">
            {Array.from({ length: 5 }, (_, k) => (
              <span key={k} data-half={k === 4 || undefined}>
                <Icon name="star" size={22} />
              </span>
            ))}
          </span>
          <p className={styles.ratingLabel}>
            <strong>
              {content.rating.label} {content.rating.value}
            </strong>{" "}
            / 5
          </p>
        </div>
      ) : null}
    </section>
  );
}

function Card({ item }: { item: Item }) {
  const initials = item.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);
  return (
    <li className={styles.card} data-card>
      <div className={styles.who}>
        <span className={styles.avatar} aria-hidden="true">
          {initials}
        </span>
        <div>
          <p className={styles.name}>{item.name}</p>
          <p className={styles.stars} role="img" aria-label={`${item.rating} / 5`}>
            {Array.from({ length: 5 }, (_, k) => (
              <span key={k} data-off={k >= item.rating || undefined}>
                <Icon name="star" size={15} />
              </span>
            ))}
          </p>
        </div>
      </div>
      <p className={styles.cardTitle}>{item.title}</p>
      <blockquote className={styles.quote}>“{item.quote}”</blockquote>
    </li>
  );
}

/** Calm review card: quote first, reviewer and verification at the bottom. */
function Review({ item }: { item: Item }) {
  const initials = item.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);
  return (
    <li className={styles.review} data-card>
      <span className={styles.reviewMark} aria-hidden="true">
        “
      </span>
      <p className={styles.reviewTitle}>{item.title}</p>
      <blockquote className={styles.reviewQuote}>{item.quote}</blockquote>
      <div className={styles.reviewFoot}>
        <span className={styles.reviewAvatar} aria-hidden="true">
          {initials}
        </span>
        <div>
          <p className={styles.reviewName}>{item.name}</p>
          <p className={styles.reviewStars} role="img" aria-label={`${item.rating} / 5`}>
            {Array.from({ length: 5 }, (_, k) => (
              <span key={k} data-off={k >= item.rating || undefined}>
                <Icon name="star" size={13} />
              </span>
            ))}
          </p>
        </div>
        {item.source || item.date ? (
          <p className={styles.reviewMeta}>
            {item.verified ? (
              <span className={styles.verified}>
                <Icon name="check" size={13} />
                Achat vérifié
              </span>
            ) : null}
            <span>{[item.source, item.date].filter(Boolean).join(" · ")}</span>
          </p>
        ) : null}
      </div>
    </li>
  );
}

/** Rating card: average, partial stars, count and 5★…1★ distribution. */
function Summary({ rating }: { rating: Rating }) {
  const value = rating.value.toLocaleString("fr-FR");
  const stars = (cls: string) => (
    <span className={cls}>
      {Array.from({ length: 5 }, (_, k) => (
        <Icon key={k} name="star" size={26} />
      ))}
    </span>
  );
  return (
    <div className={styles.summary} data-rating>
      <p className={styles.summaryLabel}>{rating.label}</p>
      <p className={styles.score}>
        <strong>{value}</strong>
        <span>/ 5</span>
      </p>
      <span
        className={styles.scoreStars}
        role="img"
        aria-label={`${value} étoiles sur 5`}
        style={{ "--score": `${(rating.value / 5) * 100}%` } as React.CSSProperties}
      >
        {stars(styles.starsBase!)}
        {stars(styles.starsFill!)}
      </span>
      {rating.count ? (
        <p className={styles.count}>
          {rating.count} évaluations sur {rating.source}
        </p>
      ) : null}
      {rating.distribution ? (
        <ul className={styles.bars}>
          {rating.distribution.map((pct, i) => (
            <li key={i}>
              <span>
                {5 - i} étoile{i < 4 ? "s" : ""}
              </span>
              <span className={styles.bar} aria-hidden="true">
                <span data-bar style={{ width: `${pct}%` }} />
              </span>
              <span className={styles.pct}>{pct} %</span>
            </li>
          ))}
        </ul>
      ) : null}
      {rating.note ? <p className={styles.summaryNote}>{rating.note}</p> : null}
    </div>
  );
}
