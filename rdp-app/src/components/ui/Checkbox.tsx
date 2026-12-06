import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: ReactNode;
  /** Error message shown under the label. */
  error?: string;
  hint?: string;
};

/** Square checkbox with its label (native input, so keyboard and screen readers work as usual). */
export function Checkbox({ label, hint, error, className, id, ...props }: CheckboxProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <div className={cn("flex items-start gap-3", className)}>
      <span className="relative mt-0.5 flex size-4 shrink-0">
        <input
          id={inputId}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
          className="peer size-4 cursor-pointer appearance-none border-[0.5px] border-grey-50 bg-white transition-colors checked:border-night checked:bg-night focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-periwinkle disabled:cursor-not-allowed disabled:opacity-60"
          {...props}
        />
        <svg
          viewBox="0 0 16 16"
          aria-hidden
          className="pointer-events-none absolute inset-0 hidden size-4 text-white peer-checked:block"
        >
          <path d="M4 8.5l2.5 2.5L12 5.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      </span>
      <span className="flex flex-col gap-0.5">
        <label htmlFor={inputId} className="type-body cursor-pointer text-ink">
          {label}
        </label>
        {error ? (
          <span id={`${inputId}-error`} className="type-caption text-danger-fg">
            {error}
          </span>
        ) : hint ? (
          <span id={`${inputId}-hint`} className="type-caption text-subtle">
            {hint}
          </span>
        ) : null}
      </span>
    </div>
  );
}
