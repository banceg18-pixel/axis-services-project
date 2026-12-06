"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BlogCard } from "@/components/cards/BlogCard";
import type { BlogPost } from "@/lib/types";

const CATS = ["Tous", "Conseils", "Actualités"] as const;
type Cat = (typeof CATS)[number];

export function BlogList({ posts }: { posts: BlogPost[] }) {
  const [cat, setCat] = useState<Cat>("Tous");
  const reduce = useReducedMotion();

  const shown = useMemo(
    () => posts.filter((p) => cat === "Tous" || p.category === cat),
    [posts, cat]
  );

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer par catégorie">
        {CATS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            aria-pressed={cat === c}
            className={`rounded-full px-5 py-2 text-sm font-medium transition-colors ${
              cat === c ? "bg-brand text-white" : "bg-mint-2 text-ink/70 hover:bg-brand-50"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="py-16 text-center text-ink/55">Aucun article dans cette catégorie.</p>
      ) : (
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {shown.map((p) => (
              <motion.div
                key={p.slug}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.25 }}
              >
                <BlogCard post={p} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
