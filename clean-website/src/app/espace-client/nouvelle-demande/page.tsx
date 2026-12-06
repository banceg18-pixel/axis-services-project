"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import AdresseAutocomplete from "@/components/AdresseAutocomplete";
import { CheckIcon } from "@/components/Icons";
import { useDemandes, type Adresse } from "@/context/demandes";
import {
  frequences,
  optionsPrestation,
  prestations,
  typesBien,
} from "@/data/catalogue";
import { calculerDevis } from "@/lib/devis";
import { formatDuree, formatPrix } from "@/lib/format";

const creneaux = ["08:00", "09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00", "18:00"];
const accesOptions = [
  "Je serai présent(e)",
  "Clés chez le gardien",
  "Digicode / interphone (préciser)",
  "Autre (préciser dans les notes)",
];

const etapes = ["Logement", "Prestation", "Planning", "Devis & paiement"];

export default function NouvelleDemande() {
  const router = useRouter();
  const { creer } = useDemandes();
  const [etape, setEtape] = useState(0);
  const [paiement, setPaiement] = useState(false);
  const [erreur, setErreur] = useState("");

  const [form, setForm] = useState({
    typeBienId: "appartement",
    adresse: null as Adresse | null,
    surface: "" as string,
    pieces: "" as string,
    prestationId: "menage-regulier",
    optionIds: [] as string[],
    frequenceId: "ponctuel",
    date: "",
    heure: "",
    acces: accesOptions[0],
    notes: "",
  });

  const devis = useMemo(
    () =>
      calculerDevis({
        prestationId: form.prestationId,
        typeBienId: form.typeBienId,
        surface: Number(form.surface),
        optionIds: form.optionIds,
        frequenceId: form.frequenceId,
      }),
    [form.prestationId, form.typeBienId, form.surface, form.optionIds, form.frequenceId]
  );

  const aujourdHui = new Date().toISOString().split("T")[0];

  function toggleOption(id: string) {
    setForm((f) => ({
      ...f,
      optionIds: f.optionIds.includes(id) ? f.optionIds.filter((o) => o !== id) : [...f.optionIds, id],
    }));
  }

  function valider(e: number): boolean {
    setErreur("");
    if (e === 0) {
      if (!form.adresse?.lat) return !!setMsg("Sélectionnez une adresse dans la liste.");
      if (!(Number(form.surface) > 0)) return !!setMsg("Indiquez la surface en m².");
      if (!(Number(form.pieces) > 0)) return !!setMsg("Indiquez le nombre de pièces.");
    }
    if (e === 2) {
      if (!form.date) return !!setMsg("Choisissez une date.");
      if (!form.heure) return !!setMsg("Choisissez un créneau horaire.");
    }
    return true;
  }
  function setMsg(m: string) {
    setErreur(m);
    return false;
  }

  function suivant() {
    if (valider(etape)) setEtape((e) => Math.min(e + 1, etapes.length - 1));
  }
  function precedent() {
    setErreur("");
    setEtape((e) => Math.max(e - 1, 0));
  }

  async function payer() {
    if (!form.adresse) return;
    setPaiement(true);
    // Paiement SIMULÉ (séquestre). À remplacer par le PSP (Mangopay/Lemonway…).
    await new Promise((r) => setTimeout(r, 1200));
    const demande = creer({
      typeBienId: form.typeBienId,
      adresse: form.adresse,
      surface: Number(form.surface),
      pieces: Number(form.pieces),
      prestationId: form.prestationId,
      optionIds: form.optionIds,
      frequenceId: form.frequenceId,
      date: form.date,
      heure: form.heure,
      acces: form.acces,
      notes: form.notes,
      montant: devis.total,
      dureeMinutes: devis.dureeMinutes,
    });
    router.push(`/espace-client/demandes/${demande.id}?nouvelle=1`);
  }

  return (
    <section className="container-site py-12 lg:py-16">
      <div className="mx-auto max-w-3xl">
        <p className="eyebrow">Nouvelle demande</p>
        <h1 className="mt-4 text-4xl lg:text-5xl">Réservez votre nettoyage</h1>

        {/* Progression */}
        <div className="mt-8 flex items-center gap-2">
          {etapes.map((label, i) => (
            <div key={label} className="flex flex-1 items-center gap-2">
              <div className="flex flex-col gap-1.5">
                <span className={`text-xs font-semibold ${i <= etape ? "text-ink" : "text-ink/40"}`}>
                  {i + 1}. {label}
                </span>
                <span className={`h-1.5 w-full rounded-full ${i <= etape ? "bg-periwinkle" : "bg-ink/10"}`} />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-card bg-white p-7 shadow-[0_24px_60px_-40px_rgba(13,21,38,0.4)] lg:p-9">
          {/* Étape 1 : Logement */}
          {etape === 0 && (
            <div className="space-y-6">
              <div>
                <span className="label-champ">Type de bien</span>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {typesBien.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, typeBienId: t.id }))}
                      className={`rounded-2xl border px-3 py-3 text-sm font-medium transition-colors ${
                        form.typeBienId === t.id ? "border-ink bg-ink text-cream" : "border-ink/12 hover:bg-beige"
                      }`}
                    >
                      {t.nom}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <span className="label-champ">Adresse du logement</span>
                <AdresseAutocomplete
                  value={form.adresse}
                  onSelect={(a) => setForm((f) => ({ ...f, adresse: a }))}
                />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <label>
                  <span className="label-champ">Surface (m²)</span>
                  <input
                    type="number"
                    min={1}
                    className="champ"
                    value={form.surface}
                    onChange={(e) => setForm((f) => ({ ...f, surface: e.target.value }))}
                    placeholder="65"
                  />
                </label>
                <label>
                  <span className="label-champ">Nombre de pièces</span>
                  <input
                    type="number"
                    min={1}
                    className="champ"
                    value={form.pieces}
                    onChange={(e) => setForm((f) => ({ ...f, pieces: e.target.value }))}
                    placeholder="3"
                  />
                </label>
              </div>
            </div>
          )}

          {/* Étape 2 : Prestation */}
          {etape === 1 && (
            <div className="space-y-6">
              <div>
                <span className="label-champ">Prestation</span>
                <div className="grid gap-3 sm:grid-cols-2">
                  {prestations.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, prestationId: p.id }))}
                      className={`rounded-2xl border p-4 text-left transition-colors ${
                        form.prestationId === p.id ? "border-ink bg-beige" : "border-ink/12 hover:bg-beige/60"
                      }`}
                    >
                      <span className="block font-semibold">{p.nom}</span>
                      <span className="mt-1 block text-xs text-ink/60">{p.description}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="label-champ">Options (facultatif)</span>
                <div className="flex flex-wrap gap-2">
                  {optionsPrestation.map((o) => {
                    const actif = form.optionIds.includes(o.id);
                    return (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => toggleOption(o.id)}
                        className={`rounded-pill border px-4 py-2 text-sm transition-colors ${
                          actif ? "border-ink bg-ink text-cream" : "border-ink/15 hover:bg-beige"
                        }`}
                      >
                        {o.nom} · +{formatPrix(o.prix)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="label-champ">Fréquence</span>
                <div className="flex flex-wrap gap-2">
                  {frequences.map((fr) => (
                    <button
                      key={fr.id}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, frequenceId: fr.id }))}
                      className={`rounded-pill border px-4 py-2 text-sm transition-colors ${
                        form.frequenceId === fr.id ? "border-ink bg-ink text-cream" : "border-ink/15 hover:bg-beige"
                      }`}
                    >
                      {fr.nom} {fr.badge && <span className="opacity-70">{fr.badge}</span>}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Étape 3 : Planning */}
          {etape === 2 && (
            <div className="space-y-6">
              <div className="grid gap-5 sm:grid-cols-2">
                <label>
                  <span className="label-champ">Date souhaitée</span>
                  <input
                    type="date"
                    min={aujourdHui}
                    className="champ"
                    value={form.date}
                    onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                  />
                </label>
                <label>
                  <span className="label-champ">Créneau horaire</span>
                  <select
                    className="champ"
                    value={form.heure}
                    onChange={(e) => setForm((f) => ({ ...f, heure: e.target.value }))}
                  >
                    <option value="">Choisir…</option>
                    {creneaux.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="block">
                <span className="label-champ">Accès au logement</span>
                <select
                  className="champ"
                  value={form.acces}
                  onChange={(e) => setForm((f) => ({ ...f, acces: e.target.value }))}
                >
                  {accesOptions.map((a) => (
                    <option key={a}>{a}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="label-champ">Notes (facultatif)</span>
                <textarea
                  rows={3}
                  className="champ resize-none"
                  value={form.notes}
                  onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                  placeholder="Animaux, produits sans parfum, zones prioritaires, digicode…"
                />
              </label>
            </div>
          )}

          {/* Étape 4 : Devis & paiement */}
          {etape === 3 && (
            <div className="space-y-6">
              <Recap form={form} devis={devis} />
              <div className="rounded-2xl bg-ink p-6 text-cream">
                <div className="flex items-center justify-between">
                  <span className="text-cream/70">Total à régler</span>
                  <span className="font-display text-4xl">{formatPrix(devis.total)}</span>
                </div>
                <p className="mt-3 text-xs text-cream/55">
                  🔒 Paiement sécurisé. Le montant est bloqué (séquestre) et n'est reversé à l'équipe
                  qu'après la prestation. Remboursement intégral si aucune équipe n'est trouvée.
                </p>
                <button type="button" onClick={payer} disabled={paiement} className="btn btn-primary mt-5 w-full disabled:opacity-60">
                  {paiement ? "Paiement en cours…" : `Payer ${formatPrix(devis.total)} et réserver`}
                </button>
                <p className="mt-2 text-center text-[11px] text-cream/40">Paiement simulé (démo) — PSP branché ultérieurement.</p>
              </div>
            </div>
          )}

          {erreur && <p className="mt-5 text-sm text-red-600">{erreur}</p>}

          {/* Navigation */}
          {etape < 3 && (
            <div className="mt-8 flex items-center justify-between">
              <button type="button" onClick={precedent} disabled={etape === 0} className="btn btn-ghost btn-sm disabled:opacity-40">
                Retour
              </button>
              <div className="flex items-center gap-4">
                {devis.valide && (
                  <span className="hidden text-sm text-ink/60 sm:block">
                    Devis estimé : <span className="font-display text-xl text-ink">{formatPrix(devis.total)}</span>
                  </span>
                )}
                <button type="button" onClick={suivant} className="btn btn-dark btn-sm">
                  Continuer
                </button>
              </div>
            </div>
          )}
          {etape === 3 && (
            <div className="mt-6">
              <button type="button" onClick={precedent} className="btn btn-ghost btn-sm">
                Retour
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function Recap({
  form,
  devis,
}: {
  form: {
    typeBienId: string;
    adresse: Adresse | null;
    surface: string;
    prestationId: string;
    optionIds: string[];
    frequenceId: string;
    date: string;
    heure: string;
  };
  devis: ReturnType<typeof calculerDevis>;
}) {
  const presta = prestations.find((p) => p.id === form.prestationId);
  const typeBien = typesBien.find((t) => t.id === form.typeBienId);
  const freq = frequences.find((f) => f.id === form.frequenceId);
  const options = optionsPrestation.filter((o) => form.optionIds.includes(o.id));

  const lignes = [
    ["Prestation", presta?.nom],
    ["Logement", `${typeBien?.nom} · ${form.surface} m²`],
    ["Adresse", form.adresse?.label],
    ["Date", form.date ? `${new Date(form.date).toLocaleDateString("fr-FR")} à ${form.heure}` : "—"],
    ["Fréquence", freq?.nom],
    ["Durée estimée", formatDuree(devis.dureeMinutes)],
  ];

  return (
    <div className="rounded-2xl border border-ink/10 p-6">
      <h3 className="text-xl">Récapitulatif</h3>
      <dl className="mt-4 space-y-2.5 text-sm">
        {lignes.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-6">
            <dt className="text-ink/55">{k}</dt>
            <dd className="text-right font-medium">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-5 space-y-1.5 border-t border-ink/10 pt-4 text-sm">
        <div className="flex justify-between">
          <span className="text-ink/55">Prestation de base</span>
          <span>{formatPrix(devis.base)}</span>
        </div>
        {options.map((o) => (
          <div key={o.id} className="flex justify-between">
            <span className="text-ink/55">+ {o.nom}</span>
            <span>{formatPrix(o.prix)}</span>
          </div>
        ))}
        {devis.remise > 0 && (
          <div className="flex justify-between text-green-700">
            <span>Remise {freq?.badge}</span>
            <span>-{formatPrix(devis.remise)}</span>
          </div>
        )}
        <div className="flex justify-between border-t border-ink/10 pt-2.5 text-base font-semibold">
          <span>Total</span>
          <span>{formatPrix(devis.total)}</span>
        </div>
      </div>
      <p className="mt-3 text-xs text-ink/45">
        <CheckIcon className="mr-1 inline h-3 w-3" />
        Devis estimatif, ajustable sur place en cas d'écart important avec votre accord.
      </p>
    </div>
  );
}
