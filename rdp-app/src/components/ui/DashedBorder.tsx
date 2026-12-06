import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

type DashedBorderProps = {
  color: string;
  dash?: number;
  gap?: number;
  width?: number;
  /** Seconds for the dash pattern to travel one period. */
  speed?: number;
  radius?: number;
  className?: string;
  style?: CSSProperties;
};

/** Animated "marching ants" border drawn with an SVG rect. */
export function DashedBorder({ color, dash = 5, gap = 5, width = 1, speed = 2, radius = 0, className, style }: DashedBorderProps) {
  return (
    <svg
      className={cn("pointer-events-none absolute inset-0 h-full w-full overflow-visible", className)}
      style={style}
      aria-hidden
    >
      <rect
        x={width / 2}
        y={width / 2}
        rx={radius}
        ry={radius}
        style={
          {
            width: `calc(100% - ${width}px)`,
            height: `calc(100% - ${width}px)`,
            "--dash-cycle": `${-(dash + gap)}px`,
            animation: `dash-march var(--dash-speed, ${speed}s) linear infinite`,
          } as CSSProperties
        }
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeDasharray={`${dash} ${gap}`}
      />
    </svg>
  );
}
