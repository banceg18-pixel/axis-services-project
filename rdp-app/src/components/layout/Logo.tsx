import { site } from "@/data/site";
import { cn } from "@/lib/cn";

type LogoProps = {
  tone?: "black" | "white";
  href?: string;
  className?: string;
};

const tones = {
  black: { fill: "#f7f7f7", stroke: "#19191b", text: "text-ink" },
  white: { fill: "#0f0f0f", stroke: "#ffffff", text: "text-white" },
};

/**
 * Two overlapping screens — the local device and the remote one — plus the
 * RDPFlex wordmark set in Satoshi.
 */
export function Logo({ tone = "black", href = "/#hero", className }: LogoProps) {
  const t = tones[tone];
  return (
    <a href={href} aria-label={`${site.name}, accueil`} className={cn("relative z-[1] flex items-center gap-2.5", className)}>
      <svg width="22" height="21" viewBox="0 0 22 21" overflow="visible" aria-hidden className="block shrink-0">
        <g fill={t.fill} stroke={t.stroke} strokeWidth={1.4} strokeLinejoin="round">
          <rect x="0.7" y="1.7" width="14" height="11" rx="1.2" />
          <rect x="7.3" y="8.3" width="14" height="11" rx="1.2" />
        </g>
        <path d="M 11.6 12.4 L 17 12.4 L 17 15.4" fill="none" stroke={t.stroke} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className={cn("type-wordmark whitespace-pre", t.text)}>{site.name}</span>
    </a>
  );
}
