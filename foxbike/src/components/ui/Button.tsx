import Link from "next/link";
import clsx from "clsx";
import type { ReactNode } from "react";

type Variant = "teal" | "white" | "red" | "green" | "outline";

const variantClasses: Record<Variant, string> = {
  teal: "bg-teal-900 text-white hover:bg-teal-800",
  white: "bg-white text-navy-900 hover:bg-white/90",
  red: "bg-brand-red text-white hover:brightness-110",
  green: "bg-brand-green text-white hover:brightness-105",
  outline: "border border-navy-900 text-navy-900 hover:bg-navy-900 hover:text-white",
};

interface ButtonProps {
  children: ReactNode;
  href?: string;
  variant?: Variant;
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit";
}

export function Button({
  children,
  href,
  variant = "teal",
  className,
  onClick,
  type = "button",
}: ButtonProps) {
  const classes = clsx(
    "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0",
    variantClasses[variant],
    className
  );

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} className={classes}>
      {children}
    </button>
  );
}
