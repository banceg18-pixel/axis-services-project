"use client";

import { m } from "framer-motion";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";
import { DashPath } from "@/components/ui/DashPath";
import { BentoCard, CardHeading } from "./BentoCard";
import { ShimmerDots } from "./ShimmerDots";

const PERIWINKLE = "rgb(122, 122, 235)";

/** Dashed connector from the tooltip down to the data point. */
function CornerLine({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 76" className={className} aria-hidden>
      <DashPath
        d="M 0 0 L 98 0 L 98 105"
        transform="translate(0 1.5)"
        fill="none"
        stroke={PERIWINKLE}
        strokeWidth={2}
        strokeLinecap="square"
        dash={20.3}
        gap={20.3}
        speed={203 / 3}
      />
    </svg>
  );
}

/** Tooltip frame: short dashes circling the metric box. */
function RectBorder({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 122 60" preserveAspectRatio="none" className={className} aria-hidden>
      <defs>
        <clipPath id="insights-rect-clip">
          <path d="M 0 0 L 122 0 L 122 60 L 0 60 Z" />
        </clipPath>
      </defs>
      <DashPath
        d="M 0 0 L 122 0 L 122 60 L 0 60 Z"
        clipPath="url(#insights-rect-clip)"
        fill="none"
        stroke={PERIWINKLE}
        strokeWidth={2}
        dash={7.28}
        gap={3.64}
        speed={364 / 20}
      />
    </svg>
  );
}

/**
 * The interactive chart. Layout values come from the three Framer variants
 * (desktop / tablet / phone) of the original "Graph" component.
 */
function Graph() {
  const t = useTranslations("features");
  return (
    <div className="group/graph relative flex h-full w-full cursor-default items-center justify-center overflow-hidden">
      <div
        className={cn(
          "absolute top-4 right-0 left-0 h-[238px]",
          "md:top-0 md:bottom-0 md:h-auto",
          "lg:top-auto lg:right-auto lg:bottom-0 lg:left-[calc(50.073%-339px)] lg:h-[280px] lg:w-[678px]",
        )}
      >
        {/* Data point: pulse, connector and diamond */}
        <div className="absolute top-[calc(34.874%-30px)] left-[calc(52.515%-23px)] z-[5] h-[60px] w-[46px] md:top-[71px] md:left-[calc(54.277%-23px)]">
          <div className="absolute top-[47%] right-[3px] z-0 flex min-h-[11px] min-w-[11px] -translate-y-1/2 items-center justify-center opacity-0 transition-opacity group-hover/graph:opacity-100 lg:opacity-100">
            <span className="ping-out absolute right-[-1px] bottom-[-2px] left-[-1px] aspect-square overflow-hidden rounded-full bg-[rgb(68,204,255)]" />
          </div>
          <CornerLine className="absolute top-0 left-[-1px] aspect-[1.3158] w-[39px]" />
          <div className="absolute top-[calc(48.333%-6.5px)] right-0.5 z-[6] size-[13px]">
            <svg viewBox="0 0 8 8" overflow="visible" className="absolute top-[3px] left-[3px] size-2 rotate-45" aria-hidden>
              <path d="M 0 0 L 8 0 L 8 8 L 0 8 Z" fill="#fff" stroke={PERIWINKLE} />
            </svg>
          </div>
        </div>

        {/* Tooltip */}
        <div className="absolute top-[23%] left-[39%] z-[5] flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center gap-2 bg-white px-4 py-2 md:top-[46px] md:left-[228px] md:translate-x-0 md:translate-y-0">
          <p className="type-caption whitespace-pre text-muted select-none">{t("insights.metricLabel")}</p>
          <p className="type-button text-center whitespace-pre text-periwinkle select-none">{t("insights.metricValue")}</p>
          <RectBorder className="absolute top-1/2 left-[51%] z-[1] h-[58px] w-[118px] -translate-x-1/2 -translate-y-1/2 transition-opacity group-hover/graph:opacity-80 md:top-auto md:right-0 md:bottom-0 md:left-auto md:h-full md:w-auto md:translate-x-0 md:translate-y-0 md:aspect-[2.0333]" />
        </div>

        {/* Area chart */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/vectors/graph.svg"
          alt=""
          aria-hidden
          className={cn(
            "absolute bottom-0 left-[48%] h-[435px] w-[576px] max-w-none -translate-x-1/2 object-contain",
            "md:top-[-233px] md:right-0 md:bottom-auto md:left-0 md:h-[514px] md:w-full md:translate-x-0",
            "lg:top-[-230px] lg:h-[512px]",
          )}
        />
      </div>
    </div>
  );
}

/** "Real-Time Insights" — live area chart with a pulsing data point. */
export function RealtimeInsightsCard() {
  const t = useTranslations("features");
  const c = { index: 2 as const, title: t("insights.title"), description: t("insights.description") };
  return (
    <BentoCard>
      <div className="relative flex h-px w-full flex-1 flex-col items-center justify-start gap-2.5 md:gap-0 lg:gap-2.5">
        <CardHeading index={c.index} title={c.title} description={c.description} className="order-0" />

        {/* Chart — absolutely spread on desktop, in-flow below the heading otherwise */}
        <m.div
          className={cn(
            "relative order-1 h-[254px] w-[517px] shrink-0 scale-[1.13]",
            "md:h-[360px] md:w-[689px] md:scale-100",
            "lg:absolute lg:top-[-25px] lg:right-[-30px] lg:bottom-[-25px] lg:left-[-31px] lg:h-auto lg:w-auto lg:scale-[1.03]",
          )}
          initial={{ opacity: 0, y: 100 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0 }}
          transition={{ type: "spring", duration: 1.3, bounce: 0.1, delay: 0.3 }}
        >
          <Graph />
        </m.div>

        {/* Sparkle layer over the chart */}
        <div
          aria-hidden
          className={cn(
            "pointer-events-none relative z-[1] order-2 h-px w-[617px] flex-1",
            "md:z-auto md:w-[667px]",
            "lg:absolute lg:bottom-[-24px] lg:left-[calc(50%-339px)] lg:h-[262px] lg:w-[678px] lg:flex-none",
          )}
        >
          <div
            className={cn(
              "pointer-events-none absolute top-[-291px] right-[50px] bottom-[21px] left-[31px] z-[1]",
              "md:top-auto md:right-auto md:bottom-[70px] md:left-[calc(50.525%-333.5px)] md:h-[373px] md:w-[667px]",
              "lg:top-[-89px] lg:right-0 lg:bottom-[-1px] lg:left-0 lg:h-auto lg:w-auto",
            )}
            style={{
              mask: "url('/images/shimmer-mask.png') luminance no-repeat center / cover add",
              WebkitMask: "url('/images/shimmer-mask.png') luminance no-repeat center / cover add",
            }}
          >
            <ShimmerDots size={3} gap={4} color="rgb(247, 247, 247)" contrast={1} speed={15} />
          </div>
        </div>

        {/* Bottom fade */}
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute top-[-34px] right-[-189px] bottom-[-26px] left-[-189px] z-0 order-3 overflow-clip opacity-20",
            "[background:linear-gradient(180deg,rgba(153,238,255,0)_92%,rgba(253,255,255,0.97)_100%,rgb(255,255,255)_109%)]",
            "md:top-[-74px] md:right-[-142px] md:left-[-142px]",
            "md:[background:linear-gradient(180deg,rgba(153,238,255,0)_90%,rgba(248,254,255,0.92)_97%,rgba(253,255,255,0.97)_105%,rgb(255,255,255)_114%)]",
            "lg:top-auto lg:right-auto lg:bottom-[-26px] lg:left-[calc(50%-339px)] lg:h-[360px] lg:w-[678px]",
            "lg:[background:linear-gradient(180deg,rgba(153,238,255,0)_89%,rgba(253,255,255,0.97)_96%,rgb(255,255,255)_132%)]",
          )}
        />
      </div>
    </BentoCard>
  );
}
