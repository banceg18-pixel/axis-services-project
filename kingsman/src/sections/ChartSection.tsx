"use client";

import { useId, useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/animations/gsap";
import type { SiteContent } from "@/content/types";
import { Icon } from "@/components/ui/Icon";
import { SectionHeader } from "@/components/ui/SectionHeader";
import styles from "./ChartSection.module.css";

type Chart = SiteContent["chart"];

const LEGEND_ICONS = ["clock", "bolt", "package", "flame"] as const;

/**
 * Comparison card (R18 / K12). The reference draws dashed curves one after
 * the other, then slides its legend up by 150 px. Kingsman replaces the drug
 * comparison with a usage timeline: a curve without data would be misleading.
 */
export function ChartSection({ content }: { content: Chart }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        const tl = gsap.timeline({ scrollTrigger: { trigger: q("[data-graph]")[0], start: "top 75%", once: true } });
        tl.from(q("[data-card]"), { autoAlpha: 0, y: 60, duration: 1, ease: "expo.out" }, 0);
        q("[data-draw]").forEach((path, i) => {
          tl.fromTo(path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.3, ease: "power2.inOut" }, 0.3 + i * 0.45);
        });
        tl.from(q("[data-fade]"), { autoAlpha: 0, duration: 0.8, ease: "power1.out", stagger: 0.25 }, 0.6);
        tl.from(q("[data-band]"), { scaleX: 0, transformOrigin: "0% 50%", duration: 1.4, ease: "power2.inOut" }, 0.5);
        q("[data-milestone]").forEach((m) => {
          const at = Number((m as HTMLElement).dataset.at ?? 0);
          tl.from(m, { autoAlpha: 0, y: 10, scale: 0.9, duration: 0.6, ease: "back.out(2)" }, 0.4 + at * 1.3);
        });
        tl.from(q("[data-legend]"), { autoAlpha: 0, y: 150, duration: 1, ease: "expo.out", stagger: 0.12 }, 0.5);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id={content.id} className={`${styles.section} surface-light`} data-nav-theme="light">
      <div className={styles.halo} aria-hidden="true" />
      <div className="container">
        <SectionHeader title={content.title} text={content.text} />
      </div>
      <div className={styles.card} data-card>
        <div className={styles.cardText}>
          <p className="t-eyebrow">{content.card.eyebrow}</p>
          <h3 className={`${styles.cardTitle} t-title`}>{content.card.title}</h3>
          <p className="t-body">{content.card.text}</p>
        </div>
        <div className={styles.graphRow} data-graph>
          {content.kind === "comparison" ? <Comparison chart={content} /> : <Ritual chart={content} />}
        </div>
      </div>
    </section>
  );
}

function Comparison({ chart }: { chart: Extract<Chart, { kind: "comparison" }> }) {
  const uid = useId().replace(/:/g, "");
  const xs = [136, 220, 388, 616];
  return (
    <>
      <figure className={styles.graph}>
        <svg viewBox="0 0 640 340" role="img" aria-label={`${chart.card.title}: ${chart.series.map((s) => s.name).join(", ")}, ${chart.hero.name}`}>
          <defs>
            <linearGradient id={`hero-${uid}`} x1="0" x2="1">
              <stop offset="0" stopColor="#4ade80" />
              <stop offset="0.35" stopColor="#14b8b8" />
              <stop offset="1" stopColor="#2563eb" />
            </linearGradient>
            <linearGradient id={`area-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7c3aed" stopOpacity="0.32" />
              <stop offset="1" stopColor="#7c3aed" stopOpacity="0.02" />
            </linearGradient>
            {chart.series.map((s, i) => (
              <mask id={`m${i}-${uid}`} key={s.name}>
                <path d={s.path} pathLength={1} fill="none" stroke="#fff" strokeWidth={8} strokeDasharray="1 1" data-draw />
              </mask>
            ))}
          </defs>
          {xs.map((x) => (
            <line key={x} x1={x} x2={x} y1={30} y2={279} stroke="#d4d8e2" strokeDasharray="4 5" />
          ))}
          <path d="M40 279 C70 279 92 92 132 72 L616 72 L616 279 Z" fill={`url(#area-${uid})`} data-fade />
          {chart.series.map((s, i) => (
            <path key={s.name} d={s.path} fill="none" stroke={s.color} strokeWidth={2.5} strokeDasharray="6 6" mask={`url(#m${i}-${uid})`} />
          ))}
          <path d="M40 279 C70 279 92 92 132 72 L616 72" fill="none" stroke={`url(#hero-${uid})`} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" data-draw />
          <line x1={40} x2={630} y1={279} y2={279} stroke="#c3c8d4" strokeWidth={1.5} />
          <circle cx={28} cy={279} r={12} fill="#fff" stroke="#5b21f0" strokeWidth={1.5} />
          <path d="M28 272v7l4 3" stroke="#111" strokeWidth={1.5} fill="none" strokeLinecap="round" />
          {chart.ticks.map((t, i) => (
            <text key={t} x={xs[i]} y={306} textAnchor="middle" className={styles.tick}>
              {t}
            </text>
          ))}
          {chart.series.map((s) => (
            <g key={`l-${s.name}`} data-fade>
              <rect x={s.label.x - 34} y={s.label.y - 13} width={68} height={26} rx={13} fill="#fff" stroke={s.color} />
              <text x={s.label.x} y={s.label.y + 4} textAnchor="middle" className={styles.pill}>
                {s.name}
              </text>
            </g>
          ))}
          <g data-fade>
            <rect x={548} y={58} width={72} height={26} rx={13} fill="#fff" stroke="#2563eb" />
            <text x={584} y={75} textAnchor="middle" className={styles.pill}>
              {chart.hero.name}
            </text>
          </g>
        </svg>
      </figure>
      <div className={styles.legend}>
        <div className={styles.legendHero} data-legend>
          <p className={styles.legendTitle}>
            <span className={styles.dot} style={{ background: "#2563eb" }} />
            {chart.hero.name}
          </p>
          <ul>
            {chart.hero.points.map((p, i) => (
              <li key={p}>
                <Icon name={LEGEND_ICONS[i % LEGEND_ICONS.length]!} size={14} />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <ul className={styles.legendOthers} data-legend>
          {chart.others.map((o) => (
            <li key={o.name}>
              <span className={styles.dot} style={{ background: o.color }} />
              <strong>{o.name}</strong> <span>{o.note}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function Ritual({ chart }: { chart: Extract<Chart, { kind: "ritual" }> }) {
  const uid = useId().replace(/:/g, "");
  const X0 = 40;
  const W = 576;
  const x = (at: number) => X0 + at * W;
  const pct = (at: number) => `${(x(at) / 640) * 100}%`;
  return (
    <>
      <figure className={styles.graph}>
        <div className={styles.ritual}>
          <svg viewBox="0 0 640 300" role="img" aria-label={`${chart.card.title} : ${chart.milestones.map((m) => `${m.title}, ${m.text}`).join(" ; ")}`}>
            <defs>
              <linearGradient id={`band-${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#f26a1b" stopOpacity="0.26" />
                <stop offset="1" stopColor="#f26a1b" stopOpacity="0.02" />
              </linearGradient>
              <linearGradient id={`line-${uid}`} x1="0" x2="1">
                <stop offset="0" stopColor="#b8451a" />
                <stop offset="0.25" stopColor="#f26a1b" />
                <stop offset="1" stopColor="#ff8a2a" />
              </linearGradient>
            </defs>
            <g data-band>
              <rect x={x(chart.band.from)} y={92} width={x(chart.band.to) - x(chart.band.from)} height={138} fill={`url(#band-${uid})`} />
              <line x1={x(chart.band.from)} x2={x(chart.band.to)} y1={92} y2={92} stroke="#f26a1b" strokeWidth={1.5} strokeDasharray="5 6" />
            </g>
            <text x={x(chart.band.to) - 10} y={114} textAnchor="end" className={styles.bandLabel} data-fade>
              {chart.band.label}
            </text>
            {chart.ticks.map((t) => (
              <g key={t.label}>
                <line x1={x(t.at)} x2={x(t.at)} y1={34} y2={230} stroke="#d9d5cf" strokeDasharray="4 5" />
                <text x={x(t.at)} y={266} textAnchor="middle" className={styles.tick}>
                  {t.label}
                </text>
              </g>
            ))}
            <line x1={X0} x2={x(1)} y1={230} y2={230} stroke="#dcd8d2" strokeWidth={5} strokeLinecap="round" />
            <path d={`M${X0} 230 L${x(1)} 230`} stroke={`url(#line-${uid})`} strokeWidth={5} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray="1 1" data-draw />
            <path
              d={`M${X0} 230 C ${x(0.06)} 230, ${x(0.1)} 96, ${x(chart.band.from)} 92 L ${x(0.9)} 92 C ${x(0.96)} 92, ${x(0.985)} 150, ${x(1)} 230`}
              stroke="#f26a1b"
              strokeWidth={2}
              fill="none"
              pathLength={1}
              strokeDasharray="1 1"
              opacity={0.55}
              data-draw
            />
            {chart.milestones.map((m) => (
              <g key={m.title} data-milestone data-at={m.at}>
                <circle cx={x(m.at)} cy={230} r={9} fill="#fff" stroke="#f26a1b" strokeWidth={3} />
              </g>
            ))}
            <circle cx={20} cy={230} r={11} fill="#fff" stroke="#b8451a" strokeWidth={1.5} />
            <path d="M20 223v7l4 3" stroke="#141210" strokeWidth={1.5} fill="none" strokeLinecap="round" />
          </svg>
          {chart.milestones.map((m, i) => (
            <div
              key={m.title}
              className={styles.milestone}
              data-row={i % 2}
              data-edge={m.at <= 0.02 ? "start" : m.at >= 0.98 ? "end" : undefined}
              style={{ left: pct(m.at) }}
            >
              <div className={styles.milestoneBox} data-milestone data-at={m.at}>
                <strong>{m.title}</strong>
                <span>{m.text}</span>
              </div>
            </div>
          ))}
        </div>
        <figcaption className={styles.footnote}>{chart.footnote}</figcaption>
      </figure>
      <div className={styles.legend}>
        <div className={styles.legendHero} data-legend>
          <p className={styles.legendTitle}>
            <span className={styles.dot} style={{ background: "var(--k-ember)" }} />
            {chart.legend.title}
          </p>
          <ul>
            {chart.legend.points.map((p) => (
              <li key={p}>
                <Icon name="check" size={15} />
                {p}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
