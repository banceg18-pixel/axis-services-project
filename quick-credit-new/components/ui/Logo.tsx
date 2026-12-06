import Link from "next/link";
import { LogoMark } from "./LogoMark";

export function Logo({
  tone = "navy",
  className = "",
}: {
  tone?: "navy" | "white";
  className?: string;
}) {
  const color = tone === "white" ? "text-white" : "text-navy";
  return (
    <Link
      href="/"
      aria-label="QuickConfort — accueil"
      className={`inline-flex items-center gap-2.5 ${color} ${className}`}
    >
      <span className="block h-[30px]">
        <LogoMark tone={tone} />
      </span>
      <span className="text-[21px] tracking-[-0.01em] leading-none">
        <span className="font-normal">Quick</span>
        <span className="font-semibold">Confort</span>
      </span>
    </Link>
  );
}
