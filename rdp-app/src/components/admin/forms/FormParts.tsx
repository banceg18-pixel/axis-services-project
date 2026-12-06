"use client";

import { startTransition, useActionState, type FormEvent, type ReactNode } from "react";
import { Notice } from "@/components/ui/Notice";
import type { ActionState } from "@/server/admin/catalog-actions";

export const initialActionState: ActionState = { status: "idle" };

/**
 * Submits a form to a Server Action without React's automatic form reset,
 * so the admin keeps what they typed when validation fails.
 */
export function useActionForm(action: (prev: ActionState, form: FormData) => Promise<ActionState>) {
  const [state, dispatch, pending] = useActionState(action, initialActionState);
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    startTransition(() => dispatch(form));
  };
  return { state, onSubmit, pending, errors: state.errors ?? {} };
}

/** Success / error message returned by a Server Action. */
export function FormFeedback({ state }: { state: ActionState }) {
  if (state.status === "idle" || !state.message) return null;
  return <Notice tone={state.status === "success" ? "success" : "danger"}>{state.message}</Notice>;
}

/** Titled group of fields inside an admin form. */
export function FormSection({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-4 border-[0.5px] border-line bg-white p-6">
      <legend className="sr-only">{title}</legend>
      <div className="flex flex-col gap-1">
        <h2 className="type-title text-ink">{title}</h2>
        {description && <p className="type-body text-subtle">{description}</p>}
      </div>
      {children}
    </fieldset>
  );
}

export function FieldGrid({ children, columns = 2 }: { children: ReactNode; columns?: 2 | 3 | 4 }) {
  const cols = { 2: "md:grid-cols-2", 3: "md:grid-cols-3", 4: "md:grid-cols-4" }[columns];
  return <div className={`grid grid-cols-1 gap-4 ${cols}`}>{children}</div>;
}
