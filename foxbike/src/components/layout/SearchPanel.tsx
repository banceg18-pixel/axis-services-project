"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X } from "lucide-react";
import { useStore } from "@/lib/store-context";
import { products } from "@/data/products";
import { PriceTag } from "@/components/ui/PriceTag";

export function SearchPanel() {
  const { isSearchOpen, closeSearch } = useStore();
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    if (query.trim().length < 2) return [];
    const q = query.toLowerCase();
    return products
      .filter((p) => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q))
      .slice(0, 6);
  }, [query]);

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/40"
            onClick={closeSearch}
          />
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 top-0 z-50 bg-white shadow-xl"
          >
            <div className="mx-auto max-w-3xl px-5 py-8">
              <div className="flex items-center gap-3 border-b-2 border-navy-900 pb-3">
                <Search className="h-6 w-6 text-navy-700" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search for bikes, brands…"
                  className="flex-1 text-lg outline-none placeholder:text-navy-700/40"
                />
                <button type="button" onClick={closeSearch} aria-label="Close search">
                  <X className="h-6 w-6 text-navy-900" />
                </button>
              </div>

              {results.length > 0 && (
                <ul className="mt-4 divide-y divide-neutral-100">
                  {results.map((product) => (
                    <li key={product.id}>
                      <Link
                        href={`/${product.category}/${product.slug}`}
                        onClick={closeSearch}
                        className="flex items-center gap-4 py-3"
                      >
                        <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                          <Image src={product.image} alt={product.name} fill className="object-contain" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-navy-900">{product.name}</p>
                          <p className="text-xs text-navy-700/60">{product.color}</p>
                        </div>
                        <PriceTag price={product.price} originalPrice={product.originalPrice} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}

              {query.trim().length >= 2 && results.length === 0 && (
                <p className="mt-6 text-sm text-navy-700/60">No products found for &ldquo;{query}&rdquo;.</p>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
