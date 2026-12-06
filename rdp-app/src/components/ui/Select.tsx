import { useId, type SelectHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  name: string;
  options: Array<{ value: string; label: string }>;
  hint?: string;
  error?: string;
};

/** Native select in the field style (label above, hairline border, chevron). */
export function Select({ label, name, options, hint, error, className, id, ...props }: SelectProps) {
  const autoId = useId();
  const selectId = id ?? `${name}-${autoId}`;
  const describedBy = error ? `${selectId}-error` : hint ? `${selectId}-hint` : undefined;
  return (
    <div className="flex w-full flex-col gap-2">
      <label htmlFor={selectId} className="type-caption-regular text-ink-80">
        {label}
      </label>
      <div className="relative">
        <select
          id={selectId}
          name={name}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            "type-body-15 w-full cursor-pointer appearance-none border-[0.5px] border-line bg-white py-3 pr-10 pl-4 text-ink outline-none transition-colors focus:border-periwinkle",
            error && "border-danger-fg",
            className,
          )}
          {...props}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <svg aria-hidden viewBox="0 0 16 16" className="pointer-events-none absolute top-1/2 right-4 size-3.5 -translate-y-1/2 text-subtle">
          <path d="M3.5 6l4.5 4.5L12.5 6" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </div>
      {error ? (
        <p id={`${selectId}-error`} className="type-caption text-danger-fg">
          {error}
        </p>
      ) : hint ? (
        <p id={`${selectId}-hint`} className="type-caption text-subtle">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
