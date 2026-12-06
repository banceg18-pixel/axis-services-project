"use client";

import { useEffect, useState } from "react";

/** A labelled field of the service forms, with its error line under it. */
export function SvcField({
  id,
  label,
  error,
  optional,
  wide,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  optional?: boolean;
  /** Spans both columns of the form grid. */
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={`svc-field${wide ? " svc-field--wide" : ""}`} data-invalid={error ? "true" : undefined}>
      <label htmlFor={id}>
        {label}
        {optional ? <span className="svc-field__optional"> (facultatif)</span> : null}
      </label>
      {children}
      {error ? (
        <p className="svc-field__error" id={`${id}-error`}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** aria attributes of a field that may carry an error. */
export function invalidProps(id: string, error?: string) {
  return error ? { "aria-invalid": true as const, "aria-describedby": `${id}-error` } : {};
}

/** After a refused submission, the cursor goes to the first field to correct. */
export function useFocusFirstError(form: React.RefObject<HTMLFormElement | null>, errors: Record<string, string>) {
  useEffect(() => {
    if (Object.keys(errors).length === 0) return;
    form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [form, errors]);
}

/** Brings the success card (shorter than the form it replaces) into view. */
export function useRevealOnSuccess(target: React.RefObject<HTMLElement | null>, status: string) {
  useEffect(() => {
    if (status !== "success" || !target.current) return;
    const box = target.current.getBoundingClientRect();
    if (box.top < 0 || box.top > window.innerHeight * 0.6) {
      target.current.scrollIntoView({ block: "start", behavior: "smooth" });
    }
  }, [target, status]);
}

/**
 * False until React runs in the page. A form's submit button stays disabled
 * until then: submitted earlier, the browser would send the fields itself, as
 * a plain request, instead of the page's own handler.
 */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}
