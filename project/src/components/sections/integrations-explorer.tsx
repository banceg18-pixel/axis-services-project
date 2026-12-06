"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Eyebrow } from "@/components/section";
import { Reveal } from "@/components/reveal";
import { IntegrationTile } from "@/components/fintech/integration-tile";
import { integrations, integrationCategories } from "@/lib/data/integrations";
import { cn } from "@/lib/utils";

export function IntegrationsExplorer() {
  const [active, setActive] = useState("All");

  const counts = useMemo(() => {
    const map: Record<string, number> = { All: integrations.length };
    for (const i of integrations) map[i.category] = (map[i.category] ?? 0) + 1;
    return map;
  }, []);

  const filtered = active === "All" ? integrations : integrations.filter((i) => i.category === active);

  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[460px]"
        style={{
          background:
            "radial-gradient(55% 55% at 50% 30%, rgba(43,167,255,0.12) 0%, rgba(255,255,255,0) 70%), linear-gradient(#ffffff 30%, #f2fbfd 100%)",
        }}
      />
      <div className="fuse-container pt-16 pb-6 md:pt-24 text-center">
        <Reveal className="flex flex-col items-center gap-5">
          <Eyebrow>Integrations</Eyebrow>
          <h1 className="fuse-h1 mx-auto max-w-3xl text-balance">
            Your existing tools. Now supercharged.
          </h1>
          <p className="fuse-lead mx-auto max-w-xl text-pretty">
            Fuse connects to every tool in your finance stack. Two way sync means your data stays
            current across every platform automatically, in real time.
          </p>
        </Reveal>
      </div>

      <div className="fuse-container pb-20">
        <Reveal className="mb-8">
          <p className="fuse-eyebrow mb-3 text-[0.7rem]">Categories</p>
          <div className="flex flex-wrap gap-2">
            {integrationCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActive(cat)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[0.85rem] font-medium transition-colors",
                  active === cat
                    ? "border-[var(--ink)] bg-[var(--ink)] text-white"
                    : "border-border bg-white text-[var(--ink)]/75 hover:border-[var(--ink)]/40",
                )}
              >
                {cat}
                <span className={cn("text-[0.72rem]", active === cat ? "text-white/60" : "text-muted-foreground")}>
                  ({counts[cat] ?? 0})
                </span>
              </button>
            ))}
          </div>
        </Reveal>

        <motion.div layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((i) => (
              <motion.div
                key={i.name}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="flex h-full flex-col rounded-3xl border border-border bg-white p-6"
              >
                <div className="flex items-center justify-between">
                  <IntegrationTile initial={i.initial} color={i.color} size="lg" />
                  <span className="rounded-full bg-muted px-2.5 py-1 text-[0.72rem] text-muted-foreground">
                    {i.category}
                  </span>
                </div>
                <h3 className="mt-4 text-[1.05rem] font-medium text-[var(--ink)]">{i.name}</h3>
                <p className="mt-2 text-[0.9rem] leading-relaxed text-muted-foreground">{i.description}</p>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
