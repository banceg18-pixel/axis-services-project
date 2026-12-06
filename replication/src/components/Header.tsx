"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { navLinks, pagesMenu } from "@/data/nav";

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-1 shrink-0">
      <span className="text-accent text-2xl font-black leading-none">✕</span>
      <span className="text-[22px] font-black tracking-tight leading-none">
        HALO
      </span>
      <sup className="text-[11px] font-bold -top-2.5 relative">TM</sup>
    </Link>
  );
}

export default function Header() {
  const pathname = usePathname();
  const [pagesOpen, setPagesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-line/0">
      <div className="mx-auto max-w-[1320px] px-5 md:px-8 h-[76px] flex items-center justify-between">
        <Logo />

        <div className="hidden lg:flex items-center gap-2 text-[15px] text-ink/90">
          <span className="h-2 w-2 rounded-full bg-success inline-block" />
          <span>Based in Jakarta, Indonesia</span>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-[15px] font-medium">
          <div
            className="relative"
            onMouseEnter={() => setPagesOpen(true)}
            onMouseLeave={() => setPagesOpen(false)}
          >
            <button
              className="flex items-center gap-1 underline decoration-1 underline-offset-4"
              onClick={() => setPagesOpen((v) => !v)}
            >
              Pages
              <svg
                width="12"
                height="8"
                viewBox="0 0 12 8"
                className={`transition-transform duration-200 ${pagesOpen ? "rotate-180" : ""}`}
              >
                <path d="M1 1l5 5 5-5" stroke="currentColor" strokeWidth="1.5" fill="none" />
              </svg>
            </button>
            <AnimatePresence>
              {pagesOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.18 }}
                  className="absolute left-0 top-full pt-3"
                >
                  <div className="bg-ink text-white rounded-xl p-5 grid grid-cols-2 gap-x-10 gap-y-3 w-[280px] shadow-xl">
                    {pagesMenu.map((item) => (
                      <Link
                        key={item.label}
                        href={item.href}
                        className="font-semibold hover:text-accent transition-colors"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`hover:text-accent transition-colors ${
                pathname === link.href ? "text-accent" : ""
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <button
          className="md:hidden flex flex-col gap-1.5 p-2"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          <span
            className={`block h-0.5 w-6 bg-ink transition-transform ${
              mobileOpen ? "translate-y-2 rotate-45" : ""
            }`}
          />
          <span
            className={`block h-0.5 w-6 bg-ink transition-opacity ${
              mobileOpen ? "opacity-0" : ""
            }`}
          />
          <span
            className={`block h-0.5 w-6 bg-ink transition-transform ${
              mobileOpen ? "-translate-y-2 -rotate-45" : ""
            }`}
          />
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="md:hidden overflow-hidden bg-white border-t border-line"
          >
            <div className="px-5 py-6 flex flex-col gap-4 text-base font-medium">
              <div className="flex items-center gap-2 text-ink/80 pb-2">
                <span className="h-2 w-2 rounded-full bg-success inline-block" />
                <span>Based in Jakarta, Indonesia</span>
              </div>
              {pagesMenu.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-1"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
