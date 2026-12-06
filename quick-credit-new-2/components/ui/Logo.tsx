import Link from "next/link";
import { LogoMark } from "./LogoMark";

export function Logo({
  tone = "ink",
  className = "",
}: {
  tone?: "ink" | "white";
  className?: string;
}) {
  const color = tone === "white" ? "text-white" : "text-ink";
  return (
    <Link
      href="/"
      aria-label="QuickConso — accueil"
      className={`inline-flex items-center gap-2.5 ${color} ${className}`}
    >
      <span className="block h-[34px]">
        <LogoMark tone="brand" />
      </span>
      <span className="font-display text-[22px] leading-none tracking-[-0.02em]">
        <span className="font-normal">Quick</span>
        <span className="font-bold">Conso</span>
      </span>
    </Link>
  );
}
