"use client";

import { useState } from "react";

export interface FormState<T> {
  status: "idle" | "loading" | "success" | "error";
  message: string | null;
  errors: Record<string, string>;
  data: T | null;
}

/**
 * Submits a <form> to one of the backend endpoints and maps the API's error
 * envelope ({ error: { message, details } }) onto per-field messages.
 */
export function useFormPost<T>(endpoint: string) {
  const [state, setState] = useState<FormState<T>>({
    status: "idle",
    message: null,
    errors: {},
    data: null,
  });

  async function submit(
    event: React.FormEvent<HTMLFormElement>,
    extra: Record<string, unknown> = {}
  ) {
    event.preventDefault();
    const form = event.currentTarget;
    setState({ status: "loading", message: null, errors: {}, data: null });

    const payload = { ...Object.fromEntries(new FormData(form).entries()), ...extra };

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await response.json().catch(() => ({}));

      if (!response.ok) {
        setState({
          status: "error",
          message: body?.error?.message ?? "Le formulaire n'a pas pu être envoyé.",
          errors: body?.error?.details ?? {},
          data: null,
        });
        return;
      }

      form.reset();
      setState({
        status: "success",
        message: body?.message ?? "Merci, votre demande a bien été enregistrée.",
        errors: {},
        data: body as T,
      });
    } catch {
      setState({
        status: "error",
        message: "Le serveur est injoignable. Réessayez dans quelques instants.",
        errors: {},
        data: null,
      });
    }
  }

  return { state, submit, setState };
}
