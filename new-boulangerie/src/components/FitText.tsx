/** Framer "fit text": an SVG whose viewBox is the text box at its authored font size, scaled to 100% width. */
export default function FitText({ viewBox, size, as: Tag = "p", className, textClassName, style, children }: {
  viewBox: string; size: number; as?: "h1" | "h2" | "p"; className?: string; textClassName?: string; style?: React.CSSProperties; children: React.ReactNode;
}) {
  return (
    <svg viewBox={viewBox} className={className} style={{ display: "block", width: "100%", height: "auto", overflow: "visible" }}>
      <foreignObject width="100%" height="100%" style={{ overflow: "visible" }}>
        <Tag className={textClassName} style={{ fontSize: size, whiteSpace: "pre", margin: 0, ...style }}>{children}</Tag>
      </foreignObject>
    </svg>
  );
}
