import { badRequest, handler, json, readJson, Validator, validationResponse } from "@/server/http";
import { getLocationById } from "@/server/locations";
import { insert, newReference } from "@/server/store";
import { isWordPressConfigured, wpAuth, wpForm } from "@/server/wp";
import { isMailerConfigured, sendContactNotification } from "@/server/mailer";

export const dynamic = "force-dynamic";

const SUBJECTS = [
  "achat",
  "vente",
  "estimation",
  "vente-aux-encheres",
  "rendez-vous",
  "autre",
] as const;

export interface ContactMessage {
  id: string;
  reference: string;
  createdAt: string;
  subject: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  locationId: string | null;
  message: string;
  consent: boolean;
}

/** POST /api/contact — the “Service et contact” form. */
export const POST = handler(async (request: Request) => {
  const payload = await readJson(request);
  const validator = new Validator(payload);

  if (validator.honeypot()) return badRequest("Requête refusée.");

  const firstName = validator.string("firstName", { required: true, max: 80 });
  const lastName = validator.string("lastName", { required: true, max: 80 });
  const email = validator.email("email");
  const phone = validator.string("phone", { max: 40 });
  const message = validator.string("message", { required: true, min: 10, max: 5000 });
  const subject = validator.oneOf("subject", SUBJECTS, "autre");
  const locationId = validator.string("locationId", { max: 20 });

  try {
    validator.throwIfInvalid();
  } catch (error) {
    return validationResponse(error) ?? badRequest("Formulaire invalide.");
  }

  if (locationId && !getLocationById(locationId)) {
    return badRequest("Bureau inconnu.", { locationId: "Bureau inconnu." });
  }

  // WordPress configured: the message becomes a post under wp-admin ▸ Messages,
  // exactly like every other visitor request. Falls back to the local store
  // (data/runtime/) only when WordPress can't be reached.
  if (isWordPressConfigured()) {
    const result = await wpAuth<{ meta: { mj_reference: string } }>("/mj/v1/messages", {
      ...wpForm({
        mj_first_name: firstName as string,
        mj_last_name: lastName as string,
        mj_email: email as string,
        mj_phone: phone,
        mj_subject: subject,
        mj_message: message as string,
        mj_status: "new",
      }),
    });
    if (result.ok && result.data) {
      return json(
        {
          reference: result.data.meta.mj_reference,
          message:
            "Merci, votre message a bien été enregistré. Notre service clientèle vous répond sous 1 jour ouvrable.",
        },
        { status: 201 }
      );
    }
  }

  const record = await insert<ContactMessage>("contact-messages", {
    id: "",
    reference: newReference("MSG"),
    createdAt: new Date().toISOString(),
    subject,
    firstName: firstName as string,
    lastName: lastName as string,
    email: email as string,
    phone,
    locationId,
    message: message as string,
    consent: validator.boolean("consent"),
  });

  if (isMailerConfigured()) {
    sendContactNotification(record).catch((err) =>
      console.error("[mailer] Error sending contact notification:", err)
    );
  }

  return json(
    {
      reference: record.reference,
      message:
        "Merci, votre message a bien été enregistré. Notre service clientèle vous répond sous 1 jour ouvrable.",
    },
    { status: 201 }
  );
});
