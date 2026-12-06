"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Eyebrow } from "@/components/section";
import { Reveal } from "@/components/reveal";
import { changelog, changelogTypes, type ChangeType } from "@/lib/data/changelog";
import { cn } from "@/lib/utils";

const typeStyles: Record<ChangeType, string> = {
  "New feature": "bg-brand-blue/10 text-brand-blue",
  Improvement: "bg-brand-green/10 text-brand-green",
  "Bug Fix": "bg-brand-purple/15 text-[#5a4fe0]",
};

export function ChangelogFeed() {
  const [active, setActive] = useState<(typeof changelogTypes)[number]>("All");
  const entries = active === "All" ? changelog : changelog.filter((e) => e.type === active);

  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px]"
        style={{
          background:
            "radial-gradient(55% 55% at 50% 30%, rgba(43,167,255,0.12) 0%, rgba(255,255,255,0) 70%), linear-gradient(#ffffff 30%, #f2fbfd 100%)",
        }}
      />
      <div className="fuse-container pt-16 pb-6 md:pt-24 text-center">
        <Reveal className="flex flex-col items-center gap-5">
          <Eyebrow>Product updates</Eyebrow>
          <h1 className="fuse-h1 mx-auto max-w-2xl text-balance">What&apos;s new at Fuse</h1>
          <p className="fuse-lead mx-auto max-w-xl text-pretty">
            See the latest features, improvements, and fixes shipped across the Fuse platform.
          </p>
        </Reveal>
      </div>

      <div className="fuse-container max-w-3xl pb-20">
        <div className="mb-10 flex flex-wrap justify-center gap-2">
          {changelogTypes.map((t) => (
            <button
              key={t}
              onClick={() => setActive(t)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-[0.85rem] font-medium transition-colors",
                active === t
                  ? "border-[var(--ink)] bg-[var(--ink)] text-white"
                  : "border-border bg-white text-[var(--ink)]/75 hover:border-[var(--ink)]/40",
              )}
            >
              {t}
            </button>
          ))}
        </div>

        <motion.div layout className="flex flex-col gap-6">
          <AnimatePresence mode="popLayout">
            {entries.map((e) => (
              <motion.article
                key={e.title + e.version}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-3xl border border-border bg-white p-6 md:p-8"
              >
                <span
                  className={cn(
                    "inline-flex rounded-full px-2.5 py-1 text-[0.72rem] font-medium uppercase tracking-wide",
                    typeStyles[e.type],
                  )}
                >
                  {e.type}
                </span>
                <h2 className="mt-4 text-[1.3rem] font-medium text-[var(--ink)]">{e.title}</h2>
                <p className="mt-1 text-[0.82rem] text-muted-foreground">
                  {e.version} — {e.date}
                </p>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-muted-foreground">{e.body}</p>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
