"use client";

import Link from "next/link";
import { useGroupe } from "@/context/groupe";
import { useDemandes, type Demande } from "@/context/demandes";
import StatutBadge from "@/components/espace/StatutBadge";
import { ArrowUpRight, StarIcon } from "@/components/Icons";
import { prestationById } from "@/data/catalogue";
import { distanceKm } from "@/lib/geo";
import { formatDateCourte, formatDuree, formatPrix } from "@/lib/format";

const COMMISSION = 0.15; // part plateforme (démo)

export default function TableauDeBordNettoyeur() {
  const { monGroupe } = useGroupe();
  const { missionsDisponibles, missionsDuGroupe } = useDemandes();

  if (!monGroupe) return null; // le layout redirige vers la création du groupe

  const dispo = missionsDisponibles(monGroupe);
  const mesMissions = missionsDuGroupe(monGroupe.id);
  const aVenir = mesMissions.filter((m) => m.statut === "confirmee");
  const terminees = mesMissions.filter((m) => m.statut === "terminee");
  const gains = [...aVenir, ...terminees].reduce((s, m) => s + m.montant * (1 - COMMISSION), 0);

  function remuneration(m: Demande) {
    return m.montant * (1 - COMMISSION);
  }
  function distance(m: Demande) {
    if (m.adresse.lat == null || m.adresse.lon == null) return null;
    return Math.round(distanceKm(monGroupe!.zone.lat, monGroupe!.zone.lon, m.adresse.lat, m.adresse.lon));
  }

  return (
    <section className="container-site py-12 lg:py-16">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Espace nettoyeurs</p>
          <h1 className="mt-4 text-4xl lg:text-6xl">{monGroupe.nom}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-ink/60">
            <span className="flex items-center gap-1"><StarIcon className="h-3.5 w-3.5 text-sunny" /> {monGroupe.note}</span>
            <span>·</span>
            <span>{monGroupe.membres.length} nettoyeurs</span>
            <span>·</span>
            <span>Zone {monGroupe.zone.rayonKm} km</span>
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-2 self-start rounded-pill px-3 py-1.5 text-[13px] font-semibold ${
            monGroupe.statutVerification === "verifie" ? "bg-periwinkle/40 text-ink" : "bg-sunny/20 text-ink"
          }`}
        >
          <span className={`h-2 w-2 rounded-full ${monGroupe.statutVerification === "verifie" ? "bg-periwinkle" : "bg-sunny"}`} />
          {monGroupe.statutVerification === "verifie" ? "Groupe vérifié" : "Vérification en cours"}
        </span>
      </div>

      {/* Stats */}
      <div className="mt-10 grid gap-4 sm:grid-cols-4">
        {[
          { label: "Missions dispo.", val: String(dispo.length) },
          { label: "À venir", val: String(aVenir.length) },
          { label: "Terminées", val: String(terminees.length) },
          { label: "Gains estimés", val: formatPrix(Math.round(gains)) },
        ].map((s) => (
          <div key={s.label} className="rounded-card bg-beige p-6">
            <p className="font-display text-4xl">{s.val}</p>
            <p className="mt-1 text-sm text-ink/60">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Missions disponibles */}
      <div className="mt-14 flex items-center justify-between">
        <h2 className="text-2xl lg:text-3xl">Missions disponibles</h2>
        <Link href="/espace-nettoyeur/mon-groupe" className="text-sm font-semibold text-ink/60 hover:text-ink">
          Modifier ma zone
        </Link>
      </div>

      {dispo.length === 0 ? (
        <div className="mt-6 rounded-card border border-dashed border-ink/15 bg-white p-10 text-center">
          <p className="text-lg font-semibold">Aucune mission disponible pour le moment</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink/60">
            Dès qu'un client réserve dans votre zone ({monGroupe.zone.rayonKm} km), la mission apparaît ici et
            le référent est prévenu par SMS/WhatsApp.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {dispo.map((m) => {
            const presta = prestationById(m.prestationId);
            const dist = distance(m);
            return (
              <Link
                key={m.id}
                href={`/espace-nettoyeur/missions/${m.id}`}
                className="group flex flex-col gap-4 rounded-card bg-white p-6 shadow-[0_18px_50px_-40px_rgba(13,21,38,0.5)] transition-transform duration-300 hover:-translate-y-0.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex-1">
                  <h3 className="text-xl">{presta?.nom}</h3>
                  <p className="mt-1.5 text-sm text-ink/60">
                    {m.adresse.ville || m.adresse.label} · {formatDateCourte(m.date)} à {m.heure} · {formatDuree(m.dureeMinutes)}
                    {dist != null && <> · à {dist} km</>}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-5 sm:justify-end">
                  <div className="text-right">
                    <p className="font-display text-2xl">{formatPrix(Math.round(remuneration(m)))}</p>
                    <p className="text-xs text-ink/50">rémunération</p>
                  </div>
                  <span className="btn btn-primary btn-sm">Voir</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Mes missions */}
      <h2 className="mt-14 text-2xl lg:text-3xl">Mes missions</h2>
      {mesMissions.length === 0 ? (
        <p className="mt-4 text-ink/55">Vous n'avez pas encore accepté de mission.</p>
      ) : (
        <div className="mt-6 space-y-4">
          {mesMissions.map((m) => {
            const presta = prestationById(m.prestationId);
            return (
              <Link
                key={m.id}
                href={`/espace-nettoyeur/missions/${m.id}`}
                className="group flex flex-col gap-4 rounded-card bg-white p-6 shadow-[0_18px_50px_-40px_rgba(13,21,38,0.5)] transition-transform duration-300 hover:-translate-y-0.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-xl">{presta?.nom}</h3>
                    <StatutBadge statut={m.statut} />
                  </div>
                  <p className="mt-1.5 text-sm text-ink/60">
                    {m.adresse.ville || m.adresse.label} · {formatDateCourte(m.date)} à {m.heure}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-5 sm:justify-end">
                  <span className="font-display text-2xl">{formatPrix(Math.round(remuneration(m)))}</span>
                  <ArrowUpRight className="h-5 w-5 text-ink/40 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
