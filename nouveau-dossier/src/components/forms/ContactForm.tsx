"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { SvcField, invalidProps, useFocusFirstError, useHydrated, useRevealOnSuccess } from "./SvcField";
import { useFormPost } from "./useFormPost";

const SUBJECTS = [
  { value: "achat", label: "Acheter de l'or ou de l'argent" },
  { value: "vente", label: "Vendre un objet précieux" },
  { value: "estimation", label: "Demander une estimation" },
  { value: "vente-aux-encheres", label: "Vente aux enchères" },
  { value: "rendez-vous", label: "Prendre rendez-vous" },
  { value: "autre", label: "Autre question" },
];

const IDLE = { status: "idle" as const, message: null, errors: {}, data: null };

/** The contact page's message form (POST /api/contact/), in a card. */
export default function ContactForm() {
  const { state, submit, setState } = useFormPost<{ reference: string }>("/api/contact/");
  const [consentError, setConsentError] = useState<string | undefined>(undefined);
  const form = useRef<HTMLFormElement>(null);
  useFocusFirstError(form, state.errors);
  const done = useRef<HTMLDivElement>(null);
  useRevealOnSuccess(done, state.status);
  const errors: Record<string, string | undefined> = state.errors;
  const hydrated = useHydrated();

  if (state.status === "success") {
    return (
      <div ref={done} className="svc-card svc-success" role="status">
        <span className="svc-success__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="28" height="28">
            <path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <h2 className="svc-success__title">Message envoyé</h2>
        <p>{state.message}</p>
        {state.data?.reference ? (
          <p className="svc-success__ref">
            Référence de votre demande : <strong>{state.data.reference}</strong>
          </p>
        ) : null}
        <button type="button" className="svc-btn svc-btn--ghost" onClick={() => setState(IDLE)}>
          Envoyer une autre demande
        </button>
      </div>
    );
  }

  return (
    <div className="svc-card svc-form-card">
      <h2 className="svc-form-card__title">Envoyez-nous un message</h2>
      <p className="svc-form-card__intro">
        Décrivez votre demande : nous vous répondons par e-mail ou par téléphone.
      </p>
      <form
        ref={form}
        className="svc-form"
        method="post"
        noValidate
        onSubmit={(event) => {
          const consent = event.currentTarget.elements.namedItem("consent") as HTMLInputElement | null;
          if (!consent?.checked) {
            event.preventDefault();
            setConsentError("Merci de cocher cette case pour que nous puissions traiter votre demande.");
            consent?.focus();
            return;
          }
          setConsentError(undefined);
          void submit(event);
        }}
      >
        {/* Honeypot: invisible to people, filled by bots (see server/http.ts). */}
        <input type="text" name="website" tabIndex={-1} autoComplete="off" hidden />

        <div className="svc-form__grid">
          <SvcField id="contact-firstName" label="Prénom" error={errors.firstName}>
            <input id="contact-firstName" name="firstName" autoComplete="given-name" {...invalidProps("contact-firstName", errors.firstName)} />
          </SvcField>
          <SvcField id="contact-lastName" label="Nom" error={errors.lastName}>
            <input id="contact-lastName" name="lastName" autoComplete="family-name" {...invalidProps("contact-lastName", errors.lastName)} />
          </SvcField>
          <SvcField id="contact-email" label="Adresse e-mail" error={errors.email}>
            <input id="contact-email" name="email" type="email" inputMode="email" autoComplete="email" {...invalidProps("contact-email", errors.email)} />
          </SvcField>
          <SvcField id="contact-phone" label="Téléphone" optional error={errors.phone}>
            <input id="contact-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" {...invalidProps("contact-phone", errors.phone)} />
          </SvcField>
          <SvcField id="contact-subject" label="Votre demande concerne" wide>
            <select id="contact-subject" name="subject" defaultValue="autre">
              {SUBJECTS.map((subject) => (
                <option key={subject.value} value={subject.value}>
                  {subject.label}
                </option>
              ))}
            </select>
          </SvcField>
          <SvcField id="contact-message" label="Votre message" wide error={errors.message}>
            <textarea id="contact-message" name="message" rows={6} {...invalidProps("contact-message", errors.message)} />
          </SvcField>
        </div>

        <div className="svc-check" data-invalid={consentError ? "true" : undefined}>
          <input
            id="contact-consent"
            name="consent"
            type="checkbox"
            onChange={(event) => event.target.checked && setConsentError(undefined)}
            {...invalidProps("contact-consent", consentError)}
          />
          <label htmlFor="contact-consent">
            J&rsquo;accepte que mes données soient utilisées pour traiter ma demande (
            <Link href="/politique-de-confidentialite/">politique de confidentialité</Link>).
          </label>
          {consentError ? (
            <p className="svc-field__error" id="contact-consent-error">
              {consentError}
            </p>
          ) : null}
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
            "Envoyer ma demande"
          )}
        </button>
      </form>
    </div>
  );
}
