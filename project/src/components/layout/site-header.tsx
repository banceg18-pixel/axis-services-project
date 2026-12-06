"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Menu, ArrowRight } from "lucide-react";
import { Logo } from "@/components/logo";
import { PrimaryButton } from "@/components/cta";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  mainNav,
  simpleNav,
  type MegaMenu,
} from "@/lib/data/site";
import { cn } from "@/lib/utils";
import { DashboardMini } from "@/components/fintech/dashboard-mini";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setOpen(null);
  }, [pathname]);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-colors duration-300",
        scrolled || open
          ? "bg-white/90 backdrop-blur-md border-b border-border"
          : "bg-white/0 border-b border-transparent",
      )}
      onMouseLeave={() => setOpen(null)}
    >
      <div className="fuse-container flex h-16 items-center justify-between">
        <Logo />

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {mainNav.map((menu) => (
            <div
              key={menu.label}
              className="relative"
              onMouseEnter={() => setOpen(menu.label)}
            >
              <button
                className={cn(
                  "inline-flex items-center gap-1 rounded-lg px-3 py-2 text-[0.95rem] font-medium text-[var(--ink)]/80 transition-colors hover:text-[var(--ink)]",
                  open === menu.label && "text-[var(--ink)]",
                )}
                aria-expanded={open === menu.label}
              >
                {menu.label}
              </button>
            </div>
          ))}
          {simpleNav.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onMouseEnter={() => setOpen(null)}
              className="inline-flex items-center rounded-lg px-3 py-2 text-[0.95rem] font-medium text-[var(--ink)]/80 transition-colors hover:text-[var(--ink)]"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-2">
          <Link
            href="/contact"
            className="rounded-xl px-4 py-2 text-[0.95rem] font-medium text-[var(--ink)]/80 transition-colors hover:text-[var(--ink)]"
          >
            Se connecter
          </Link>
          <PrimaryButton href="/contact" className="px-5 py-2.5">
            Créer un compte
          </PrimaryButton>
        </div>

        {/* Mobile trigger */}
        <div className="lg:hidden">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              aria-label="Open menu"
              className="inline-flex size-10 items-center justify-center rounded-lg text-[var(--ink)] hover:bg-muted"
            >
              <Menu className="size-6" />
            </SheetTrigger>
            <SheetContent side="right" className="w-[88vw] max-w-sm overflow-y-auto p-6">
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <MobileNav />
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Mega menu panel */}
      <AnimatePresence>
        {open &&
          mainNav
            .filter((m) => m.label === open)
            .map((menu) => (
              <motion.div
                key={menu.label}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-x-0 top-full hidden lg:block"
                onMouseEnter={() => setOpen(menu.label)}
              >
                <div className="fuse-container pb-4">
                  <MegaPanel menu={menu} />
                </div>
              </motion.div>
            ))}
      </AnimatePresence>
    </header>
  );
}

function MegaPanel({ menu }: { menu: MegaMenu }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-white shadow-xl">
      <div className="grid grid-cols-[1fr_1fr_1fr_1.1fr]">
        {menu.columns.map((col) => (
          <div key={col.heading} className="p-6 border-r border-border/70">
            <p className="fuse-eyebrow mb-4 text-[0.7rem]">{col.heading}</p>
            <ul className="space-y-4">
              {col.links.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="group block rounded-xl -mx-2 px-2 py-1.5 hover:bg-muted transition-colors"
                  >
                    <span className="block text-[0.95rem] font-medium text-[var(--ink)]">
                      {link.label}
                    </span>
                    {link.description ? (
                      <span className="block text-[0.82rem] text-muted-foreground">
                        {link.description}
                      </span>
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        {menu.feature ? <FeatureCard menu={menu} /> : null}
      </div>
      <div className="flex items-center justify-between gap-4 border-t border-border bg-muted/40 px-6 py-3">
        <p className="text-[0.85rem] text-muted-foreground">
          <span className="font-medium text-[var(--ink)]">Not sure where to start?</span>{" "}
          Get a live demo from our team—no commitment.
        </p>
        <Link
          href="/contact"
          className="inline-flex items-center gap-1 text-[0.85rem] font-medium text-[var(--ink)] hover:text-brand-blue"
        >
          Book a free call <ArrowRight className="size-3.5" />
        </Link>
      </div>
    </div>
  );
}

function FeatureCard({ menu }: { menu: MegaMenu }) {
  const f = menu.feature!;
  if (f.kind === "promo") {
    return (
      <div className="m-3 rounded-2xl bg-[var(--ink)] p-6 text-white flex flex-col">
        <div className="mb-4 rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
          <DashboardMini />
        </div>
        <p className="text-[1.05rem] font-medium">{f.title}</p>
        <p className="mt-1 text-[0.85rem] text-white/70">{f.body}</p>
        <Link
          href={f.cta.href}
          className="mt-auto pt-4 inline-flex items-center gap-1.5 text-[0.9rem] font-medium text-white"
        >
          {f.cta.label} <ArrowRight className="size-4" />
        </Link>
      </div>
    );
  }
  return (
    <div className="p-6 flex flex-col">
      <p className="fuse-eyebrow mb-4 text-[0.7rem]">{f.eyebrow}</p>
      <div
        className="mb-4 h-32 w-full rounded-xl bg-gradient-to-br from-[#1b2a33] to-[#0b171d]"
        aria-hidden
      />
      <p className="text-[0.9rem] leading-snug text-[var(--ink)]">{f.title}</p>
      {f.body ? (
        <p className="mt-2 text-[0.82rem] text-muted-foreground">{f.body}</p>
      ) : null}
      <Link
        href={f.cta.href}
        className="mt-auto pt-4 inline-flex items-center gap-1.5 text-[0.9rem] font-medium text-[var(--ink)] hover:text-brand-blue"
      >
        {f.cta.label} <ArrowRight className="size-4" />
      </Link>
    </div>
  );
}

function MobileNav() {
  return (
    <div className="flex flex-col gap-6">
      <Logo />
      <Accordion multiple={false} className="w-full">
        {mainNav.map((menu) => (
          <AccordionItem key={menu.label} value={menu.label}>
            <AccordionTrigger className="text-[var(--ink)] text-base font-medium">
              {menu.label}
            </AccordionTrigger>
            <AccordionContent>
              <div className="flex flex-col gap-4 pt-1">
                {menu.columns.map((col) => (
                  <div key={col.heading}>
                    <p className="fuse-eyebrow mb-2 text-[0.68rem]">{col.heading}</p>
                    <ul className="space-y-1">
                      {col.links.map((l) => (
                        <li key={l.label}>
                          <Link
                            href={l.href}
                            className="block rounded-lg px-2 py-1.5 text-[0.95rem] text-[var(--ink)]/85 hover:bg-muted"
                          >
                            {l.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <div className="flex flex-col gap-1">
        {simpleNav.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="rounded-lg px-2 py-2.5 text-base font-medium text-[var(--ink)]"
          >
            {l.label}
          </Link>
        ))}
      </div>
      <div className="flex flex-col gap-3 pt-2">
        <Link
          href="/contact"
          className="rounded-xl border border-border px-5 py-3 text-center text-[0.95rem] font-medium text-[var(--ink)]"
        >
          Se connecter
        </Link>
        <PrimaryButton href="/contact" className="w-full justify-center">
          Créer un compte
        </PrimaryButton>
      </div>
    </div>
  );
}
