"use client";

import { m } from "framer-motion";
import { useEffect, useState } from "react";
import { ease } from "@/lib/motion";
import { Button } from "@/components/ui/Button";

/** Final scale of the illustration: desktop 1.3, tablet 1, phone 0.8. */
function useIllustrationScale() {
  const [scale, setScale] = useState<number | null>(null);
  useEffect(() => {
    const lg = window.matchMedia("(min-width: 1200px)");
    const md = window.matchMedia("(min-width: 810px)");
    const update = () => setScale(lg.matches ? 1.3 : md.matches ? 1 : 0.8);
    const id = requestAnimationFrame(update);
    lg.addEventListener("change", update);
    md.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(id);
      lg.removeEventListener("change", update);
      md.removeEventListener("change", update);
    };
  }, []);
  return scale;
}

/** Isometric grid with the tilted "404" plate. */
function Illustration() {
  return (
    <div
      className="relative h-[493px] w-[1004px] overflow-clip"
      style={{ mask: "radial-gradient(35% 41% at 50% 52.5%, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 100%) add" }}
    >
      <div
        className="absolute top-0 right-px left-0 aspect-[232/114] w-[calc(100%-1px)] bg-periwinkle-50 opacity-30"
        style={{ mask: 'url("/images/masks/isometric-grid.svg")', WebkitMask: 'url("/images/masks/isometric-grid.svg")' }}
      />
      <div className="absolute top-[calc(50.507%-53.5px)] left-[calc(49.9%-140px)] z-[1] flex h-[107px] w-[280px] items-center justify-center bg-surface [transform:rotate(-25.5deg)_skewX(38.5deg)] after:pointer-events-none after:absolute after:inset-0 after:border after:border-dashed after:border-grey-50 after:content-['']">
        <p
          className="text-center font-mono text-[58px] leading-[1em] font-medium tracking-[-0.03em] whitespace-pre text-navy-50 [font-feature-settings:'ss09'_on]"
          style={{ textShadow: "-3px 2px 0px rgba(13, 13, 89, 0.2)" }}
        >
          404
        </p>
      </div>
    </div>
  );
}

/** 404 page body. */
export function NotFoundContent() {
  const scale = useIllustrationScale();
  return (
    <section
      id="404"
      aria-label="Page introuvable"
      className="relative flex h-[95vh] w-full flex-col items-center justify-center overflow-hidden px-3 md:px-5 lg:px-8"
    >
      <div className="frame-x flex h-px w-full flex-1 flex-col items-center justify-center bg-canvas pt-6">
        <m.div
          aria-hidden
          className="absolute top-0 left-[calc(50%-502px)] z-0 h-[493px] w-[1004px] md:top-[calc(28.85%-246.5px)] lg:top-[calc(27.763%-246.5px)]"
          initial={{ opacity: 0.001, scale: 1 }}
          animate={scale ? { opacity: 1, scale } : undefined}
          transition={{ delay: 0.25, duration: 2, ease: ease.outExpo }}
        >
          <Illustration />
        </m.div>

        <div className="relative flex w-full max-w-[700px] flex-col items-center justify-center gap-5 px-4 md:px-8 lg:max-w-[1200px]">
          <m.h1
            className="type-display w-full text-center break-words whitespace-pre-wrap text-ink"
            initial={{ opacity: 0.001, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.7, ease: ease.outExpo }}
          >
            Cette page n’existe pas
          </m.h1>
          <m.p
            className="type-lead w-full text-center break-words whitespace-pre-wrap text-muted"
            initial={{ opacity: 0.001, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 1.7, ease: ease.outExpo }}
          >
            L’adresse est peut-être incorrecte ou la page a été déplacée. Vos serveurs, eux, sont toujours là.
          </m.p>
          <m.div
            initial={{ opacity: 0.001, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 1.7, ease: ease.outExpo }}
          >
            <Button href="/" variant="primary" size="desktop" className="max-md:px-5 max-md:py-3.5">
              Retour à l’accueil
            </Button>
          </m.div>
        </div>
      </div>
    </section>
  );
}
