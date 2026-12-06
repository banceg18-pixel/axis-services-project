import { getJobOfferBySlug } from "@/server/data";
import { badRequest, handler, json, readJson, Validator, validationResponse } from "@/server/http";
import { insert, newReference } from "@/server/store";
import { isWordPressConfigured, wpAuth, wpForm } from "@/server/wp";

export const dynamic = "force-dynamic";

export interface JobApplication {
  id: string;
  reference: string;
  createdAt: string;
  /** Slug of the offer, or null for a spontaneous application. */
  jobSlug: string | null;
  jobTitle: string | null;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  message: string;
}

/** POST /api/applications — an application to an offer, or a spontaneous one. */
export const POST = handler(async (request: Request) => {
  const payload = await readJson(request);
  const validator = new Validator(payload);

  if (validator.honeypot()) return badRequest("Requête refusée.");

  const jobSlug = validator.string("jobSlug", { max: 120 });
  const firstName = validator.string("firstName", { required: true, max: 80 });
  const lastName = validator.string("lastName", { required: true, max: 80 });
  const email = validator.email("email");
  const phone = validator.string("phone", { max: 40 });
  const message = validator.string("message", { required: true, max: 4000 });

  try {
    validator.throwIfInvalid();
  } catch (error) {
    return validationResponse(error) ?? badRequest("Formulaire invalide.");
  }

  const job = jobSlug ? await getJobOfferBySlug(jobSlug) : null;
  if (jobSlug && !job) return badRequest("Offre inconnue.", { jobSlug: "Offre inconnue." });

  if (isWordPressConfigured()) {
    const result = await wpAuth<{ meta: { mj_reference: string } }>("/mj/v1/applications", {
      ...wpForm({
        mj_job_slug: job?.slug ?? "",
        mj_job_title: job?.title ?? "",
        mj_first_name: firstName as string,
        mj_last_name: lastName as string,
        mj_email: email as string,
        mj_phone: phone,
        mj_message: message as string,
        mj_status: "new",
      }),
    });
    if (result.ok && result.data) {
      return json(
        {
          application: { reference: result.data.meta.mj_reference },
          message: "Votre candidature a bien été enregistrée.",
        },
        { status: 201 }
      );
    }
  }

  const application = await insert<JobApplication>("applications", {
    id: "",
    reference: newReference("CAND"),
    createdAt: new Date().toISOString(),
    jobSlug: job?.slug ?? null,
    jobTitle: job?.title ?? null,
    firstName: firstName as string,
    lastName: lastName as string,
    email: email as string,
    phone,
    message: message as string,
  });

  return json({ application, message: "Votre candidature a bien été enregistrée." }, { status: 201 });
});
