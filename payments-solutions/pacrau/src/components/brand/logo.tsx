import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={cn("size-8", className)}
      role="img"
      aria-label="Pacrau"
    >
      <defs>
        <linearGradient id="pacrau-mark-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3ee3c4" />
          <stop offset="1" stopColor="#0a9bb2" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#pacrau-mark-grad)" />
      <path
        d="M12.5 13 L19.5 20 L12.5 27 M20.5 13 L27.5 20 L20.5 27"
        fill="none"
        stroke="white"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Wordmark({
  className,
  markClassName,
}: {
  className?: string;
  markClassName?: string;
}) {
  return (
    <Link
      href="/"
      className={cn(
        "group inline-flex items-center gap-2.5 outline-none",
        className,
      )}
      aria-label="Pacrau — accueil"
    >
      <LogoMark
        className={cn(
          "size-8 transition-transform duration-300 group-hover:rotate-[-6deg]",
          markClassName,
        )}
      />
      <span className="font-display text-[1.35rem] leading-none font-semibold tracking-tight">
        Pacrau
      </span>
    </Link>
  );
}
