"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth";
import { useGroupe, type Membre } from "@/context/groupe";
import AdresseAutocomplete from "@/components/AdresseAutocomplete";
import { PlusIcon, StarIcon } from "@/components/Icons";
import type { Adresse } from "@/context/demandes";

const JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
const HEURES = ["07:00", "08:00", "09:00", "10:00", "17:00", "18:00", "19:00", "20:00"];

export default function MonGroupePage() {
  const router = useRouter();
  const { user } = useAuth();
  const { monGroupe, creerGroupe, majGroupe } = useGroupe();
  const edition = !!monGroupe;

  const [nom, setNom] = useState("");
  const [membres, setMembres] = useState<Membre[]>([]);
  const [zone, setZone] = useState<Adresse | null>(null);
  const [rayonKm, setRayonKm] = useState(20);
  const [jours, setJours] = useState<string[]>(["lundi", "mardi", "mercredi", "jeudi", "vendredi"]);
  const [plageDebut, setPlageDebut] = useState("08:00");
  const [plageFin, setPlageFin] = useState("18:00");
  const [attestation, setAttestation] = useState(false);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    if (monGroupe) {
      setNom(monGroupe.nom);
      setMembres(monGroupe.membres);
      setZone({ label: monGroupe.zone.label, ville: "", codePostal: "", lat: monGroupe.zone.lat, lon: monGroupe.zone.lon });
      setRayonKm(monGroupe.zone.rayonKm);
      setJours(monGroupe.jours);
      setPlageDebut(monGroupe.plageDebut);
      setPlageFin(monGroupe.plageFin);
      setAttestation(true);
    } else if (user) {
      setMembres([
        { prenom: user.prenom, nom: user.nom, telephone: user.telephone },
        { prenom: "", nom: "", telephone: "" },
        { prenom: "", nom: "", telephone: "" },
      ]);
    }
  }, [monGroupe, user]);

  function majMembre(i: number, champ: keyof Membre, val: string) {
    setMembres((m) => m.map((x, idx) => (idx === i ? { ...x, [champ]: val } : x)));
  }
  function ajouterMembre() {
    setMembres((m) => [...m, { prenom: "", nom: "", telephone: "" }]);
  }
  function retirerMembre(i: number) {
    setMembres((m) => (m.length > 3 ? m.filter((_, idx) => idx !== i) : m));
  }
  function toggleJour(j: string) {
    setJours((js) => (js.includes(j) ? js.filter((x) => x !== j) : [...js, j]));
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErreur("");
    if (!nom.trim()) return setErreur("Donnez un nom à votre groupe.");
    const remplis = membres.filter((m) => m.prenom.trim() && m.nom.trim());
    if (remplis.length < 3) return setErreur("Un groupe doit compter au moins 3 nettoyeurs (prénom et nom renseignés).");
    if (!zone?.lat) return setErreur("Sélectionnez le point d'ancrage de votre zone.");
    if (jours.length === 0) return setErreur("Sélectionnez au moins un jour de disponibilité.");
    if (!attestation) return setErreur("Vous devez certifier l'assurance et l'identité des membres.");

    const payload = {
      nom: nom.trim(),
      membres: remplis,
      zone: { label: zone.label, lat: zone.lat!, lon: zone.lon!, rayonKm },
      jours,
      plageDebut,
      plageFin,
    };
    if (edition) majGroupe(payload);
    else creerGroupe(payload);
    router.push("/espace-nettoyeur");
  }

  return (
    <section className="container-site py-12 lg:py-16">
      <div className="mx-auto max-w-3xl">
        <p className="eyebrow">
          <StarIcon className="h-3.5 w-3.5 text-sunny" /> {edition ? "Modifier mon groupe" : "Créer mon groupe"}
        </p>
        <h1 className="mt-4 text-4xl lg:text-5xl">{edition ? "Mon groupe" : "Constituez votre groupe"}</h1>
        <p className="mt-3 text-ink/60">Au moins 3 nettoyeurs, une zone d'intervention et vos disponibilités.</p>

        <form onSubmit={onSubmit} className="mt-8 space-y-6">
          {/* Nom */}
          <div className="rounded-card bg-white p-7 shadow-[0_24px_60px_-44px_rgba(13,21,38,0.45)]">
            <label className="block">
              <span className="label-champ">Nom du groupe</span>
              <input className="champ" value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Éclat Services" />
            </label>
          </div>

          {/* Membres */}
          <div className="rounded-card bg-white p-7 shadow-[0_24px_60px_-44px_rgba(13,21,38,0.45)]">
            <div className="flex items-center justify-between">
              <span className="label-champ !mb-0">Membres du groupe ({membres.length})</span>
              <button type="button" onClick={ajouterMembre} className="inline-flex items-center gap-1 text-sm font-semibold text-ink/70 hover:text-ink">
                <PlusIcon className="h-4 w-4" /> Ajouter
              </button>
            </div>
            <div className="mt-4 space-y-3">
              {membres.map((m, i) => (
                <div key={i} className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
                  <input className="champ" value={m.prenom} onChange={(e) => majMembre(i, "prenom", e.target.value)} placeholder={`Prénom ${i === 0 ? "(référent)" : ""}`} />
                  <input className="champ" value={m.nom} onChange={(e) => majMembre(i, "nom", e.target.value)} placeholder="Nom" />
                  <input className="champ" value={m.telephone} onChange={(e) => majMembre(i, "telephone", e.target.value)} placeholder="Téléphone" />
                  <button
                    type="button"
                    onClick={() => retirerMembre(i)}
                    disabled={membres.length <= 3}
                    className="rounded-2xl border border-ink/12 px-3 text-sm text-ink/50 transition-colors hover:bg-beige disabled:opacity-30"
                    aria-label="Retirer"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-ink/45">Minimum 3 nettoyeurs. Le 1er membre est le référent.</p>
          </div>

          {/* Zone */}
          <div className="rounded-card bg-white p-7 shadow-[0_24px_60px_-44px_rgba(13,21,38,0.45)]">
            <span className="label-champ">Point d'ancrage de la zone</span>
            <AdresseAutocomplete value={zone} onSelect={setZone} />
            <div className="mt-5">
              <div className="flex items-center justify-between">
                <span className="label-champ !mb-0">Rayon d'intervention</span>
                <span className="font-display text-xl">{rayonKm} km</span>
              </div>
              <input
                type="range"
                min={5}
                max={60}
                step={5}
                value={rayonKm}
                onChange={(e) => setRayonKm(Number(e.target.value))}
                className="mt-3 w-full accent-ink"
              />
            </div>
          </div>

          {/* Disponibilités */}
          <div className="rounded-card bg-white p-7 shadow-[0_24px_60px_-44px_rgba(13,21,38,0.45)]">
            <span className="label-champ">Jours de disponibilité</span>
            <div className="flex flex-wrap gap-2">
              {JOURS.map((j) => (
                <button
                  key={j}
                  type="button"
                  onClick={() => toggleJour(j)}
                  className={`rounded-pill border px-4 py-2 text-sm capitalize transition-colors ${
                    jours.includes(j) ? "border-ink bg-ink text-cream" : "border-ink/15 hover:bg-beige"
                  }`}
                >
                  {j}
                </button>
              ))}
            </div>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <label>
                <span className="label-champ">À partir de</span>
                <select className="champ" value={plageDebut} onChange={(e) => setPlageDebut(e.target.value)}>
                  {HEURES.map((h) => <option key={h}>{h}</option>)}
                </select>
              </label>
              <label>
                <span className="label-champ">Jusqu'à</span>
                <select className="champ" value={plageFin} onChange={(e) => setPlageFin(e.target.value)}>
                  {HEURES.map((h) => <option key={h}>{h}</option>)}
                </select>
              </label>
            </div>
          </div>

          {/* Attestation */}
          <label className="flex items-start gap-3 rounded-card bg-beige p-6">
            <input type="checkbox" checked={attestation} onChange={(e) => setAttestation(e.target.checked)} className="mt-1 h-5 w-5 accent-ink" />
            <span className="text-sm text-ink/75">
              Je certifie que chaque membre du groupe dispose d'une <strong>assurance responsabilité civile professionnelle</strong> et
              d'une pièce d'identité valide. Ces éléments seront vérifiés avant l'activation du compte.
            </span>
          </label>

          {erreur && <p className="text-sm text-red-600">{erreur}</p>}

          <button type="submit" className="btn btn-dark w-full">
            {edition ? "Enregistrer mon groupe" : "Créer mon groupe"}
          </button>
        </form>
      </div>
    </section>
  );
}
