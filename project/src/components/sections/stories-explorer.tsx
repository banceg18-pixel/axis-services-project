"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight } from "lucide-react";
import { Eyebrow } from "@/components/section";
import { Reveal } from "@/components/reveal";
import { stories, storyIndustries } from "@/lib/data/customer-stories";
import { cn } from "@/lib/utils";

const tagGradient = (i: number) =>
  ["#0b2a3a", "#114b63", "#1d5a47", "#2a3f73", "#3a2a5a"][i % 5];

export function StoriesExplorer() {
  const [active, setActive] = useState("All stories");
  const filtered =
    active === "All stories" ? stories : stories.filter((s) => s.industry === active);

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
          <Eyebrow>Customer stories</Eyebrow>
          <h1 className="fuse-h1 mx-auto max-w-3xl text-balance">
            How finance teams are moving faster with Fuse
          </h1>
          <p className="fuse-lead mx-auto max-w-xl text-pretty">
            From early-stage startups to enterprise organizations, Fuse helps finance teams spend less
            time on manual work and more time on decisions.
          </p>
        </Reveal>
      </div>

      <div className="fuse-container pb-20">
        <div className="mb-8 flex flex-wrap justify-center gap-2">
          {["All stories", ...storyIndustries].map((cat) => (
            <button
              key={cat}
              onClick={() => setActive(cat)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-[0.85rem] font-medium transition-colors",
                active === cat
                  ? "border-[var(--ink)] bg-[var(--ink)] text-white"
                  : "border-border bg-white text-[var(--ink)]/75 hover:border-[var(--ink)]/40",
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        <motion.div layout className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((s, i) => (
              <motion.div
                key={s.slug}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              >
                <Link
                  href={`/customer-stories/${s.slug}`}
                  className="group block h-full overflow-hidden rounded-3xl border border-border"
                >
                  <div
                    className="flex h-full min-h-[18rem] flex-col justify-between p-6 text-white"
                    style={{ background: `linear-gradient(135deg, ${tagGradient(i)} 0%, #0b171d 130%)` }}
                  >
                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-full bg-white/15 px-2.5 py-1 text-[0.68rem] font-medium uppercase tracking-wide">
                        {s.industryTag}
                      </span>
                      <span className="rounded-full bg-white/15 px-2.5 py-1 text-[0.68rem] font-medium uppercase tracking-wide">
                        {s.segment}
                      </span>
                    </div>
                    <div>
                      <p className="text-[1.2rem] font-medium leading-snug">{s.title}</p>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-[0.9rem] font-medium">
                        Read stories{" "}
                        <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
