import { cn } from "@/lib/cn";

type BracketsProps = {
  /** m = 8px corners, s = 5px corners. */
  size?: "m" | "s";
  tone?: "grey" | "white";
  /** Adds the hairline frame used by the pricing tab indicator. */
  bordered?: boolean;
  /** Corner stroke width (defaults: m → 2, s → 1, bordered → 2). */
  stroke?: number;
  className?: string;
};

const colors = { grey: "rgba(128, 128, 128, 0.5)", white: "#ffffff" };

/** Four L-shaped corner marks framing an element (Framer "Brackets" component). */
export function Brackets({ size = "m", tone = "grey", bordered = false, stroke, className }: BracketsProps) {
  const s = size === "m" ? 8 : 5;
  const sw = stroke ?? (size === "m" || bordered ? 2 : 1);
  const corner = (rotate: number) => (
    <svg
      viewBox={`0 0 ${s} ${s}`}
      width={s}
      height={s}
      overflow="visible"
      className="block"
      style={rotate ? { transform: `rotate(${rotate}deg)` } : undefined}
      aria-hidden
    >
      <path d={`M 0 ${s} L 0 0 L ${s} 0`} fill="none" stroke={colors[tone]} strokeWidth={sw} />
    </svg>
  );
  const pad = size === "m" && !bordered ? "p-[0.5px]" : "p-px";
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0",
        bordered && "after:absolute after:inset-0 after:border-[0.5px] after:border-line-soft after:content-['']",
        className,
      )}
      aria-hidden
    >
      <div className={cn("absolute top-0 left-0 z-[1] flex", pad)}>{corner(0)}</div>
      <div className="absolute bottom-0 left-0 z-[1] flex p-px">{corner(-90)}</div>
      <div className="absolute top-0 right-0 z-[1] flex p-px">{corner(90)}</div>
      <div className="absolute right-0 bottom-0 z-[1] flex p-px">{corner(180)}</div>
    </div>
  );
}
