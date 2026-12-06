"use client";

import { m, useMotionValue, useReducedMotion } from "framer-motion";
import { useEffect, useRef, type CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { processSteps, type ProcessStepLayout } from "@/data/process";
import { reveal, spring } from "@/lib/motion";
import { Reveal } from "@/components/ui/Reveal";
import { Section, SectionHeading } from "@/components/ui/Section";
import { LoopVideo } from "@/components/ui/LoopVideo";

/**
 * Scale 1 → 0.97 as the (sticky) card travels from the middle of the viewport
 * over a distance equal to its own height — measured on the real, stuck
 * position of the wrapper like the reference "scroll target" effect.
 */
function useStackScale(ref: React.RefObject<HTMLElement | null>) {
  const scale = useMotionValue(1);
  const reduced = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    const mq = window.matchMedia("(min-width: 810px)");
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!mq.matches) return scale.set(1);
      const r = el.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (window.innerHeight * 0.5 - r.top) / r.height));
      scale.set(1 - 0.03 * progress);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [ref, scale, reduced]);
  return scale;
}

const stickyTop = ["md:top-[85px]", "md:top-[95px]", "md:top-[105px]", "md:top-[115px]"];

function ProcessCard({ step, index, title, description }: { step: ProcessStepLayout; index: number; title: string; description: string }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const scale = useStackScale(wrapperRef);
  const padding = {
    "--pad-base": step.imagePadding.base,
    "--pad-md": step.imagePadding.md,
    "--pad-lg": step.imagePadding.lg,
  } as CSSProperties;

  return (
    <div
      ref={wrapperRef}
      id={index === 0 ? "feature-card-1" : `feature-card-1-${index}`}
      className={`relative z-[1] flex w-full items-center justify-center overflow-visible md:sticky md:overflow-hidden ${stickyTop[index]}`}
    >
      <Reveal
        from={reveal.fadeUp80}
        transition={spring.card}
        className="relative z-[1] w-px flex-1 md:transform-none! md:opacity-100!"
      >
        <m.article
          style={{ scale }}
          className="relative flex h-auto w-full flex-col items-center justify-center gap-2.5 overflow-hidden bg-surface after:pointer-events-none after:absolute after:inset-0 after:border-x-[0.5px] after:border-y after:border-solid after:border-line after:content-[''] md:h-[500px] lg:h-[600px]"
        >
          <div className="flex h-[479px] w-full flex-none flex-col items-center justify-center md:h-px md:flex-1 md:flex-row">
            {/* Step number */}
            <div className="absolute top-0 left-0 z-[1] order-2 flex items-center justify-center gap-2.5 overflow-clip pt-4 pl-6">
              <span aria-hidden className="block h-2.5 w-[7px] bg-badge" />
              <span className="type-label whitespace-pre text-ink">{step.number}</span>
            </div>

            {/* Copy */}
            <div className="relative order-1 flex h-px w-full flex-1 flex-col items-center justify-center gap-[50px] pt-10 pr-8 pb-10 pl-10 md:order-none md:h-full md:w-px md:after:pointer-events-none md:after:absolute md:after:inset-0 md:after:border-r-[0.5px] md:after:border-solid md:after:border-line md:after:content-['']">
              <div className="flex w-full flex-col items-center justify-center gap-5 md:w-[350px] md:items-start md:gap-3">
                <div className="flex w-full flex-col items-center justify-center gap-[18px] md:items-start">
                  <h3 className="type-title w-full text-center text-balance text-ink md:text-left">{title}</h3>
                  <p className="type-body-15 w-full max-w-[300px] text-center text-balance text-ink md:text-left">
                    {description}
                  </p>
                </div>
              </div>
            </div>

            {/* Illustration */}
            <div
              style={padding}
              className="relative order-0 flex h-[60%] w-full flex-none items-center justify-center gap-2.5 bg-surface-2 [padding:var(--pad-base)] md:order-none md:h-full md:w-1/2 md:[padding:var(--pad-md)] lg:[padding:var(--pad-lg)]"
            >
              <div className="relative z-[2] w-full">
                <LoopVideo name={`process-${index + 1}`} label={title} sizes="(min-width: 810px) 600px, 100vw" />
                <span aria-hidden className="pointer-events-none absolute inset-0 border-[0.5px] border-line" />
              </div>
              <div
                aria-hidden
                className="absolute inset-0 z-[1] opacity-10"
                style={{ backgroundImage: "url(/images/pattern-cross.png)", backgroundSize: "19px auto" }}
              />
            </div>
          </div>
        </m.article>
      </Reveal>
    </div>
  );
}

/** Process section — stacked sticky cards. */
export function Process() {
  const t = useTranslations("process");
  const texts = t.raw("steps") as Array<{ title: string; description: string }>;
  return (
    <Section id="process" label={t("label")}>
      <SectionHeading title={t("title")} description={t("description")} />
      <Reveal
        from={reveal.fadeUp50}
        className="flex w-full max-w-[1200px] flex-col items-center justify-center gap-4 md:gap-6"
      >
        {processSteps.map((step, i) => (
          <ProcessCard key={step.number} step={step} index={i} title={texts[i]?.title ?? ""} description={texts[i]?.description ?? ""} />
        ))}
      </Reveal>
    </Section>
  );
}
