"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Check } from "lucide-react";
import { DashboardPreview } from "@/components/fintech/dashboard-preview";
import { siteConfig } from "@/lib/data/site";

const EASE = [0.16, 1, 0.3, 1] as const;

export function HomeHero() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!valid) {
      setError("Veuillez saisir une adresse e-mail valide.");
      return;
    }
    setError(null);
    setSent(true);
  };

  return (
    <section className="relative overflow-hidden">
      {/* Blue/green hero glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[680px]"
        style={{
          background:
            "radial-gradient(60% 55% at 50% 38%, rgba(43,167,255,0.16) 0%, rgba(106,243,255,0.08) 35%, rgba(255,255,255,0) 70%), linear-gradient(#ffffff 19%, #f2fbfd 100%)",
        }}
      />
      <div className="fuse-container pt-16 pb-10 md:pt-24 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE }}
          className="fuse-h1 mx-auto max-w-4xl text-balance"
        >
          Acceptez les paiements en crypto sur votre boutique
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.12, ease: EASE }}
          className="fuse-lead mx-auto mt-5 max-w-xl text-pretty"
        >
          Pacrau permet à vos clients de payer en USDT en quelques clics. Les fonds
          arrivent directement dans votre portefeuille : vous gardez le contrôle,
          nous gérons toute l&apos;infrastructure.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.24, ease: EASE }}
          className="mx-auto mt-8 max-w-md"
        >
          {sent ? (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-brand-green/30 bg-brand-green/5 px-5 py-4 text-[0.95rem] font-medium text-brand-green">
              <Check className="size-5" /> Merci ! Nous vous recontactons à {email}.
            </div>
          ) : (
            <form
              onSubmit={onSubmit}
              noValidate
              className="flex flex-col items-stretch gap-2 rounded-2xl border border-border bg-white p-1.5 shadow-sm sm:flex-row sm:items-center"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Votre adresse e-mail"
                aria-label="Adresse e-mail"
                className="min-w-0 flex-1 rounded-xl bg-transparent px-4 py-2.5 text-[0.95rem] text-[var(--ink)] outline-none placeholder:text-muted-foreground"
              />
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-[var(--ink)] px-5 py-2.5 text-[0.95rem] font-medium text-white"
              >
                Créer mon compte
              </button>
            </form>
          )}
          {error ? <p className="mt-2 text-[0.82rem] text-brand-red">{error}</p> : null}
          <p className="mt-4 text-[0.85rem] text-muted-foreground">
            Sans engagement · Vos fonds restent dans votre portefeuille
          </p>
        </motion.div>
      </div>

      <div className="fuse-container pb-6">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.36, ease: EASE }}
        >
          <DashboardPreview className="mx-auto max-w-5xl" />
        </motion.div>
      </div>

      <div className="fuse-container pb-10 pt-6">
        <p className="mx-auto max-w-2xl text-center text-[0.9rem] text-muted-foreground">
          {siteConfig.trustLine}
        </p>
      </div>
    </section>
  );
}
