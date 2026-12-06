// Service d'envoi configurable. Front pur : par défaut l'envoi est simulé (succès
// après un court délai). Définir NEXT_PUBLIC_FORM_ENDPOINT pour poster vers un back-end.

export type SubmitKind = "contact" | "newsletter" | "demande";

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
      return { ok: true, message: "C'est envoyé — nous avons bien reçu votre demande." };
    } catch {
      return {
        ok: false,
        message: "Oups, une erreur est survenue. Réessayez ou écrivez-nous directement.",
      };
    }
  }

  await new Promise((r) => setTimeout(r, 900));
  const message =
    kind === "newsletter"
      ? "Inscription confirmée. À très vite dans votre boîte mail !"
      : kind === "demande"
      ? "Votre demande est enregistrée. Vous recevez un e-mail de confirmation et une réponse rapide de notre équipe."
      : "Message envoyé — nous revenons vers vous très vite.";
  return { ok: true, message };
}
