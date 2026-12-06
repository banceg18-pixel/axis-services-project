import { useId, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  name: string;
  /** Help text under the field. */
  hint?: string;
  /** Error message; marks the field invalid and replaces the hint. */
  error?: string;
};

/** Labelled input in the RDPFlex style (hairline border, periwinkle focus). */
export function Field({ label, name, hint, error, className, id, ...props }: FieldProps) {
  const autoId = useId();
  const inputId = id ?? `${name}-${autoId}`;
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;
  return (
    <div className="flex w-full flex-col gap-2">
      <label htmlFor={inputId} className="type-caption-regular text-ink-80">
        {label}
      </label>
      <input
        id={inputId}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          "type-body-15 w-full bg-white px-4 py-3 text-ink outline-none",
          "border-[0.5px] border-line transition-colors",
          "placeholder:text-ink-50 focus:border-periwinkle disabled:bg-surface-2 disabled:text-subtle",
          error && "border-danger-fg focus:border-danger-fg",
          className,
        )}
        {...props}
      />
      {error ? (
        <p id={`${inputId}-error`} className="type-caption text-danger-fg">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="type-caption text-subtle">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
