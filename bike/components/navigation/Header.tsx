"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Logo } from "@/components/ui/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { CartButton } from "@/components/cart/CartButton";
import { nav } from "@/data/site";
import { cn } from "@/lib/utils";

export function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Close the menu whenever the route changes.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Lock body scroll + close on Escape while the overlay is open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="bg-ink/95 backdrop-blur-sm">
        <div className="container-px flex h-[60px] items-center justify-between">
          <Logo tone="light" />

          {/* Desktop inline nav */}
          <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-7 md:flex">
            {nav.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="font-heading text-[15px] font-medium text-white/85 transition-colors duration-200 hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <CartButton tone="light" />
            <ButtonLink href="/contact" variant="light" className="ml-1 hidden md:inline-flex">
              Contact Us
            </ButtonLink>

            {/* Mobile toggle */}
            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
              className="relative z-50 flex h-10 w-10 items-center justify-center rounded-lg text-white md:hidden"
            >
              <MenuIcon open={open} />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile overlay menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            key="overlay"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.44, 0, 0.56, 1] }}
            className="fixed inset-0 top-0 z-40 flex flex-col bg-ink pt-[60px] md:hidden"
          >
            <nav className="flex flex-1 flex-col items-center justify-center gap-6">
              {nav.map((item, i) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 + i * 0.05 }}
                >
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="font-heading text-2xl font-medium text-white"
                  >
                    {item.label}
                  </Link>
                </motion.div>
              ))}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 + nav.length * 0.05 }}
              >
                <ButtonLink href="/contact" variant="light">
                  Contact Us
                </ButtonLink>
              </motion.div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

/** Hamburger that morphs to a close (+) icon — reproduces the reference toggle. */
function MenuIcon({ open }: { open: boolean }) {
  return (
    <div className="relative h-4 w-5">
      <span
        className={cn(
          "absolute left-0 top-0 h-0.5 w-5 bg-white transition-all duration-300 ease-framer",
          open && "top-1.5 rotate-45",
        )}
      />
      <span
        className={cn(
          "absolute left-0 top-1.5 h-0.5 w-5 bg-white transition-all duration-300 ease-framer",
          open && "opacity-0",
        )}
      />
      <span
        className={cn(
          "absolute left-0 top-3 h-0.5 w-5 bg-white transition-all duration-300 ease-framer",
          open && "top-1.5 -rotate-45",
        )}
      />
    </div>
  );
}
