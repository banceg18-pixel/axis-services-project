import Link from "next/link";
import type { ReactNode } from "react";

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("container-px", className)}>{children}</div>;
}

/* ------------------------------------------------------------------ *
 * Button — Barlow Condensed uppercase label, radius-sm, height
 * control-md (40px) by default / control-lg (48px) in hero & forms.
 * Faithful to the "Container" design-system recipe (.ct-btn).
 * ------------------------------------------------------------------ */
type ButtonVariant = "primary" | "accent" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

const VARIANT: Record<ButtonVariant, string> = {
  primary: "bg-primary text-on-primary border-transparent hover:bg-primary-hover",
  accent: "bg-accent text-on-accent border-transparent hover:bg-accent-hover",
  secondary: "bg-transparent border-ink text-ink hover:bg-ink hover:text-surface-raised",
  ghost: "bg-transparent border-transparent text-link hover:bg-primary-soft",
  danger: "bg-danger text-on-danger border-transparent hover:brightness-110",
};
// On cobalt / carbon bands the outline button inverts to the light ink.
const VARIANT_ON_DARK: Partial<Record<ButtonVariant, string>> = {
  secondary:
    "bg-transparent border-on-brand text-on-brand hover:bg-on-brand hover:text-surface-brand",
};

const SIZE: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-[15px]",
  md: "h-10 px-5 text-[17px]",
  lg: "h-12 px-6 text-[19px]",
};

export function Button({
  href,
  children,
  variant = "primary",
  size = "md",
  onDark = false,
  block = false,
  iconLeft,
  iconRight,
  className,
  "aria-label": ariaLabel,
}: {
  href?: string;
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  onDark?: boolean;
  block?: boolean;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  className?: string;
  "aria-label"?: string;
}) {
  const classes = cn(
    "inline-flex items-center justify-center gap-2 rounded-sm border-2 font-display font-semibold uppercase leading-none tracking-[0.05em] whitespace-nowrap transition-colors duration-150 ease-out",
    SIZE[size],
    (onDark && VARIANT_ON_DARK[variant]) || VARIANT[variant],
    variant === "ghost" && "px-3",
    block && "w-full",
    className
  );
  const inner = (
    <>
      {iconLeft}
      {children}
      {iconRight}
    </>
  );
  if (href) {
    return (
      <Link href={href} className={classes} aria-label={ariaLabel}>
        {inner}
      </Link>
    );
  }
  return (
    <button type="button" className={classes} aria-label={ariaLabel}>
      {inner}
    </button>
  );
}

/* Mono eyebrow — painted-marking overline above a heading. */
export function Eyebrow({
  children,
  className,
  tone = "muted",
}: {
  children: ReactNode;
  className?: string;
  tone?: "muted" | "primary" | "accent" | "onDark";
}) {
  const toneClass = {
    muted: "text-ink-muted",
    primary: "text-primary",
    accent: "text-accent-ink",
    onDark: "text-accent",
  }[tone];
  return <p className={cn("t-eyebrow", toneClass, className)}>{children}</p>;
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "left",
  onDark = false,
  className,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  onDark?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("max-w-prose", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && <Eyebrow tone={onDark ? "onDark" : "primary"} className="mb-3">{eyebrow}</Eyebrow>}
      <h2 className={cn("t-h2", onDark ? "text-on-brand" : "text-ink")}>{title}</h2>
      {subtitle && (
        <p className={cn("t-body-lg mt-4", onDark ? "text-ink-inverse-muted" : "text-ink-muted")}>
          {subtitle}
        </p>
      )}
    </div>
  );
}
