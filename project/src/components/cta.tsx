import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Fuse call-to-action controls. The reference uses dark pill buttons
 * (radius 16px, 12/24 padding) for primary actions, a white bordered pill
 * for secondary actions, and an inline "label ›" arrow link for tertiary.
 */

const base =
  "inline-flex items-center justify-center gap-2 rounded-2xl text-[0.95rem] font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none";

export function PrimaryButton({
  href,
  children,
  className,
  type,
  ...rest
}: {
  href?: string;
  children: React.ReactNode;
  className?: string;
  type?: "button" | "submit";
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const cls = cn(
    base,
    "bg-[var(--ink)] text-white px-6 py-3 shadow-sm",
    className,
  );
  if (href) {
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type ?? "button"} className={cls} {...rest}>
      {children}
    </button>
  );
}

export function SecondaryButton({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        base,
        "border border-border bg-white text-[var(--ink)] px-6 py-3",
        className,
      )}
    >
      {children}
    </Link>
  );
}

export function ArrowLink({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-1.5 text-[0.95rem] font-medium text-[var(--ink)] transition-colors hover:text-brand-blue",
        className,
      )}
    >
      {children}
      <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
    </Link>
  );
}
