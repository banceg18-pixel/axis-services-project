"use client";

import { useState } from "react";

type Status = "idle" | "loading" | "success" | "error";

/**
 * A standalone, more visible newsletter call-to-action than the small footer
 * form (same /api/newsletter/ endpoint) — meant to sit at the bottom of the
 * actualités list and on the home page, next to the latest posts, so a
 * visitor who wants to hear about new actualités can subscribe right there.
 */
export default function NewsletterSection() {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const email = String(new FormData(form).get("email") ?? "");
    setStatus("loading");
    setMessage(null);

    try {
      const response = await fetch("/api/newsletter/", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, source: "actualites" }),
      });
      const body = await response.json().catch(() => ({}));

      if (!response.ok) {
        setStatus("error");
        setMessage(body?.error?.details?.email ?? body?.error?.message ?? "Inscription impossible.");
        return;
      }

      form.reset();
      setStatus("success");
      setMessage(body?.message ?? "Merci ! Vous recevrez nos prochaines actualités par e-mail.");
    } catch {
      setStatus("error");
      setMessage("Le serveur est injoignable. Réessayez dans quelques instants.");
    }
  }

  return (
    <section className="newsletter-section">
      <div className="container">
        <div className="newsletter-section__box">
          <div className="newsletter-section__text">
            <h2>Ne manquez aucune actualité</h2>
            <p>
              Inscrivez-vous : dès qu&rsquo;une nouvelle actualité est publiée, vous en êtes informé&nbsp;par e-mail.
            </p>
          </div>
          {status === "success" ? (
            <p className="newsletter-section__success" role="status">
              {message}
            </p>
          ) : (
            <form className="newsletter-section__form" method="post" onSubmit={submit} noValidate>
              <label className="visually-hidden" htmlFor="newsletter-section-email">
                Adresse e-mail
              </label>
              <input
                id="newsletter-section-email"
                type="email"
                name="email"
                autoComplete="email"
                placeholder="Votre adresse e-mail"
                required
              />
              <button type="submit" className="shop-button" disabled={status === "loading"}>
                {status === "loading" ? "Inscription…" : "S'abonner"}
              </button>
            </form>
          )}
          {status === "error" && message ? (
            <p className="newsletter-section__error" role="alert">
              {message}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
