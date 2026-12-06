import type { CSSProperties, SVGProps } from "react";

type DashPathProps = Omit<SVGProps<SVGPathElement>, "strokeDasharray"> & {
  /** Visible dash length (user units). */
  dash: number;
  /** Gap length (user units). */
  gap: number;
  /** Travel speed in user units per second. */
  speed: number;
};

/**
 * Stroke whose dash pattern travels continuously along the path
 * (Framer "stroke effect", continuous loop).
 */
export function DashPath({ dash, gap, speed, style, ...rest }: DashPathProps) {
  const period = dash + gap;
  return (
    <path
      strokeDasharray={`${dash} ${gap}`}
      style={
        {
          ...style,
          "--dash-cycle": `${-period}px`,
          animation: `dash-march ${period / speed}s linear infinite`,
        } as CSSProperties
      }
      {...rest}
    />
  );
}
