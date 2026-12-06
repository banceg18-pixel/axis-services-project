"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, X } from "lucide-react";
import clsx from "clsx";
import { navigation } from "@/data/navigation";
import { useStore } from "@/lib/store-context";

export function MobileMenu() {
  const { isMenuOpen, setMenuOpen } = useStore();
  const [openCategory, setOpenCategory] = useState<string | null>(null);

  return (
    <AnimatePresence>
      {isMenuOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/40 lg:hidden"
            onClick={() => setMenuOpen(false)}
          />
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "tween", duration: 0.25, ease: "easeOut" }}
            className="fixed inset-y-0 left-0 z-50 flex w-[85vw] max-w-sm flex-col overflow-y-auto bg-white lg:hidden"
          >
            <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
              <Image src="/images/icons/logo.svg" alt="Foxbike" width={32} height={34} />
              <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu">
                <X className="h-6 w-6 text-navy-900" />
              </button>
            </div>

            <nav className="flex-1 px-2 py-2">
              {navigation.map((item) => (
                <div key={item.slug} className="border-b border-neutral-100">
                  <div className="flex items-center justify-between">
                    <Link
                      href={`/${item.slug}`}
                      onClick={() => setMenuOpen(false)}
                      className={clsx(
                        "flex-1 px-3 py-3.5 text-base font-semibold",
                        item.highlight ? "text-brand-red" : "text-navy-900"
                      )}
                    >
                      {item.label}
                    </Link>
                    {item.subcategories.length > 0 && (
                      <button
                        type="button"
                        aria-label={`Expand ${item.label}`}
                        onClick={() =>
                          setOpenCategory((prev) => (prev === item.slug ? null : item.slug))
                        }
                        className="p-3.5"
                      >
                        <ChevronDown
                          className={clsx(
                            "h-4 w-4 text-navy-700 transition-transform",
                            openCategory === item.slug && "rotate-180"
                          )}
                        />
                      </button>
                    )}
                  </div>
                  <AnimatePresence>
                    {openCategory === item.slug && (
                      <motion.ul
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden bg-neutral-50"
                      >
                        {item.subcategories.map((sub) => (
                          <li key={sub.slug}>
                            <Link
                              href={`/${item.slug}?type=${sub.slug}`}
                              onClick={() => setMenuOpen(false)}
                              className="block px-6 py-2.5 text-sm text-navy-700"
                            >
                              {sub.label}
                            </Link>
                          </li>
                        ))}
                      </motion.ul>
                    )}
                  </AnimatePresence>
                </div>
              ))}
              <Link
                href="/brands"
                onClick={() => setMenuOpen(false)}
                className="block px-3 py-3.5 text-base font-semibold text-navy-900"
              >
                Brands
              </Link>
            </nav>

            <div className="space-y-1 border-t border-neutral-200 px-5 py-4 text-sm text-navy-700/70">
              <Link href="/contact" onClick={() => setMenuOpen(false)} className="block py-1.5">Contact us</Link>
              <Link href="/stores" onClick={() => setMenuOpen(false)} className="block py-1.5">Local Stores</Link>
              <Link href="/faq" onClick={() => setMenuOpen(false)} className="block py-1.5">FAQ</Link>
              <Link href="/shipping" onClick={() => setMenuOpen(false)} className="block py-1.5">Shipping information</Link>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
