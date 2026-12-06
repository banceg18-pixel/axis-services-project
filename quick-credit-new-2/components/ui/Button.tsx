import Link from "next/link";
import { ArrowRight } from "./icons";

type Variant = "primary" | "dark" | "outline" | "light" | "ghost";

const base =
  "group inline-flex items-center justify-center gap-2 rounded-full text-[15px] font-medium transition-all duration-200 active:scale-[0.97] select-none";

const variants: Record<Variant, string> = {
  primary: "bg-brand text-white px-6 py-3.5 shadow-soft hover:bg-brand-700",
  dark: "bg-ink text-white px-6 py-3.5 hover:bg-brand",
  outline: "border-2 border-ink/15 text-ink px-6 py-3 hover:border-brand hover:text-brand-700",
  light: "bg-white text-ink px-6 py-3.5 hover:bg-mint-2",
  ghost: "text-ink px-2 py-2 hover:text-brand-700",
};

export function Button({
  href,
  children,
  variant = "primary",
  arrow = true,
  className = "",
  type,
  disabled,
  onClick,
}: {
  href?: string;
  children: React.ReactNode;
  variant?: Variant;
  arrow?: boolean;
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: () => void;
}) {
  const inner = (
    <>
      {children}
      {arrow && (
        <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
      )}
    </>
  );
  const cls = `${base} ${variants[variant]} ${className}`;

  if (href) {
    if (href.startsWith("http")) {
      return (
        <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
          {inner}
        </a>
      );
    }
    return (
      <Link href={href} className={cls}>
        {inner}
      </Link>
    );
  }
  return (
    <button type={type ?? "button"} className={cls} disabled={disabled} onClick={onClick}>
      {inner}
    </button>
  );
}
