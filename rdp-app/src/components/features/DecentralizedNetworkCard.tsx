"use client";

import { m } from "framer-motion";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { ease } from "@/lib/motion";
import { DashPath } from "@/components/ui/DashPath";
import { BentoCard, CardHeading } from "./BentoCard";

const NAVY = "rgb(19, 19, 134)";

/** Small node that pulses while the globe is hovered. */
function Node({ className, pulse, scale }: { className: string; pulse: boolean; scale: number }) {
  return (
    <m.svg
      viewBox="0 0 5 5"
      overflow="visible"
      className={`absolute size-[5px] ${className}`}
      aria-hidden
      animate={pulse ? { scale: [1, scale] } : { scale: 1 }}
      transition={pulse ? { duration: 1, ease: ease.inOut, repeat: Infinity, repeatType: "mirror" } : { duration: 0.3 }}
    >
      <circle cx="2.5" cy="2.5" r="2.5" fill="rgb(15, 15, 138)" />
    </m.svg>
  );
}

/**
 * Wireframe globe (rotated 8°) with two arcs whose dashes travel
 * continuously; nodes pulse on hover.
 */
function GlobeAnimation() {
  const [hover, setHover] = useState(false);
  return (
    <div
      className="relative flex h-full w-full cursor-default items-center justify-center overflow-hidden bg-surface"
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <div className="absolute right-[203px] bottom-[-1px] z-[2] h-[163px] w-[140px]">
        {/* Arc 1 */}
        <div className="absolute top-[calc(52.761%-74px)] left-[calc(50%-68px)] h-[148px] w-[136px]">
          <svg viewBox="0 0 102 111" className="absolute top-0 left-0 w-full" style={{ aspectRatio: "0.9189" }} aria-hidden>
            <g transform="translate(1.07 0)">
              <DashPath
                d="M 0 0 C 0 0 89.336 61.628 95.928 114.418"
                transform="translate(1.967 -1.709) rotate(178 47.964 57.209)"
                fill="none"
                stroke={NAVY}
                strokeWidth={0.8}
                dash={106.825}
                gap={152.607}
                speed={152.607 / 2}
              />
            </g>
          </svg>
        </div>
        {/* Arc 2 (fades in along its length) */}
        <div
          className="absolute top-[-34px] right-[-169px] h-[170px] w-[167px]"
          style={{ mask: "linear-gradient(119deg, rgba(0,0,0,0) 18%, rgb(0,0,0) 46.358%)" }}
        >
          <svg viewBox="0 0 102 111" className="absolute top-0 right-[11px] w-[156px]" style={{ aspectRatio: "0.9189" }} aria-hidden>
            <g transform="translate(1.962 28.037)">
              <DashPath
                d="M 0 0 C 16.206 23.297 71.269 56.885 71.269 56.885 C 71.269 56.885 85.345 35.124 98.404 17.981"
                fill="none"
                stroke={NAVY}
                strokeWidth={0.8}
                dash={97.346}
                gap={139.066}
                speed={139.066 / 2}
              />
            </g>
          </svg>
          <Node className="top-[68px] right-[11px]" pulse={hover} scale={1.3} />
        </div>
        <Node className="top-[10px] left-[2px]" pulse={hover} scale={1.4} />
      </div>

      {/* Globe wireframe */}
      <div
        aria-hidden
        className="absolute right-[-172px] bottom-[-421px] z-[1] aspect-[654/649] w-[654px] rotate-[8deg] bg-[rgba(25,25,230,0.5)]"
        style={{ mask: 'url("/images/masks/globe.svg")', WebkitMask: 'url("/images/masks/globe.svg")' }}
      />
    </div>
  );
}

/** "Decentralized network" card. */
export function DecentralizedNetworkCard() {
  const t = useTranslations("features");
  const c = { index: 3 as const, title: t("network.title"), description: t("network.description") };
  return (
    <BentoCard tone="surface-2" className="[overflow:clip]">
      <div className="relative flex h-px w-full flex-1 flex-col items-start justify-start gap-[38px]">
        <CardHeading
          index={c.index}
          title={c.title}
          description={c.description}
          className="pointer-events-none relative z-[1] justify-start"
        />
        <m.div
          className={[
            "absolute right-[-52px] bottom-[-56px] z-0 h-[401px] w-[496px] scale-90",
            "lg:top-[calc(50%-180px)] lg:right-[-25px] lg:bottom-auto lg:left-[-24px] lg:h-[360px] lg:w-auto lg:scale-100",
          ].join(" ")}
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0 }}
          transition={{ type: "spring", bounce: 0.1, duration: 1.2, delay: 0.4 }}
        >
          <GlobeAnimation />
        </m.div>
        <div
          aria-hidden
          className="pointer-events-none absolute top-[-35px] right-[-25px] bottom-[-25px] left-[-36px] z-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(153, 238, 255, 0) 9%, rgb(255, 255, 255) 135%, rgba(253, 255, 255, 0.97) 164%)",
          }}
        />
      </div>
    </BentoCard>
  );
}
