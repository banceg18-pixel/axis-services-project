"use client";

import { AnimatePresence, m } from "framer-motion";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { headerCtas, navLinks } from "@/data/site";
import { ease } from "@/lib/motion";
import { Button } from "@/components/ui/Button";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { NavItem } from "./NavItem";

const navTransition = { type: "tween", duration: 0.4, ease: ease.outExpo } as const;

/** True once the top of the hero section has reached the top of the viewport. */
function useScrolledPast(id: string) {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const el = document.getElementById(id);
    if (!el) return;
    const update = () => setPast(el.getBoundingClientRect().top <= 1);
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [id]);
  return past;
}

/**
 * Fixed site header. Past the hero the bar turns full-width grey with an
 * underline growing from the left. Below 1200px a hamburger opens a
 * full-width menu panel.
 */
export function Header({ signedIn }: { signedIn: boolean }) {
  const t = useTranslations("site");
  const scrolled = useScrolledPast("hero");
  const [open, setOpen] = useState(false);
  // After closing the menu the bar keeps its "full width" look until the
  // scroll trigger fires again (mirrors the reference behaviour).
  const [stickyFull, setStickyFull] = useState(false);
  const [lastScrolled, setLastScrolled] = useState(scrolled);
  if (lastScrolled !== scrolled) {
    setLastScrolled(scrolled);
    setStickyFull(false);
  }

  const full = scrolled || open || stickyFull;
  const close = () => {
    setOpen(false);
    setStickyFull(true);
  };

  return (
    <>
      <header className="fixed top-0 right-0 left-0 z-10 flex flex-col items-center">
        <m.nav
          aria-label="Principale"
          className="relative z-10 flex w-full items-start justify-center overflow-hidden px-3 md:px-5 lg:px-8"
          initial={false}
          animate={{ backgroundColor: full ? "#f7f7f7" : "rgba(0, 0, 0, 0)" }}
          transition={navTransition}
        >
          <m.div
            className="relative flex flex-1 flex-col items-center"
            initial={false}
            animate={{ backgroundColor: full ? "#f7f7f7" : "#fafafa", height: open ? "auto" : 70 }}
            transition={navTransition}
          >
            {/* Side hairlines of the page frame */}
            <m.span
              aria-hidden
              className="pointer-events-none absolute inset-0 border-x-[0.5px] border-solid"
              initial={false}
              animate={{ borderColor: full ? "rgba(225, 225, 225, 0)" : "rgba(225, 225, 225, 1)" }}
              transition={navTransition}
            />
            <div className="flex h-[70px] w-full max-w-[1200px] shrink-0 items-center justify-between gap-2.5 px-3 md:px-4 lg:justify-center">
              <Logo />
              <div className="hidden flex-1 items-center justify-center gap-10 lg:flex">
                {navLinks.map((l) => (
                  <NavItem key={l.href} href={l.href} label={t(`nav.${l.key}`)} />
                ))}
              </div>
              <div className="relative z-[1] hidden h-10 items-center gap-2 lg:flex">
                <Button href={signedIn ? headerCtas.space : headerCtas.login} variant="ghost" size="small" className="h-10 py-0">
                  {signedIn ? t("mySpace") : t("login")}
                </Button>
                <Button href={headerCtas.order} variant="primary" size="small" className="h-10 py-0">
                  {t("order")}
                </Button>
              </div>
              <button
                type="button"
                aria-label={open ? t("closeMenu") : t("openMenu")}
                aria-expanded={open}
                onClick={() => (open ? close() : setOpen(true))}
                className="relative flex h-10 w-14 cursor-pointer flex-col items-center justify-center gap-[5px] px-4 lg:hidden"
              >
                <m.span
                  className="block h-0.5 w-6 bg-night-2"
                  initial={false}
                  animate={open ? { y: 3.5, rotate: -45 } : { y: 0, rotate: 0 }}
                  transition={navTransition}
                />
                <m.span
                  className="block h-0.5 w-6 bg-night-2"
                  initial={false}
                  animate={open ? { y: -3.5, rotate: 45 } : { y: 0, rotate: 0 }}
                  transition={navTransition}
                />
              </button>
            </div>
            <AnimatePresence initial={false}>{open && <MobileMenu onNavigate={close} signedIn={signedIn} />}</AnimatePresence>
          </m.div>
          {/* Underline growing from the left once scrolled */}
          <m.span
            aria-hidden
            className="absolute bottom-0 left-0 z-[1] h-px bg-line"
            initial={false}
            animate={{ width: full ? "100%" : "0%" }}
            transition={navTransition}
          />
        </m.nav>
      </header>
      {/* Reserves the header height in the page flow */}
      <div aria-hidden className="relative z-[1] h-[60px] w-full shrink-0" />
    </>
  );
}
