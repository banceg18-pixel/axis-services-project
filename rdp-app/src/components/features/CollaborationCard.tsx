"use client";

import { m, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ease } from "@/lib/motion";
import { BentoCard, CardHeading } from "./BentoCard";

/** Cycles through `steps.length` states, waiting `dwell[i]` ms in each, only while `active`. */
function useStepCycle(dwell: number[], active: boolean) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = window.setTimeout(() => setStep((s) => (s + 1) % dwell.length), dwell[step]);
    return () => window.clearTimeout(id);
  }, [step, dwell, active]);
  return step;
}

function CursorArrow({ className, style }: { className?: string; style?: React.CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/images/vectors/cursor.svg" alt="" aria-hidden className={className} style={style} />;
}

/** "Typing" bubble: three dots, the bright one moving every 200ms (`.typing-dot`, globals.css). */
function CursorBubble({ className }: { className?: string }) {
  return (
    <div
      className={`relative flex h-4 w-8 items-center justify-center gap-0.5 bg-white after:pointer-events-none after:absolute after:inset-0 after:border-[0.5px] after:border-[rgba(122,122,235,0.5)] after:content-[''] ${className ?? ""}`}
    >
      {[0, 1, 2].map((i) => (
        <span key={i} className="typing-dot block size-1 rounded-full bg-periwinkle" style={{ animationDelay: `${-((3 - i) % 3) * 200}ms` }} />
      ))}
    </div>
  );
}

const cursorOneSteps = [
  { left: "17.1875%", top: "17.3759%" },
  { left: "39.3229%", top: "67.3759%" },
  { left: "63.5417%", top: "25.5319%" },
];
const cursorOneDwell = [1200, 1500, 1500];

/** Cursor + bubble moving between three positions (0.6s moves). */
function AnimatedCursor({ active }: { active: boolean }) {
  const step = useStepCycle(cursorOneDwell, active);
  return (
    <div className="relative h-full w-full">
      <m.div
        className="absolute -mt-7 -ml-[30px] h-14 w-[60px]"
        initial={false}
        animate={cursorOneSteps[step]}
        transition={{ duration: 0.6, ease: ease.inOut }}
      >
        <CursorArrow className="absolute top-[63%] left-0 z-[1] h-auto w-[26px] -translate-y-1/2" />
        <CursorBubble className="absolute top-[calc(14.286%-8px)] left-[calc(73.333%-16px)]" />
      </m.div>
    </div>
  );
}

const cursorTwoSteps = [
  { left: "76%", top: "63%" },
  { left: "16%", top: "87%" },
  { left: "59%", top: "57%" },
];
const cursorTwoDwell = [1800, 1500, 2000];

/** Second, slower cursor (1.2s moves). */
function AnimatedCursorTwo({ active }: { active: boolean }) {
  const step = useStepCycle(cursorTwoDwell, active);
  return (
    <div className="relative h-full w-full">
      <m.div
        className="absolute z-[1] w-[23px] -translate-x-1/2 -translate-y-1/2"
        initial={false}
        animate={cursorTwoSteps[step]}
        transition={{ duration: 1.2, ease: ease.inOut }}
      >
        <CursorArrow className="block h-auto w-full" />
      </m.div>
    </div>
  );
}

/** "Realtime Collaboration" — isometric grid with two live cursors. */
export function CollaborationCard() {
  const t = useTranslations("features");
  const c = { index: 4 as const, title: t("collaboration.title"), description: t("collaboration.description") };
  const visual = useRef<HTMLDivElement>(null);
  const visible = useInView(visual, { margin: "100px 0px" });
  return (
    <BentoCard className="cursor-default">
      <div className="flex h-px w-full flex-1 flex-col items-start justify-center gap-2.5">
        <CardHeading
          index={c.index}
          title={c.title}
          description={c.description}
          className="items-start"
          descriptionClassName="lg:w-[80%]"
        />
        <m.div
          ref={visual}
          className="relative flex h-px w-full flex-1 items-center justify-center gap-2.5"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0 }}
          transition={{ type: "spring", bounce: 0.1, duration: 1.2, delay: 0.5 }}
        >
          <div
            aria-hidden
            className={[
              "absolute bottom-[-327px] left-[calc(70.248%-330px)] h-[1031px] w-[660px]",
              "[mask:radial-gradient(30%_15%_at_45.2%_56%,rgb(0,0,0)_37.838%,rgba(0,0,0,0)_100%)]",
              "lg:right-[-312px] lg:bottom-[-437px] lg:left-[-150px] lg:h-[947px] lg:w-auto",
              "lg:[mask:radial-gradient(30%_15%_at_45.6%_42.8%,rgb(0,0,0)_37.838%,rgba(0,0,0,0)_100%)]",
            ].join(" ")}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/vectors/grid-boxes.svg"
              alt=""
              className="absolute right-0 bottom-[-10px] left-0 z-[1] aspect-[0.908] w-full max-w-none object-contain lg:aspect-[0.9083]"
            />
          </div>
          <div className="absolute top-[23px] right-[-4px] left-[-4px] h-[159px] lg:top-[calc(50%-79.5px)] lg:right-auto lg:left-[calc(51.5075%-178px)] lg:w-[356px]">
            <AnimatedCursor active={visible} />
          </div>
          <div className="absolute top-[calc(65.566%-72.5px)] right-[-4px] h-[145px] w-[209px] lg:top-[calc(56.522%-95px)] lg:right-auto lg:left-[calc(63.819%-140px)] lg:h-[190px] lg:w-[280px]">
            <AnimatedCursorTwo active={visible} />
          </div>
        </m.div>
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute right-0 bottom-0 left-0 z-0 h-[360px]"
        style={{
          background:
            "linear-gradient(180deg, rgba(153, 238, 255, 0) 61%, rgb(255, 255, 255) 129%, rgba(253, 255, 255, 0.97) 190%)",
        }}
      />
    </BentoCard>
  );
}
