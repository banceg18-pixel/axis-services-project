import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "accent" | "light" | "dark";

const variantClass: Record<Variant, string> = {
  accent: "btn-accent",
  light: "btn-light",
  dark: "btn-dark",
};

interface ButtonLinkProps {
  href: string;
  children: ReactNode;
  variant?: Variant;
  className?: string;
  /** Show a small animated arrow that slides on hover. */
  arrow?: boolean;
}

/** Internal link styled as a reference-style pill button. */
export function ButtonLink({
  href,
  children,
  variant = "accent",
  className,
  arrow = false,
}: ButtonLinkProps) {
  const external = href.startsWith("http") || href.startsWith("mailto") || href.startsWith("tel");
  const classes = cn(variantClass[variant], "group", className);
  const content = (
    <>
      <span>{children}</span>
      {arrow && (
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4 transition-transform duration-300 ease-framer group-hover:translate-x-1"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      )}
    </>
  );

  if (external) {
    return (
      <a href={href} className={classes} target="_blank" rel="noopener noreferrer">
        {content}
      </a>
    );
  }
  return (
    <Link href={href} className={classes}>
      {content}
    </Link>
  );
}
