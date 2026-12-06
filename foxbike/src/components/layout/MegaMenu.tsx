"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import type { NavCategory } from "@/lib/types";

export function MegaMenu({
  category,
  onClose,
}: {
  category: NavCategory;
  onClose: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      className="absolute inset-x-0 top-full z-30 border-t border-neutral-200 bg-white shadow-xl"
    >
      <div className="relative mx-auto grid max-w-[1600px] grid-cols-1 gap-10 px-8 py-10 md:grid-cols-2">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="absolute right-6 top-6 text-navy-900"
        >
          <X className="h-5 w-5" />
        </button>

        <div>
          <h2 className="mb-6 text-3xl font-black text-navy-900">{category.label}</h2>
          <ul className="space-y-3">
            {category.subcategories.map((sub) => (
              <li key={sub.slug}>
                <Link
                  href={`/${category.slug}?type=${sub.slug}`}
                  onClick={onClose}
                  className="text-lg text-navy-800 transition-colors hover:text-teal-700"
                >
                  {sub.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-xl font-bold text-navy-900">{category.label}</h3>
          <p className="mt-2 max-w-md text-sm text-navy-700/70">{category.tagline}</p>
        </div>
      </div>

      <div className="pb-6 pl-8">
        <Link
          href="/bikefinder"
          onClick={onClose}
          className="inline-flex flex-col items-center rounded-full bg-brand-red px-6 py-2 text-center text-white shadow-lg transition-transform hover:-translate-y-0.5"
        >
          <span className="text-[11px] leading-tight">find your dream bike with our</span>
          <span className="text-base font-extrabold leading-tight">Bikefinder</span>
        </Link>
      </div>
    </motion.div>
  );
}
