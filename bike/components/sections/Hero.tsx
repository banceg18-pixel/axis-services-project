"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ButtonLink } from "@/components/ui/Button";
import { LazyVideo } from "@/components/ui/LazyVideo";
import { hero } from "@/data/site";

const ease = [0.44, 0, 0.56, 1] as const;

export function Hero() {
  return (
    <section className="relative flex min-h-[760px] flex-col overflow-hidden bg-ink text-white">
      {/* Background video (lazy — poster paints instantly) */}
      <LazyVideo
        src={hero.video}
        poster={hero.poster}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-ink/80 via-ink/55 to-ink/90" />

      <div className="container-px relative flex flex-1 flex-col pt-[120px]">
        <div className="grid flex-1 items-start gap-10 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Copy */}
          <div className="max-w-xl">
            <motion.h1
              className="text-balance text-[clamp(2.4rem,5vw,3.6rem)] font-medium leading-[1.05]"
              initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.8, ease }}
            >
              {hero.title}
            </motion.h1>
            <motion.p
              className="mt-5 max-w-md text-[17px] leading-relaxed text-white/75"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2, ease }}
            >
              {hero.subtitle}
            </motion.p>
            <motion.div
              className="mt-7 flex flex-wrap items-center gap-3"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.35, ease }}
            >
              <ButtonLink href={hero.primaryCta.href} variant="accent">
                {hero.primaryCta.label}
              </ButtonLink>
              <ButtonLink href={hero.secondaryCta.href} variant="light">
                {hero.secondaryCta.label}
              </ButtonLink>
            </motion.div>
          </div>

          {/* Product card */}
          <motion.div
            className="justify-self-start lg:justify-self-end"
            initial={{ opacity: 0, x: 30, y: 10 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease }}
          >
            <div className="w-[300px] overflow-hidden rounded-card border border-white/15 bg-white/5 backdrop-blur-md sm:w-[340px]">
              <div className="relative h-44 w-full sm:h-52">
                <Image
                  src={hero.card.image}
                  alt={hero.card.title}
                  fill
                  sizes="340px"
                  className="object-cover"
                  priority
                />
              </div>
              <div className="p-5">
                <h3 className="text-lg font-medium text-white">{hero.card.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-white/65">
                  {hero.card.text}
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Oversized wordmark */}
        <motion.div
          className="pointer-events-none -mb-2 mt-6 select-none"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.5, ease }}
        >
          <span className="display-wordmark block text-center text-[clamp(3.5rem,15vw,11rem)]">
            {hero.bigText}
          </span>
        </motion.div>
      </div>
    </section>
  );
}
