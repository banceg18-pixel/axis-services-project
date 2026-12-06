"use client";
import Link from "next/link";
import { motion } from "motion/react";
import { nav, site } from "@/data/site.config";

// measured with scripts/measure-fit.mjs (Pinyon Script 100 px, lh 1.25) + 10 px for descenders
const SLOGAN = { viewBox: "0 0 1225 135", size: 100 };
import s from "./Footer.module.css";

// docs/audit/shared.md — Footer. Button Medium = vertical flip between two identical text layers.
const MLink = motion.create(Link);
const FLIP = { type: "spring", bounce: 0.2, duration: 0.4 } as const;
const front = { rest: { rotateX: 0, opacity: 1 }, hover: { rotateX: -180, opacity: 0 } };
const back = { rest: { rotateX: 180, opacity: 0 }, hover: { rotateX: 0, opacity: 1 } };

type L = { label: string; href: string; external?: boolean };
const ext = (l: L) => (l.external ? { target: "_blank", rel: "noopener noreferrer" } : {});

function NavButton({ l }: { l: L }) {
  return (
    <MLink href={l.href} prefetch={false} {...ext(l)} className={`t-lead ${s.medium}`} initial="rest" animate="rest" whileHover="hover" whileFocus="hover">
      <motion.span className={s.face} variants={front} transition={FLIP}>{l.label}</motion.span>
      <motion.span className={`${s.face} ${s.back}`} variants={back} transition={FLIP} aria-hidden="true">{l.label}</motion.span>
    </MLink>
  );
}

export default function Footer() {
  return (
    <footer className={s.footer}>
      <div className={s.container}>
        <div className={s.top}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={s.logo} src="/assets/brand/logo-blanc.svg" alt="La Boulangerie de Paris" width={651} height={418} />
          {/* brand slogan as fit-text (viewBox measured by scripts/measure-fit.mjs) */}
          <svg viewBox={SLOGAN.viewBox} className={s.email} role="img" aria-label={site.slogan}>
            <foreignObject width="100%" height="100%" style={{ overflow: "visible" }}>
              <p className={s.emailText} style={{ fontSize: SLOGAN.size }}>{site.slogan}</p>
            </foreignObject>
          </svg>
          <div className={s.navs}>
            {nav.footer.map((col, i) => (
              <div key={i} className={s.col}>
                {col.map((l) => <NavButton key={l.label} l={l} />)}
              </div>
            ))}
          </div>
        </div>
        <div className={s.bottom}>
          <div className={s.left}>
            <span className="t-small">{nav.copyright}</span>
            <span className={`t-small ${s.bar}`} aria-hidden="true">|</span>
          </div>
          <a href={nav.credit.href} target="_blank" rel="noopener noreferrer" className={`t-small ${s.u} ${s.credit}`}>{nav.credit.label}</a>
          <div className={s.right}>
            {nav.bottom.map((l) => <Link key={l.href} href={l.href} prefetch={false} className={`t-small ${s.u}`}>{l.label}</Link>)}
          </div>
        </div>
      </div>
    </footer>
  );
}
