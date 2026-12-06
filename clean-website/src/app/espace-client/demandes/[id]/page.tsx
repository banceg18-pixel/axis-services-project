"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { useDemandes } from "@/context/demandes";
import StatutBadge from "@/components/espace/StatutBadge";
import { ArrowIcon, CheckIcon, PhoneIcon, StarIcon } from "@/components/Icons";
import { frequenceById, optionById, prestationById, typeBienById } from "@/data/catalogue";
import { calculerDevis } from "@/lib/devis";
import { formatDate, formatDuree, formatPrix } from "@/lib/format";

export default function DetailPage() {
  return (
    <Suspense fallback={<div className="container-site py-24" />}>
      <DetailInner />
    </Suspense>
  );
}

function DetailInner() {
  const params = useParams();
  const search = useSearchParams();
  const estNouvelle = search.get("nouvelle") === "1";
  const { getById, groupeDe, annuler, terminerDemo, laisserAvis } = useDemandes();
  const id = String(params.id);
  const demande = getById(id);

  const [note, setNote] = useState(5);
  const [commentaire, setCommentaire] = useState("");

  if (!demande) {
    return (
      <section className="container-site py-24 text-center">
        <h1 className="text-3xl">Demande introuvable</h1>
        <Link href="/espace-client" className="btn btn-dark mt-6">Retour au tableau de bord</Link>
      </section>
    );
  }

  const presta = prestationById(demande.prestationId);
  const typeBien = typeBienById(demande.typeBienId);
  const freq = frequenceById(demande.frequenceId);
  const groupe = groupeDe(demande);
  const devis = calculerDevis({
    prestationId: demande.prestationId,
    typeBienId: demande.typeBienId,
    surface: demande.surface,
    optionIds: demande.optionIds,
    frequenceId: demande.frequenceId,
  });

  const etapesSuivi = [
    { cle: "payee", label: "Demande payée", fait: true },
    { cle: "confirmee", label: "Équipe confirmée", fait: demande.statut === "confirmee" || demande.statut === "terminee" },
    { cle: "terminee", label: "Intervention réalisée", fait: demande.statut === "terminee" },
  ];
  const annulee = demande.statut === "annulee" || demande.statut === "remboursee";

  return (
    <section className="container-site py-12 lg:py-16">
      <div className="mx-auto max-w-3xl">
        <Link href="/espace-client" className="eyebrow !text-ink/50 hover:!text-ink">← Mes demandes</Link>

        {estNouvelle && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 flex items-center gap-3 rounded-2xl bg-periwinkle/40 p-4"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-cream">
              <CheckIcon className="h-5 w-5" />
            </span>
            <p className="text-sm font-medium">
              Paiement confirmé ! Nous recherchons une équipe disponible dans votre zone.
            </p>
          </motion.div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-4xl lg:text-5xl">{presta?.nom}</h1>
          <StatutBadge statut={demande.statut} />
        </div>
        <p className="mt-2 text-ink/60">{formatDate(demande.date)} à {demande.heure}</p>

        {/* Suivi */}
        {!annulee && (
          <div className="mt-8 rounded-card bg-white p-6 shadow-[0_18px_50px_-40px_rgba(13,21,38,0.5)]">
            <div className="flex items-center justify-between">
              {etapesSuivi.map((e, i) => (
                <div key={e.cle} className="flex flex-1 items-center">
                  <div className="flex flex-col items-center gap-2 text-center">
                    <span className={`flex h-9 w-9 items-center justify-center rounded-full ${e.fait ? "bg-ink text-cream" : "bg-ink/10 text-ink/40"}`}>
                      {e.fait ? <CheckIcon className="h-4 w-4" /> : i + 1}
                    </span>
                    <span className={`text-xs ${e.fait ? "text-ink" : "text-ink/40"}`}>{e.label}</span>
                  </div>
                  {i < etapesSuivi.length - 1 && (
                    <span className={`mx-2 h-0.5 flex-1 ${etapesSuivi[i + 1].fait ? "bg-ink" : "bg-ink/10"}`} />
                  )}
                </div>
              ))}
            </div>
            {demande.statut === "recherche" && (
              <p className="mt-5 flex items-center gap-2 text-sm text-ink/60">
                <span className="h-2 w-2 animate-pulse rounded-full bg-sunny" />
                Recherche d'une équipe en cours… vous serez notifié par SMS/WhatsApp dès qu'une équipe accepte.
              </p>
            )}
          </div>
        )}

        {/* Équipe assignée */}
        {groupe && demande.statut !== "annulee" && (
          <div className="mt-5 rounded-card bg-ink p-6 text-cream">
            <p className="eyebrow !text-cream/50">Votre équipe</p>
            <div className="mt-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-periwinkle font-bold text-ink">
                  {groupe.nom.split(" ").map((m) => m[0]).slice(0, 2).join("")}
                </span>
                <div>
                  <p className="text-lg font-semibold">{groupe.nom}</p>
                  <p className="text-sm text-cream/60">
                    {groupe.membres} nettoyeurs · Référent {groupe.referent}
                  </p>
                </div>
              </div>
              <span className="flex items-center gap-1 text-sm">
                <StarIcon className="h-4 w-4 text-sunny" /> {groupe.note}
              </span>
            </div>
            <a href="tel:+33100000000" className="btn btn-primary btn-sm mt-5">
              <PhoneIcon className="h-4 w-4" /> Contacter l'équipe
            </a>
          </div>
        )}

        {/* Détails */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <InfoCard titre="Logement">
            <p>{typeBien?.nom} · {demande.surface} m² · {demande.pieces} pièces</p>
            <p className="mt-1 text-ink/60">{demande.adresse.label}</p>
          </InfoCard>
          <InfoCard titre="Intervention">
            <p>{formatDate(demande.date)}</p>
            <p className="mt-1 text-ink/60">À {demande.heure} · durée estimée {formatDuree(demande.dureeMinutes)}</p>
          </InfoCard>
          <InfoCard titre="Accès">
            <p>{demande.acces}</p>
            {demande.notes && <p className="mt-1 text-ink/60">« {demande.notes} »</p>}
          </InfoCard>
          <InfoCard titre="Fréquence">
            <p>{freq?.nom}</p>
          </InfoCard>
        </div>

        {/* Montant / devis */}
        <div className="mt-5 rounded-card bg-beige p-6">
          <h3 className="text-lg">Détail du devis</h3>
          <div className="mt-3 space-y-1.5 text-sm">
            <Ligne k="Prestation de base" v={formatPrix(devis.base)} />
            {demande.optionIds.map((oid) => {
              const o = optionById(oid);
              return o ? <Ligne key={oid} k={`+ ${o.nom}`} v={formatPrix(o.prix)} /> : null;
            })}
            {devis.remise > 0 && <Ligne k={`Remise ${freq?.badge}`} v={`-${formatPrix(devis.remise)}`} vert />}
            <div className="flex justify-between border-t border-ink/10 pt-2.5 text-base font-semibold">
              <span>Total payé (séquestre)</span>
              <span>{formatPrix(demande.montant)}</span>
            </div>
          </div>
        </div>

        {/* Avis */}
        {demande.statut === "terminee" && (
          <div className="mt-5 rounded-card bg-white p-6 shadow-[0_18px_50px_-40px_rgba(13,21,38,0.5)]">
            {demande.avis ? (
              <>
                <h3 className="text-lg">Votre évaluation</h3>
                <div className="mt-2 flex gap-1 text-sunny">
                  {Array.from({ length: demande.avis.note }).map((_, i) => (
                    <StarIcon key={i} className="h-4 w-4" />
                  ))}
                </div>
                {demande.avis.commentaire && <p className="mt-2 text-sm text-ink/70">« {demande.avis.commentaire} »</p>}
              </>
            ) : (
              <>
                <h3 className="text-lg">Évaluez votre équipe</h3>
                <div className="mt-3 flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" onClick={() => setNote(n)} aria-label={`${n} étoiles`}>
                      <StarIcon className={`h-7 w-7 ${n <= note ? "text-sunny" : "text-ink/15"}`} />
                    </button>
                  ))}
                </div>
                <textarea
                  rows={3}
                  value={commentaire}
                  onChange={(e) => setCommentaire(e.target.value)}
                  className="champ mt-4 resize-none"
                  placeholder="Partagez votre expérience (facultatif)"
                />
                <button type="button" onClick={() => laisserAvis(demande.id, note, commentaire)} className="btn btn-dark mt-4">
                  Envoyer mon avis
                </button>
              </>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="mt-8 flex flex-wrap items-center gap-3">
          {(demande.statut === "recherche" || demande.statut === "confirmee") && (
            <button type="button" onClick={() => annuler(demande.id)} className="btn btn-ghost btn-sm !text-red-600">
              Annuler la demande
            </button>
          )}
          {demande.statut === "confirmee" && (
            <button type="button" onClick={() => terminerDemo(demande.id)} className="btn btn-ghost btn-sm">
              Simuler : intervention terminée (démo)
            </button>
          )}
          <Link href="/espace-client/nouvelle-demande" className="btn btn-dark btn-sm">
            Nouvelle demande <ArrowIcon className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function InfoCard({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <div className="rounded-card bg-white p-6 shadow-[0_18px_50px_-44px_rgba(13,21,38,0.5)]">
      <p className="eyebrow !text-ink/45">{titre}</p>
      <div className="mt-3 text-sm">{children}</div>
    </div>
  );
}

function Ligne({ k, v, vert }: { k: string; v: string; vert?: boolean }) {
  return (
    <div className={`flex justify-between ${vert ? "text-green-700" : ""}`}>
      <span className={vert ? "" : "text-ink/55"}>{k}</span>
      <span>{v}</span>
    </div>
  );
}
