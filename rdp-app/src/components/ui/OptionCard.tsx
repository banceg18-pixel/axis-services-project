import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type OptionCardProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "children"> & {
  name: string;
  value: string;
  children: ReactNode;
  className?: string;
};

/**
 * Selectable card backed by a native radio input (arrow keys, screen readers
 * and forms work as usual). Selected: ink border on surface; focus: periwinkle ring.
 */
export function OptionCard({ name, value, children, className, ...inputProps }: OptionCardProps) {
  return (
    <label
      className={cn(
        "relative flex cursor-pointer flex-col gap-1 border-[0.5px] border-line bg-white px-4 py-3 text-left transition-colors hover:border-grey-50",
        "has-[input:checked]:border-ink has-[input:checked]:bg-surface",
        "has-[input:focus-visible]:outline has-[input:focus-visible]:outline-1 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-periwinkle",
        "has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-50",
        className,
      )}
    >
      <input type="radio" name={name} value={value} className="peer sr-only" {...inputProps} />
      {children}
      <span
        aria-hidden
        className="pointer-events-none absolute top-3 right-3 hidden size-2 bg-night peer-checked:block"
      />
    </label>
  );
}
