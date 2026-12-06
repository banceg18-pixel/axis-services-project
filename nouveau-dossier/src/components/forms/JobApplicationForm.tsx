"use client";

import { useRef } from "react";
import { SvcField, invalidProps, useFocusFirstError, useHydrated, useRevealOnSuccess } from "./SvcField";
import { useFormPost } from "./useFormPost";

const IDLE = { status: "idle" as const, message: null, errors: {}, data: null };

/** Application to an offer (jobSlug set) or a spontaneous one (jobSlug null), in a card. */
export default function JobApplicationForm({
  jobSlug,
  title,
  intro,
}: {
  jobSlug: string | null;
  title: string;
  intro?: string;
}) {
  const { state, submit, setState } = useFormPost<{ application: { reference: string } }>("/api/applications/");
  const form = useRef<HTMLFormElement>(null);
  useFocusFirstError(form, state.errors);
  const done = useRef<HTMLDivElement>(null);
  useRevealOnSuccess(done, state.status);
  const errors: Record<string, string | undefined> = state.errors;
  const hydrated = useHydrated();

  if (state.status === "success" && state.data) {
    return (
      <div ref={done} className="svc-card svc-success" role="status">
        <span className="svc-success__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="28" height="28">
            <path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <h2 className="svc-success__title">Candidature envoyée</h2>
        <p>{state.message}</p>
        <p className="svc-success__ref">
          Référence : <strong>{state.data.application.reference}</strong>
        </p>
        <button type="button" className="svc-btn svc-btn--ghost" onClick={() => setState(IDLE)}>
          Envoyer une autre candidature
        </button>
      </div>
    );
  }

  return (
    <div className="svc-card svc-form-card">
      <h2 className="svc-form-card__title">{title}</h2>
      {intro ? <p className="svc-form-card__intro">{intro}</p> : null}
      <form ref={form} className="svc-form" method="post" onSubmit={(event) => submit(event, { jobSlug })} noValidate>
        {/* Honeypot: invisible to people, filled by bots (see server/http.ts). */}
        <input type="text" name="website" tabIndex={-1} autoComplete="off" hidden />

        <div className="svc-form__grid">
          <SvcField id="job-firstName" label="Prénom" error={errors.firstName}>
            <input id="job-firstName" name="firstName" autoComplete="given-name" {...invalidProps("job-firstName", errors.firstName)} />
          </SvcField>
          <SvcField id="job-lastName" label="Nom" error={errors.lastName}>
            <input id="job-lastName" name="lastName" autoComplete="family-name" {...invalidProps("job-lastName", errors.lastName)} />
          </SvcField>
          <SvcField id="job-email" label="Adresse e-mail" error={errors.email}>
            <input id="job-email" name="email" type="email" inputMode="email" autoComplete="email" {...invalidProps("job-email", errors.email)} />
          </SvcField>
          <SvcField id="job-phone" label="Téléphone" optional error={errors.phone}>
            <input id="job-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" {...invalidProps("job-phone", errors.phone)} />
          </SvcField>
          <SvcField id="job-message" label="Votre message" wide error={errors.message}>
            <textarea
              id="job-message"
              name="message"
              rows={6}
              placeholder="Présentez-vous en quelques lignes : votre parcours, le poste qui vous intéresse…"
              {...invalidProps("job-message", errors.message)}
            />
          </SvcField>
        </div>

        {state.status === "error" && state.message ? (
          <p className="svc-alert" role="alert">
            {state.message}
          </p>
        ) : null}

        <button className="svc-btn svc-btn--primary svc-form__submit" type="submit" disabled={!hydrated || state.status === "loading"}>
          {state.status === "loading" ? (
            <>
              <span className="svc-spinner" aria-hidden="true" />
              Envoi en cours…
            </>
          ) : (
            "Envoyer ma candidature"
          )}
        </button>
      </form>
    </div>
  );
}
