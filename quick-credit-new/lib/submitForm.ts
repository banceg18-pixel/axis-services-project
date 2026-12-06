// Service d'envoi de formulaire configurable.
//
// L'application est un front pur : par défaut l'envoi est simulé (succès après un
// court délai) afin que les états de l'interface (envoi → confirmation) puissent
// être testés de bout en bout. Pour brancher un vrai back-end, définir
// NEXT_PUBLIC_FORM_ENDPOINT (un endpoint HTTP acceptant un POST JSON) — sans avoir
// à toucher aux composants de formulaire.

export type SubmitKind = "contact" | "newsletter" | "financing";

export type SubmitResult = { ok: boolean; message: string };

export async function submitForm(
  kind: SubmitKind,
  payload: Record<string, unknown>
): Promise<SubmitResult> {
  const endpoint = process.env.NEXT_PUBLIC_FORM_ENDPOINT;

  if (endpoint) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, ...payload }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return { ok: true, message: "Merci — votre demande a bien été reçue." };
    } catch {
      return {
        ok: false,
        message:
          "Une erreur est survenue. Merci de réessayer ou de nous écrire directement.",
      };
    }
  }

  // Aucun endpoint configuré : on simule un envoi réussi (clairement documenté).
  await new Promise((r) => setTimeout(r, 900));
  const message =
    kind === "newsletter"
      ? "Inscription confirmée. Merci de rejoindre nos actualités."
      : kind === "financing"
      ? "Merci — votre demande de financement a bien été reçue. Un conseiller vous recontacte sous 24 h."
      : "Merci — votre message a bien été reçu. Nous revenons vers vous rapidement.";
  return { ok: true, message };
}
