"use client";

import { useState } from "react";
import { useFormPost } from "./useFormPost";

const MATERIALS = [
  { value: "or", label: "Or" },
  { value: "argent", label: "Argent" },
  { value: "platine", label: "Platine" },
  { value: "palladium", label: "Palladium" },
];

const KINDS = [
  { value: "bijoux", label: "Bijoux" },
  { value: "lingot", label: "Lingot" },
  { value: "pieces", label: "Pièces de monnaie" },
  { value: "montre", label: "Montre" },
  { value: "couverts", label: "Couverts / objets" },
  { value: "dentaire", label: "Or dentaire" },
  { value: "autre", label: "Autre" },
];

const PURITIES: Record<string, { value: string; label: string }[]> = {
  or: [
    { value: "24", label: "24 carats (999)" },
    { value: "22", label: "22 carats (916)" },
    { value: "21", label: "21 carats (875)" },
    { value: "18", label: "18 carats (750)" },
    { value: "14", label: "14 carats (585)" },
    { value: "9", label: "9 carats (375)" },
  ],
  argent: [
    { value: "925", label: "Argent 925 (sterling)" },
    { value: "800", label: "Argent 800" },
  ],
  platine: [{ value: "950", label: "Platine 950" }],
  palladium: [{ value: "950", label: "Palladium 950" }],
};

const EURO = new Intl.NumberFormat("fr-BE", { style: "currency", currency: "EUR" });

export default function EstimationForm() {
  const { state, submit } = useFormPost<{
    estimate: { low: number; high: number };
    reference: string;
    disclaimer: string;
  }>("/api/estimations");
  const [material, setMaterial] = useState("or");

  return (
    <section className="glb-formulier padding formulier">
      <div className="container">
        <h2>Estimez la valeur de vos objets</h2>
        <p>
          Indiquez le métal, la pureté et le poids : nous calculons une fourchette indicative au
          cours du jour. L&rsquo;estimation définitive reste gratuite et se fait en bureau.
        </p>

        {state.status === "success" && state.data ? (
          <div className="shop-note">
            <p>
              Valeur de rachat indicative :{" "}
              <strong>
                {EURO.format(state.data.estimate.low)} – {EURO.format(state.data.estimate.high)}
              </strong>
            </p>
            <p>
              Référence : <strong>{state.data.reference}</strong>
            </p>
            <p>{state.data.disclaimer}</p>
          </div>
        ) : null}

        <form className="shop-form" onSubmit={submit} noValidate>
          <input type="text" name="website" tabIndex={-1} autoComplete="off" hidden />

          <div className="shop-row">
            <div className="shop-field">
              <label htmlFor="est-material">Métal</label>
              <select
                id="est-material"
                name="material"
                value={material}
                onChange={(event) => setMaterial(event.target.value)}
              >
                {MATERIALS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="shop-field">
              <label htmlFor="est-karat">Pureté</label>
              <select id="est-karat" name="karat" defaultValue={PURITIES[material][0].value}>
                {PURITIES[material].map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="shop-field">
              <label htmlFor="est-kind">Type d&rsquo;objet</label>
              <select id="est-kind" name="kind" defaultValue="bijoux">
                {KINDS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="shop-field" data-invalid={Boolean(state.errors.weightGrams)}>
              <label htmlFor="est-weight">Poids total (grammes)</label>
              <input
                id="est-weight"
                name="weightGrams"
                type="number"
                min={0.1}
                step={0.1}
                required
              />
              {state.errors.weightGrams ? <small>{state.errors.weightGrams}</small> : null}
            </div>
          </div>

          <div className="shop-row">
            <div className="shop-field">
              <label htmlFor="est-firstName">Prénom (facultatif)</label>
              <input id="est-firstName" name="firstName" autoComplete="given-name" />
            </div>
            <div className="shop-field" data-invalid={Boolean(state.errors.email)}>
              <label htmlFor="est-email">Adresse e-mail (facultatif)</label>
              <input id="est-email" name="email" type="email" autoComplete="email" />
              {state.errors.email ? <small>{state.errors.email}</small> : null}
            </div>
          </div>

          {state.status === "error" && state.message ? (
            <p className="shop-feedback" data-tone="error">
              {state.message}
            </p>
          ) : null}

          <button className="shop-button" type="submit" disabled={state.status === "loading"}>
            {state.status === "loading" ? "Calcul…" : "Estimer mes objets"}
          </button>
        </form>
      </div>
    </section>
  );
}
