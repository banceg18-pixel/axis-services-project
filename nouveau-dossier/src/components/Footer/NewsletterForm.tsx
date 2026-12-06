"use client";

import { useState } from "react";

type Status = "idle" | "loading" | "success" | "error";

export default function NewsletterForm() {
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
        body: JSON.stringify({ email, source: "footer" }),
      });
      const body = await response.json().catch(() => ({}));

      if (!response.ok) {
        setStatus("error");
        setMessage(body?.error?.details?.email ?? body?.error?.message ?? "Inscription impossible.");
        return;
      }

      form.reset();
      setStatus("success");
      setMessage(body?.message ?? "Merci de votre inscription!");
    } catch {
      setStatus("error");
      setMessage("Le serveur est injoignable. Réessayez dans quelques instants.");
    }
  }

  return (
    <div className="lazyblock-formulier wp-block-lazyblock-formulier">
      <form className="js-form form-footer-inline" onSubmit={submit} noValidate>
        {status === "loading" && <div className="loader" />}
        <p className="footer__subscribe--title">Vous voulez être le premier à le savoir ? </p>
        {status === "success" ? (
          <p className="footer__subscribe--succes text--wit">{message}</p>
        ) : (
          <>
            <div className="form-group label-inside">
              <button
                type="submit"
                className="button button--primary gico--square gico-chevron-right"
                aria-label="S'inscrire"
                disabled={status === "loading"}
              />
              {/* Safari's autofill can add a `style` attribute to this field
                before React hydrates it: not a real mismatch. */}
            <input
              type="email"
              name="email"
              autoComplete="email"
              placeholder="Adresse email"
              required
              suppressHydrationWarning
            />
            </div>
            {status === "error" && message ? (
              <p className="footer__subscribe--sub text--wit" role="alert">
                {message}
              </p>
            ) : (
              <p className="footer__subscribe--sub">
                Actualités, conseils et promotions sur l&rsquo;or, l&rsquo;argent et les bijoux
                directement dans votre boîte mail.
              </p>
            )}
          </>
        )}
      </form>
    </div>
  );
}
