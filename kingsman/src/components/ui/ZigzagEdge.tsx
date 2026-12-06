import { useId } from "react";

/**
 * The crimped edge of the Kingsman sachet, used as the seam between the dark
 * "Coffret" sections and the light "Sachet" sections (docs/art-direction.md §3).
 * It is painted in the colour of the section it belongs to (currentColor) and
 * overlaps the neighbouring section by its own height.
 */
export function ZigzagEdge({ side, tooth = 22, height = 11, className }: { side: "top" | "bottom"; tooth?: number; height?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  const d = side === "top" ? `M0 ${height} L${tooth / 2} 0 L${tooth} ${height} Z` : `M0 0 L${tooth / 2} ${height} L${tooth} 0 Z`;
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={className}
      width="100%"
      height={height}
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        [side]: -height + 1,
        color: "var(--bg)",
        pointerEvents: "none",
        zIndex: 3,
        display: "block",
      }}
    >
      <defs>
        <pattern id={`zz-${id}`} width={tooth} height={height} patternUnits="userSpaceOnUse">
          <path d={d} fill="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height={height} fill={`url(#zz-${id})`} />
    </svg>
  );
}
