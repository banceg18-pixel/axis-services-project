import { useId, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  name: string;
  hint?: string;
  error?: string;
};

/** Multi-line field in the same style as Field. */
export function Textarea({ label, name, hint, error, className, id, rows = 3, ...props }: TextareaProps) {
  const autoId = useId();
  const inputId = id ?? `${name}-${autoId}`;
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;
  return (
    <div className="flex w-full flex-col gap-2">
      <label htmlFor={inputId} className="type-caption-regular text-ink-80">
        {label}
      </label>
      <textarea
        id={inputId}
        name={name}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          "type-body-15 w-full resize-y border-[0.5px] border-line bg-white px-4 py-3 text-ink outline-none transition-colors placeholder:text-ink-50 focus:border-periwinkle",
          error && "border-danger-fg",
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
