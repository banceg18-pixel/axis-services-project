"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { useCart } from "@/cart/CartProvider";
import { nav } from "@/data/site.config";
import s from "./Header.module.css";

// docs/audit/shared.md — Header
const HIDE = { duration: 0.5, ease: [0.12, 0.23, 0, 1] as const };
const LINE = { type: "spring", bounce: 0, duration: 0.5 } as const;
const POP = { duration: 0.4, ease: [0.12, 0.23, 0, 1.22] as const };
const line = { rest: { left: -1, width: 1 }, hover: { left: 0, width: "100%" } };

function Burger({ open, onClick }: { open: boolean; onClick: () => void }) {
  return (
    <button type="button" className={`${s.burger} ${open ? s.close : ""}`} onClick={onClick} aria-label={open ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={open}>
      <span /><span /><span />
    </button>
  );
}

export default function Header() {
  const reduce = useReducedMotion();
  const { count, setOpen } = useCart();
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [menu, setMenu] = useState(false);

  // hide on any downward scroll, show on any upward scroll (no threshold, like the original)
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    if (y > prev && !hidden) setHidden(true);
    else if (y < prev && hidden) setHidden(false);
  });

  // original adds `lenis-stopped` on <html> while the overlay is open
  useEffect(() => {
    document.documentElement.classList.toggle("lenis-stopped", menu);
    return () => document.documentElement.classList.remove("lenis-stopped");
  }, [menu]);

  const pop = (delay: number) => (reduce ? {} : { initial: { scale: 0, rotate: -1 }, animate: { scale: 1, rotate: 0 }, transition: { ...POP, delay } });

  return (
    <>
      <motion.header className={s.header} initial={false} animate={hidden ? { opacity: 0, y: -64 } : { opacity: 1, y: 0 }} transition={reduce ? { duration: 0 } : HIDE}>
        <nav className={s.nav} aria-label="Navigation principale">
          <div className={s.container}>
            <Link href="/" className={s.logo} aria-label="La Boulangerie de Paris — accueil">
              {/* monogram « p. » — charte p.4: 48 px minimum in digital */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/brand/monogramme-marine.webp" alt="La Boulangerie de Paris" width={166} height={240} />
            </Link>
            <div className={s.links}>
              {nav.header.map((l) => (
                <motion.span key={l.href} className={s.item} initial="rest" animate="rest" whileHover="hover">
                  <Link href={l.href} className={`t-label ${s.link}`}>
                    {l.label}
                    <motion.span className={s.line} variants={line} transition={LINE} aria-hidden="true" />
                  </Link>
                  <span className="t-label" aria-hidden="true">,</span>
                </motion.span>
              ))}
              <motion.button type="button" className={`t-label ${s.link} ${s.cart}`} onClick={() => setOpen(true)} initial="rest" animate="rest" whileHover="hover" aria-label={`${nav.cart} (${count} article${count > 1 ? "s" : ""})`}>
                {nav.cart} (<span className={s.count}>{count}</span>)
                <motion.span className={s.line} variants={line} transition={LINE} aria-hidden="true" />
              </motion.button>
              <Burger open={false} onClick={() => setMenu(true)} />
            </div>
          </div>
        </nav>
      </motion.header>

      {menu && (
        <div className={s.overlay} onClick={() => setMenu(false)} role="dialog" aria-modal="true" aria-label="Menu">
          <motion.div className={s.overlayBg} {...(reduce ? {} : { initial: { opacity: 0.001, scale: 0 }, animate: { opacity: 1, scale: 1 }, transition: HIDE })} />
          <nav className={s.overlayLinks}>
            {nav.menu.map((l, i) => (
              <motion.span key={l.href} {...pop(0.4 + i * 0.1)}>
                <Link href={l.href} className={`t-h2 ${s.menuLink}`} onClick={() => setMenu(false)}>{l.label}</Link>
              </motion.span>
            ))}
          </nav>
          <motion.span className={s.overlayClose} {...pop(1)}>
            <Burger open onClick={() => setMenu(false)} />
          </motion.span>
        </div>
      )}
    </>
  );
}
