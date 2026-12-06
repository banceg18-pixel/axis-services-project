"use client";

/**
 * Stockage SIMULÉ des demandes de nettoyage (localStorage).
 * - Côté client : création, suivi, annulation, avis.
 * - Côté nettoyeur : missions disponibles (filtrées par zone), acceptation.
 * Tant qu'aucun groupe n'est inscrit, une attribution automatique simule le dispatch
 * (à remplacer par le vrai moteur d'attribution + notifications SMS/WhatsApp).
 */

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useAuth } from "./auth";
import { groupeAleatoire, groupesDemo } from "@/data/groupes";
import { distanceKm } from "@/lib/geo";
import type { Groupe } from "./groupe";

// Informations d'affichage d'une équipe, quelle que soit sa source (démo ou réelle).
export type InfoGroupe = {
  nom: string;
  note: number;
  nbAvis: number;
  membres: number;
  referent: string;
  ville?: string;
};

export type StatutDemande = "recherche" | "confirmee" | "terminee" | "annulee" | "remboursee";

export type Adresse = {
  label: string;
  ville: string;
  codePostal: string;
  lat?: number;
  lon?: number;
};

export type Demande = {
  id: string;
  userId: string;
  typeBienId: string;
  adresse: Adresse;
  surface: number;
  pieces: number;
  prestationId: string;
  optionIds: string[];
  frequenceId: string;
  date: string;
  heure: string;
  acces: string;
  notes: string;
  montant: number;
  dureeMinutes: number;
  statut: StatutDemande;
  creeLe: string;
  payeLe: string;
  groupeId?: string;
  confirmeLe?: string;
  termineLe?: string;
  avis?: { note: number; commentaire: string };
};

const CLE = "sparkles_demandes";
const CLE_GROUPES = "sparkles_groupes";
const DELAI_CONFIRMATION_MS = 8000;

type NouvelleDemande = Omit<
  Demande,
  "id" | "userId" | "statut" | "creeLe" | "payeLe" | "groupeId" | "confirmeLe" | "termineLe" | "avis"
>;

type DemandesContextType = {
  demandes: Demande[]; // demandes du client connecté
  creer: (data: NouvelleDemande) => Demande;
  getById: (id: string) => Demande | undefined;
  annuler: (id: string) => void;
  terminerDemo: (id: string) => void;
  laisserAvis: (id: string, note: number, commentaire: string) => void;
  groupeDe: (d: Demande) => InfoGroupe | undefined;
  // côté nettoyeur
  missionsDisponibles: (groupe: Groupe) => Demande[];
  missionsDuGroupe: (groupeId: string) => Demande[];
  accepterMission: (demandeId: string, groupeId: string) => void;
};

const DemandesContext = createContext<DemandesContextType | null>(null);

function lireTout(): Demande[] {
  try {
    const v = localStorage.getItem(CLE);
    return v ? (JSON.parse(v) as Demande[]) : [];
  } catch {
    return [];
  }
}

function groupesExistent(): boolean {
  try {
    const v = localStorage.getItem(CLE_GROUPES);
    const arr = v ? JSON.parse(v) : [];
    return Array.isArray(arr) && arr.length > 0;
  } catch {
    return false;
  }
}

export function DemandesProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [tout, setTout] = useState<Demande[]>([]);
  const interval = useRef<ReturnType<typeof setInterval> | null>(null);

  function persister(next: Demande[]) {
    setTout(next);
    try {
      localStorage.setItem(CLE, JSON.stringify(next));
    } catch {}
  }

  // Attribution automatique simulée — seulement si AUCUN groupe n'est inscrit.
  function reconcilier(liste: Demande[]): Demande[] {
    if (groupesExistent()) return liste;
    const maintenant = Date.now();
    let modifie = false;
    const next = liste.map((d) => {
      if (d.statut === "recherche" && maintenant - new Date(d.payeLe).getTime() > DELAI_CONFIRMATION_MS) {
        modifie = true;
        const groupe = groupeAleatoire();
        return {
          ...d,
          statut: "confirmee" as StatutDemande,
          groupeId: groupe.id,
          confirmeLe: new Date().toISOString(),
        };
      }
      return d;
    });
    return modifie ? next : liste;
  }

  useEffect(() => {
    persister(reconcilier(lireTout()));
    interval.current = setInterval(() => {
      setTout((prev) => {
        const next = reconcilier(prev);
        if (next !== prev) {
          try {
            localStorage.setItem(CLE, JSON.stringify(next));
          } catch {}
          return next;
        }
        return prev;
      });
    }, 3000);
    return () => {
      if (interval.current) clearInterval(interval.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function creer(data: NouvelleDemande): Demande {
    const now = new Date().toISOString();
    const demande: Demande = {
      ...data,
      id: crypto.randomUUID(),
      userId: user?.id ?? "anon",
      statut: "recherche",
      creeLe: now,
      payeLe: now,
    };
    persister([demande, ...tout]);
    return demande;
  }

  function majUne(id: string, patch: Partial<Demande>) {
    persister(tout.map((d) => (d.id === id ? { ...d, ...patch } : d)));
  }

  function annuler(id: string) {
    majUne(id, { statut: "annulee" });
  }
  function terminerDemo(id: string) {
    majUne(id, { statut: "terminee", termineLe: new Date().toISOString() });
  }
  function laisserAvis(id: string, note: number, commentaire: string) {
    majUne(id, { avis: { note, commentaire } });
  }

  function accepterMission(demandeId: string, groupeId: string) {
    majUne(demandeId, { statut: "confirmee", groupeId, confirmeLe: new Date().toISOString() });
  }

  function missionsDisponibles(groupe: Groupe): Demande[] {
    const { lat, lon, rayonKm } = groupe.zone;
    return tout
      .filter((d) => d.statut === "recherche" && d.adresse.lat != null && d.adresse.lon != null)
      .filter((d) => distanceKm(lat, lon, d.adresse.lat!, d.adresse.lon!) <= rayonKm)
      .sort((a, b) => new Date(a.creeLe).getTime() - new Date(b.creeLe).getTime());
  }

  function missionsDuGroupe(groupeId: string): Demande[] {
    return tout
      .filter((d) => d.groupeId === groupeId)
      .sort((a, b) => new Date(b.creeLe).getTime() - new Date(a.creeLe).getTime());
  }

  const demandes = tout
    .filter((d) => d.userId === (user?.id ?? "anon"))
    .sort((a, b) => new Date(b.creeLe).getTime() - new Date(a.creeLe).getTime());

  const getById = (id: string) => tout.find((d) => d.id === id);

  function groupeDe(d: Demande): InfoGroupe | undefined {
    if (!d.groupeId) return undefined;
    const demo = groupesDemo.find((g) => g.id === d.groupeId);
    if (demo) {
      return { nom: demo.nom, note: demo.note, nbAvis: demo.nbAvis, membres: demo.membres, referent: demo.referent, ville: demo.ville };
    }
    try {
      const arr = JSON.parse(localStorage.getItem(CLE_GROUPES) || "[]") as Groupe[];
      const g = arr.find((x) => x.id === d.groupeId);
      if (g) {
        const ref = g.membres[0] ? `${g.membres[0].prenom} ${g.membres[0].nom}` : "—";
        return { nom: g.nom, note: g.note, nbAvis: g.nbAvis, membres: g.membres.length, referent: ref, ville: g.zone.label };
      }
    } catch {}
    return undefined;
  }

  return (
    <DemandesContext.Provider
      value={{
        demandes,
        creer,
        getById,
        annuler,
        terminerDemo,
        laisserAvis,
        groupeDe,
        missionsDisponibles,
        missionsDuGroupe,
        accepterMission,
      }}
    >
      {children}
    </DemandesContext.Provider>
  );
}

export function useDemandes() {
  const ctx = useContext(DemandesContext);
  if (!ctx) throw new Error("useDemandes doit être utilisé dans <DemandesProvider>");
  return ctx;
}
