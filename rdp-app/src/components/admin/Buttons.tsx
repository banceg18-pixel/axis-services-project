import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

// Compact actions for the back-office (the site's animated CTA is reserved for marketing pages).

const base = "type-button inline-flex items-center justify-center px-4 py-2.5 text-[12px] transition-colors";

export const adminButton = {
  primary: cn(base, "bg-night text-white hover:bg-ink-90"),
  secondary: cn(base, "border-[0.5px] border-line bg-white text-ink hover:bg-surface-2"),
  quiet: "type-caption-regular cursor-pointer text-navy underline underline-offset-2 hover:text-badge",
};

export function AdminLink({ href, children, variant = "secondary" }: { href: string; children: ReactNode; variant?: "primary" | "secondary" }) {
  return (
    <Link href={href} className={adminButton[variant]}>
      {children}
    </Link>
  );
}

/** One-click toggle posted to a Server Action (e.g. enable / disable). */
export function ToggleForm({
  action,
  hidden,
  label,
}: {
  action: (form: FormData) => Promise<void>;
  hidden: Record<string, string>;
  label: string;
}) {
  return (
    <form action={action}>
      {Object.entries(hidden).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <button type="submit" className={adminButton.quiet}>
        {label}
      </button>
    </form>
  );
}
