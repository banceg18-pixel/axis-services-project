import { badRequest, handler, json, readJson, Validator, validationResponse } from "@/server/http";
import { addPending, getSubscriber, isValidToken, sendConfirmation, setStatus } from "@/server/newsletter";

export const dynamic = "force-dynamic";

export type { Subscriber } from "@/server/newsletter";

/**
 * POST /api/newsletter — double opt-in: the address is recorded as pending and
 * receives an e-mail whose link confirms it (/newsletter/confirmer/). Only
 * confirmed addresses receive the actualités (server/newsletter.ts).
 */
export const POST = handler(async (request: Request) => {
  const payload = await readJson(request);
  const validator = new Validator(payload);

  if (validator.honeypot()) return badRequest("Requête refusée.");

  const email = validator.email("email");
  const source = validator.string("source", { max: 120 }) ?? "footer";

  try {
    validator.throwIfInvalid();
  } catch (error) {
    return validationResponse(error) ?? badRequest("Adresse e-mail invalide.");
  }

  const existing = await getSubscriber(email as string);
  if (existing?.status === "confirmed") {
    return json({
      status: "already_subscribed",
      message: "Cette adresse est déjà inscrite à notre newsletter.",
      confirmationUrl: "/newsletter/confirmee/",
    });
  }

  await addPending(email as string, source);
  const mail = await sendConfirmation(email as string, new URL(request.url).origin).catch((error: unknown) => {
    console.error("[newsletter] e-mail de confirmation non envoyé", error);
    return { sent: false, reason: "erreur d'envoi" };
  });

  return json(
    {
      status: "pending",
      message: mail.sent
        ? `Merci ! Confirmez votre inscription grâce à l’e-mail que nous venons d’envoyer à ${email}.`
        : "Merci de votre inscription ! Elle sera confirmée prochainement.",
      emailSent: mail.sent,
      confirmationUrl: "/newsletter/confirmee/",
    },
    { status: 201 }
  );
});

/**
 * PATCH /api/newsletter — { email, token, action: "confirm" | "unsubscribe" }.
 * The token is the one of the links sent by e-mail: nobody can confirm or
 * unsubscribe an address without having received its e-mail.
 */
export const PATCH = handler(async (request: Request) => {
  const payload = await readJson(request);
  const validator = new Validator(payload);
  const email = validator.email("email");
  const token = validator.string("token", { max: 64 });
  const action = validator.oneOf("action", ["confirm", "unsubscribe"] as const, "confirm");

  try {
    validator.throwIfInvalid();
  } catch (error) {
    return validationResponse(error) ?? badRequest("Adresse e-mail invalide.");
  }
  if (!isValidToken(email as string, token)) return badRequest("Lien invalide ou expiré.");

  const status = action === "confirm" ? "confirmed" : "unsubscribed";
  if (!(await setStatus(email as string, status))) return badRequest("Cette adresse n'est pas inscrite.");

  return json({
    status,
    message: action === "confirm" ? "Votre inscription est confirmée." : "Vous êtes désinscrit de notre newsletter.",
  });
});
