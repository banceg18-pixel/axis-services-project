/**
 * Tiny inline area sparkline, rendered deterministically from a seed so it is
 * stable between server and client (no hydration mismatch). Original artwork.
 */
export function Sparkline({
  color = "var(--brand-blue)",
  seed = 1,
  width = 80,
  height = 28,
  className,
}: {
  color?: string;
  seed?: number;
  width?: number;
  height?: number;
  className?: string;
}) {
  const points = 14;
  const vals: number[] = [];
  let s = seed * 9301 + 49297;
  for (let i = 0; i < points; i++) {
    s = (s * 9301 + 49297) % 233280;
    vals.push(s / 233280);
  }
  const stepX = width / (points - 1);
  const coords = vals.map((v, i) => [i * stepX, height - 3 - v * (height - 6)]);
  const line = coords.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `${line} L${width},${height} L0,${height} Z`;
  const gid = `spark-${seed}-${Math.round(width)}`;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className={className} aria-hidden>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gid})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
