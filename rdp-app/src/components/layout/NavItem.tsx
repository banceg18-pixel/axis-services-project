import { cn } from "@/lib/cn";

type NavItemProps = {
  href: string;
  label: string;
  tone?: "black" | "white";
  className?: string;
  onClick?: () => void;
};

/** Text link with a 1px underline that fades in on hover. */
export function NavItem({ href, label, tone = "black", className, onClick }: NavItemProps) {
  return (
    <a
      href={href}
      onClick={onClick}
      className={cn(
        "relative flex items-center justify-center overflow-hidden pb-0.5",
        "after:pointer-events-none after:absolute after:inset-0 after:border-b after:border-solid after:content-['']",
        "after:transition-[border-color] after:duration-[400ms] after:ease-[cubic-bezier(0.25,1,0.5,1)]",
        tone === "black"
          ? "text-ink after:border-b-ink/0 hover:after:border-b-ink"
          : "text-white after:border-b-white/0 hover:after:border-b-white",
        className,
      )}
    >
      <span className="type-nav text-center whitespace-pre select-none">{label}</span>
    </a>
  );
}
