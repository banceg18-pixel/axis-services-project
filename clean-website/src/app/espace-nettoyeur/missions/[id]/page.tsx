"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useGroupe } from "@/context/groupe";
import { useDemandes } from "@/context/demandes";
import StatutBadge from "@/components/espace/StatutBadge";
import { CheckIcon, PhoneIcon, StarIcon } from "@/components/Icons";
import { frequenceById, optionById, prestationById, typeBienById } from "@/data/catalogue";
import { distanceKm } from "@/lib/geo";
import { formatDate, formatDuree, formatPrix } from "@/lib/format";

const COMMISSION = 0.15;

export default function MissionNettoyeurPage() {
  const params = useParams();
  const router = useRouter();
  const { monGroupe } = useGroupe();
  const { getById, accepterMission, terminerDemo } = useDemandes();
  const mission = getById(String(params.id));

  if (!monGroupe) return null;

  if (!mission) {
    return (
      <section className="container-site py-24 text-center">
        <h1 className="text-3xl">Mission introuvable</h1>
        <Link href="/espace-nettoyeur" className="btn btn-dark mt-6">Retour</Link>
      </section>
    );
  }

  const presta = prestationById(mission.prestationId);
  const typeBien = typeBienById(mission.typeBienId);
  const freq = frequenceById(mission.frequenceId);
  const remuneration = Math.round(mission.montant * (1 - COMMISSION));
  const dist =
    mission.adresse.lat != null && mission.adresse.lon != null
      ? Math.round(distanceKm(monGroupe.zone.lat, monGroupe.zone.lon, mission.adresse.lat, mission.adresse.lon))
      : null;

  const estAMoi = mission.groupeId === monGroupe.id;
  const estDispo = mission.statut === "recherche";
  const prisParUnAutre = mission.statut !== "recherche" && !estAMoi;

  function accepter() {
    accepterMission(mission!.id, monGroupe!.id);
  }

  return (
    <section className="container-site py-12 lg:py-16">
      <div className="mx-auto max-w-3xl">
        <Link href="/espace-nettoyeur" className="eyebrow !text-ink/50 hover:!text-ink">← Mes missions</Link>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-4xl lg:text-5xl">{presta?.nom}</h1>
          {!estDispo && <StatutBadge statut={mission.statut} />}
        </div>
        <p className="mt-2 text-ink/60">{formatDate(mission.date)} à {mission.heure}</p>

        {prisParUnAutre && (
          <div className="mt-6 rounded-2xl bg-ink/8 p-4 text-sm text-ink/70">
            Cette mission a déjà été attribuée à une autre équipe.
          </div>
        )}

        {/* Rémunération */}
        <div className="mt-6 flex items-center justify-between rounded-card bg-ink p-6 text-cream">
          <div>
            <p className="text-cream/60">Votre rémunération</p>
            <p className="text-xs text-cream/40">après commission plateforme ({Math.round(COMMISSION * 100)} %)</p>
          </div>
          <span className="font-display text-4xl">{formatPrix(remuneration)}</span>
        </div>

        {/* Détails */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Carte titre="Logement">
            <p>{typeBien?.nom} · {mission.surface} m² · {mission.pieces} pièces</p>
            <p className="mt-1 text-ink/60">{mission.adresse.label}</p>
            {dist != null && <p className="mt-1 text-ink/60">À {dist} km de votre point d'ancrage</p>}
          </Carte>
          <Carte titre="Intervention">
            <p>{formatDate(mission.date)}</p>
            <p className="mt-1 text-ink/60">À {mission.heure} · durée estimée {formatDuree(mission.dureeMinutes)}</p>
          </Carte>
          <Carte titre="Accès">
            <p>{mission.acces}</p>
            {mission.notes && <p className="mt-1 text-ink/60">« {mission.notes} »</p>}
          </Carte>
          <Carte titre="Fréquence">
            <p>{freq?.nom}</p>
            {mission.optionIds.length > 0 && (
              <p className="mt-1 text-ink/60">
                Options : {mission.optionIds.map((o) => optionById(o)?.nom).filter(Boolean).join(", ")}
              </p>
            )}
          </Carte>
        </div>

        {/* Actions */}
        {estDispo && (
          <div className="mt-8 rounded-card bg-beige p-6">
            <p className="flex items-center gap-2 text-sm text-ink/70">
              <span className="h-2 w-2 animate-pulse rounded-full bg-sunny" />
              Vous avez 30 minutes pour répondre. Sans réponse, la mission est proposée à une autre équipe.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" onClick={accepter} className="btn btn-dark">
                <CheckIcon className="h-5 w-5" /> Accepter la mission
              </button>
              <button type="button" onClick={() => router.push("/espace-nettoyeur")} className="btn btn-ghost">
                Passer
              </button>
            </div>
          </div>
        )}

        {estAMoi && mission.statut === "confirmee" && (
          <div className="mt-8 rounded-card bg-white p-6 shadow-[0_18px_50px_-40px_rgba(13,21,38,0.5)]">
            <p className="flex items-center gap-2 font-semibold text-green-700">
              <CheckIcon className="h-5 w-5" /> Mission acceptée — le client a été prévenu.
            </p>
            <a href="tel:+33100000000" className="btn btn-primary btn-sm mt-5">
              <PhoneIcon className="h-4 w-4" /> Contacter le client
            </a>
            <button type="button" onClick={() => terminerDemo(mission.id)} className="btn btn-ghost btn-sm mt-3 sm:ml-3">
              Marquer comme terminée (démo)
            </button>
          </div>
        )}

        {estAMoi && mission.statut === "terminee" && (
          <div className="mt-8 rounded-card bg-white p-6 shadow-[0_18px_50px_-40px_rgba(13,21,38,0.5)]">
            <p className="flex items-center gap-2 font-semibold">
              <CheckIcon className="h-5 w-5 text-green-700" /> Mission terminée.
            </p>
            {mission.avis && (
              <div className="mt-3">
                <div className="flex gap-1 text-sunny">
                  {Array.from({ length: mission.avis.note }).map((_, i) => (
                    <StarIcon key={i} className="h-4 w-4" />
                  ))}
                </div>
                {mission.avis.commentaire && <p className="mt-2 text-sm text-ink/70">« {mission.avis.commentaire} »</p>}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function Carte({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <div className="rounded-card bg-white p-6 shadow-[0_18px_50px_-44px_rgba(13,21,38,0.5)]">
      <p className="eyebrow !text-ink/45">{titre}</p>
      <div className="mt-3 text-sm">{children}</div>
    </div>
  );
}
