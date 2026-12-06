"use client";

import { useState } from "react";

export default function UnsubscribeButton({ email, token }: { email: string; token: string }) {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");

  async function unsubscribe() {
    setState("loading");
    try {
      const response = await fetch("/api/newsletter/", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, token, action: "unsubscribe" }),
      });
      setState(response.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <p role="status">
        C&rsquo;est fait : <strong>{email}</strong> ne recevra plus notre newsletter.
      </p>
    );
  }
  return (
    <>
      <p>
        Vous ne souhaitez plus recevoir nos actualités à l&rsquo;adresse <strong>{email}</strong>&nbsp;?
      </p>
      {state === "error" ? (
        <p className="svc-alert" role="alert">
          La désinscription n&rsquo;a pas abouti. Réessayez dans un instant.
        </p>
      ) : null}
      <button type="button" className="svc-btn svc-btn--primary" onClick={unsubscribe} disabled={state === "loading"}>
        {state === "loading" ? "Désinscription…" : "Confirmer la désinscription"}
      </button>
    </>
  );
}
