"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowIcon, StarIcon } from "@/components/Icons";

const villes = ["Paris", "Lyon", "Marseille", "Bordeaux", "Nantes"];
const ease = [0.22, 1, 0.36, 1] as const;

export default function HeroFr() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % villes.length), 2200);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="container-site pt-6 lg:pt-8">
      <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease }}
          className="relative flex flex-col justify-between overflow-hidden rounded-[32px] bg-ink p-8 text-cream lg:p-12"
        >
          <span className="inline-flex w-fit items-center gap-2 rounded-pill bg-cream/10 px-3 py-1.5 text-[13px] font-semibold">
            <StarIcon className="h-3 w-3 text-sunny" /> 4,9/5 — plus de 3 000 interventions
          </span>

          <h1 className="mt-10 text-[clamp(40px,7vw,92px)] leading-[0.9]">
            Un logement<br />impeccable à{" "}
            <span className="relative inline-grid overflow-hidden align-bottom text-periwinkle">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={i}
                  initial={{ y: "100%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  exit={{ y: "-100%", opacity: 0 }}
                  transition={{ duration: 0.5, ease }}
                  className="col-start-1 row-start-1"
                >
                  {villes[i]}
                </motion.span>
              </AnimatePresence>
            </span>
          </h1>

          <p className="mt-6 max-w-md text-cream/70">
            Des équipes de nettoyage vérifiées et assurées interviennent chez vous. Devis en ligne,
            paiement sécurisé, suivi de bout en bout.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/espace-client/nouvelle-demande" className="btn btn-primary">
              Créer ma demande <ArrowIcon className="h-5 w-5" />
            </Link>
            <Link href="/#comment-ca-marche" className="btn btn-light">
              Comment ça marche
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease, delay: 0.1 }}
          className="relative min-h-[340px] overflow-hidden rounded-[32px] bg-ink lg:min-h-full"
        >
          <video
            className="absolute inset-0 h-full w-full object-cover"
            autoPlay
            muted
            loop
            playsInline
            poster="/assets/video/hero-poster.jpg"
          >
            <source src="/assets/video/hero.webm" type="video/webm" />
            <source src="/assets/video/hero.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-t from-ink/60 to-transparent" />
        </motion.div>
      </div>

      <p className="eyebrow mt-7">
        <StarIcon className="h-3.5 w-3.5 text-sunny" /> Service de nettoyage à domicile — France
      </p>
    </section>
  );
}
