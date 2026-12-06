import Link from "next/link";
import { ArrowUpRight } from "./icons";

type Variant = "primary" | "light" | "outline" | "ghost";

const base =
  "group inline-flex items-center gap-2 text-[15px] font-medium select-none transition-colors";

const variants: Record<Variant, string> = {
  // deep brand blue
  primary: "bg-blue-brand text-white px-5 py-3 hover:bg-[#001E40]",
  // light ice button (used over dark hero)
  light: "bg-ice text-navy px-5 py-3 hover:bg-white",
  // outline on dark surfaces
  outline: "border border-white/30 text-white px-5 py-3 hover:bg-white hover:text-navy",
  // inline text link
  ghost: "text-navy px-0 py-0 hover:text-blue-brand",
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
      <span className="relative inline-block overflow-hidden leading-[1.35]">
        <span className="block transition-transform duration-300 ease-out group-hover:-translate-y-[130%]">
          {children}
        </span>
        <span className="absolute inset-0 block translate-y-[130%] transition-transform duration-300 ease-out group-hover:translate-y-0">
          {children}
        </span>
      </span>
      {arrow && (
        <ArrowUpRight className="h-4 w-4 shrink-0 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      )}
    </>
  );

  const cls = `${base} ${variants[variant]} ${className}`;

  if (href) {
    const external = href.startsWith("http");
    if (external) {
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
