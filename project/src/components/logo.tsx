import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Pacrau wordmark. The mark is an original geometric glyph (a stylised
 * upward "spark"), not a reproduction of any third-party logo artwork.
 */
export function Logo({
  className,
  tone = "dark",
}: {
  className?: string;
  tone?: "dark" | "light";
}) {
  return (
    <Link
      href="/"
      aria-label="Pacrau — accueil"
      className={cn("inline-flex items-center gap-2", className)}
    >
      <svg
        width="26"
        height="26"
        viewBox="0 0 26 26"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M13 1.5c2.2 4.6 5.4 7.8 10 10-4.6 2.2-7.8 5.4-10 10-2.2-4.6-5.4-7.8-10-10 4.6-2.2 7.8-5.4 10-10Z"
          fill={tone === "dark" ? "var(--ink)" : "#ffffff"}
        />
        <circle cx="13" cy="11.5" r="2.4" fill="var(--brand-blue-light)" />
      </svg>
      <span
        className={cn(
          "text-[1.35rem] font-medium tracking-tight",
          tone === "dark" ? "text-[var(--ink)]" : "text-white",
        )}
        style={{ fontFamily: "var(--font-heading)" }}
      >
        Pacrau
      </span>
    </Link>
  );
}
