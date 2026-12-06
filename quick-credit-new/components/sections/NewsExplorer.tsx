"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { NewsPost } from "@/lib/types";
import { NewsCard } from "@/components/cards/NewsCard";

const CATEGORIES = ["Tous les articles", "Actualités", "Conseils"] as const;
type Cat = (typeof CATEGORIES)[number];
// Posts revealed per page. Kept below the dataset size so "Load More" stays a real,
// working control (the reference pulls additional entries from a larger CMS collection).
const STEP = 4;

export function NewsExplorer({ posts }: { posts: NewsPost[] }) {
  const [cat, setCat] = useState<Cat>("Tous les articles");
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(STEP);
  const reduce = useReducedMotion();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      const catOk = cat === "Tous les articles" || p.category === cat;
      const qOk = !q || p.title.toLowerCase().includes(q) || p.excerpt.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [posts, cat, query]);

  const shown = filtered.slice(0, visible);

  return (
    <div>
      <div className="flex flex-col gap-6 border-b border-ice-2 pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="h-display text-[24px] md:text-[28px]">Parcourez nos derniers articles</h2>
          <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filtrer par catégorie">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setCat(c);
                  setVisible(STEP);
                }}
                aria-pressed={cat === c}
                className={`px-4 py-2 text-sm font-medium transition-colors ${
                  cat === c
                    ? "bg-navy text-white"
                    : "bg-ice-2 text-navy/70 hover:bg-navy/10"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="w-full md:w-72">
          <label htmlFor="news-search" className="text-sm font-medium text-navy/60">
            Rechercher par mot-clé
          </label>
          <input
            id="news-search"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisible(STEP);
            }}
            placeholder="Rechercher un article…"
            className="mt-2 w-full border border-ice-2 bg-white px-4 py-2.5 text-[15px] text-navy outline-none transition-colors placeholder:text-navy/40 focus:border-blue-brand"
          />
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="py-16 text-center text-navy/60">Aucun article ne correspond à votre recherche.</p>
      ) : (
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {shown.map((p) => (
              <motion.div
                key={p.slug}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: 0.3 }}
              >
                <NewsCard post={p} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {visible < filtered.length && (
        <div className="mt-12 flex justify-center">
          <button
            type="button"
            onClick={() => setVisible((v) => v + STEP)}
            className="group inline-flex items-center gap-2 bg-blue-brand px-6 py-3 text-[15px] font-medium text-white transition-colors hover:bg-navy"
          >
            Voir plus d'articles
          </button>
        </div>
      )}
    </div>
  );
}
