import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * FoxBike logotype — a line-style bicycle glyph followed by an italic bold
 * wordmark. `tone` adapts for dark (header/hero) vs light surfaces.
 */
export function Logo({
  tone = "dark",
  className,
}: {
  tone?: "dark" | "light";
  className?: string;
}) {
  const color = tone === "light" ? "text-white" : "text-ink";
  return (
    <Link
      href="/"
      aria-label="FoxBike home"
      className={cn("inline-flex items-center gap-2", color, className)}
    >
      <BikeGlyph className="h-6 w-6" />
      <span className="font-heading text-xl font-semibold italic tracking-tight">
        Fox<span className="text-accent">Bike</span>
      </span>
    </Link>
  );
}

function BikeGlyph({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="8" cy="22" r="6" />
      <circle cx="24" cy="22" r="6" />
      <path d="M8 22 14 12h7l3 10" />
      <path d="M14 12 11 12" />
      <path d="M20 12h4l-1.5-3h-5" />
    </svg>
  );
}
