"use client";

import Link from "next/link";
import { useAuth } from "@/context/auth";
import { useDemandes } from "@/context/demandes";
import StatutBadge from "@/components/espace/StatutBadge";
import { ArrowIcon, ArrowUpRight, PlusIcon } from "@/components/Icons";
import { prestationById } from "@/data/catalogue";
import { formatDateCourte, formatPrix } from "@/lib/format";

export default function TableauDeBord() {
  const { user } = useAuth();
  const { demandes } = useDemandes();

  const aVenir = demandes.filter((d) => d.statut === "confirmee").length;
  const enRecherche = demandes.filter((d) => d.statut === "recherche").length;
  const terminees = demandes.filter((d) => d.statut === "terminee").length;

  return (
    <section className="container-site py-12 lg:py-16">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Tableau de bord</p>
          <h1 className="mt-4 text-4xl lg:text-6xl">Bonjour {user?.prenom}</h1>
        </div>
        <Link href="/espace-client/nouvelle-demande" className="btn btn-primary self-start">
          <PlusIcon className="h-5 w-5" /> Nouvelle demande
        </Link>
      </div>

      {/* Stats */}
      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {[
          { label: "En recherche", val: enRecherche },
          { label: "À venir", val: aVenir },
          { label: "Terminées", val: terminees },
        ].map((s) => (
          <div key={s.label} className="rounded-card bg-beige p-6">
            <p className="font-display text-5xl">{s.val}</p>
            <p className="mt-1 text-sm text-ink/60">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Liste */}
      <h2 className="mt-14 text-2xl lg:text-3xl">Mes demandes</h2>

      {demandes.length === 0 ? (
        <div className="mt-6 rounded-card border border-dashed border-ink/15 bg-white p-10 text-center">
          <p className="text-lg font-semibold">Aucune demande pour le moment</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-ink/60">
            Créez votre première demande : décrivez votre logement, obtenez un devis et réservez une équipe.
          </p>
          <Link href="/espace-client/nouvelle-demande" className="btn btn-dark mt-6">
            Créer ma demande <ArrowIcon className="h-5 w-5" />
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {demandes.map((d) => {
            const presta = prestationById(d.prestationId);
            return (
              <Link
                key={d.id}
                href={`/espace-client/demandes/${d.id}`}
                className="group flex flex-col gap-4 rounded-card bg-white p-6 shadow-[0_18px_50px_-40px_rgba(13,21,38,0.5)] transition-transform duration-300 hover:-translate-y-0.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-xl">{presta?.nom ?? "Prestation"}</h3>
                    <StatutBadge statut={d.statut} />
                  </div>
                  <p className="mt-1.5 text-sm text-ink/60">
                    {d.adresse.ville} · {formatDateCourte(d.date)} à {d.heure}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-5 sm:justify-end">
                  <span className="font-display text-2xl">{formatPrix(d.montant)}</span>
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
