import { badRequest, handler, json, readJson, Validator, validationResponse } from "@/server/http";
import { getQuote, metalFromSlug } from "@/server/prices";
import { insert, newReference } from "@/server/store";
import { isWordPressConfigured, wpAuth, wpForm } from "@/server/wp";

export const dynamic = "force-dynamic";

const MATERIALS = ["or", "argent", "platine", "palladium"] as const;
const KINDS = ["bijoux", "lingot", "pieces", "montre", "couverts", "dentaire", "autre"] as const;

/**
 * Purity per karat, as used by the buy-back desks: the payout is based on the
 * fine-metal content of the item, not on its gross weight.
 */
const KARAT_PURITY: Record<string, number> = {
  "24": 0.999,
  "22": 0.916,
  "21": 0.875,
  "18": 0.75,
  "14": 0.585,
  "9": 0.375,
  "925": 0.925, // sterling silver
  "800": 0.8,
  "950": 0.95, // platinum
};

/** Buy-back margin applied to the spot price, by metal. */
const BUY_BACK_RATE: Record<string, number> = {
  or: 0.93,
  argent: 0.88,
  platine: 0.9,
  palladium: 0.9,
};

export interface EstimationRequest {
  id: string;
  reference: string;
  createdAt: string;
  material: string;
  kind: string;
  karat: string | null;
  weightGrams: number;
  estimate: { low: number; high: number; currency: string; spotPerGram: number };
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  phone: string | null;
  notes: string | null;
}

/**
 * POST /api/estimations — the “Estimation gratuite” form. Returns an indicative
 * range computed from the live metal quote; the definitive offer is still made
 * in branch, exactly as on the source site.
 */
export const POST = handler(async (request: Request) => {
  const payload = await readJson(request);
  const validator = new Validator(payload);

  if (validator.honeypot()) return badRequest("Requête refusée.");

  const material = validator.oneOf("material", MATERIALS, "or");
  const kind = validator.oneOf("kind", KINDS, "bijoux");
  const karat = validator.string("karat", { max: 5 });
  const weightRaw = payload.weightGrams ?? payload.weight;
  const weightGrams = Number(weightRaw);
  const firstName = validator.string("firstName", { max: 80 });
  const lastName = validator.string("lastName", { max: 80 });
  const email = validator.email("email", { required: false });
  const phone = validator.string("phone", { max: 40 });
  const notes = validator.string("notes", { max: 2000 });

  try {
    validator.throwIfInvalid();
  } catch (error) {
    return validationResponse(error) ?? badRequest("Formulaire invalide.");
  }

  if (!Number.isFinite(weightGrams) || weightGrams <= 0 || weightGrams > 100_000) {
    return badRequest("Poids invalide.", {
      weightGrams: "Indiquez un poids en grammes, entre 0 et 100 000.",
    });
  }

  const code = metalFromSlug(material);
  const quote = code ? await getQuote(code) : null;
  if (!quote) return badRequest("Cotation indisponible pour ce métal.");

  const purity = karat && KARAT_PURITY[karat] ? KARAT_PURITY[karat] : material === "or" ? 0.585 : 0.925;
  const rate = BUY_BACK_RATE[material] ?? 0.9;
  const fineValue = quote.pricePerGram * purity * weightGrams;
  const mid = fineValue * rate;
  const round2 = (n: number) => Math.round(n * 100) / 100;

  const estimate = {
    low: round2(mid * 0.95),
    high: round2(mid * 1.05),
    currency: "EUR",
    spotPerGram: quote.pricePerGram,
  };

  // WordPress configured: the request becomes a post under wp-admin ▸
  // Estimations, with the computed range attached for follow-up.
  let reference: string;
  if (isWordPressConfigured()) {
    const result = await wpAuth<{ meta: { mj_reference: string } }>("/mj/v1/estimations", {
      ...wpForm({
        mj_material: material,
        mj_kind: kind,
        mj_karat: karat,
        mj_weight: round2(weightGrams),
        mj_email: email,
        mj_low: estimate.low,
        mj_high: estimate.high,
        mj_status: "new",
      }),
    });
    reference = result.ok && result.data ? result.data.meta.mj_reference : newReference("EST");
    if (!result.ok) {
      await insert<EstimationRequest>("estimations", {
        id: "",
        reference,
        createdAt: new Date().toISOString(),
        material,
        kind,
        karat,
        weightGrams: round2(weightGrams),
        estimate,
        firstName,
        lastName,
        email,
        phone,
        notes,
      });
    }
  } else {
    const record = await insert<EstimationRequest>("estimations", {
      id: "",
      reference: newReference("EST"),
      createdAt: new Date().toISOString(),
      material,
      kind,
      karat,
      weightGrams: round2(weightGrams),
      estimate,
      firstName,
      lastName,
      email,
      phone,
      notes,
    });
    reference = record.reference;
  }

  return json(
    {
      reference,
      estimate,
      purity,
      disclaimer:
        "Estimation indicative basée sur le cours du jour. L'offre définitive est établie gratuitement en bureau, après expertise.",
    },
    { status: 201 }
  );
});
