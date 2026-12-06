"use client";

/**
 * Stockage SIMULÉ du groupe de nettoyeurs (localStorage).
 * Un compte "nettoyeur" (le référent) possède un groupe d'au moins 3 membres.
 */

import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "./auth";

export type Membre = { prenom: string; nom: string; telephone: string };

export type Zone = { label: string; lat: number; lon: number; rayonKm: number };

export type Groupe = {
  id: string;
  userId: string; // référent
  nom: string;
  membres: Membre[];
  zone: Zone;
  jours: string[]; // ex. ["lundi", "mardi"]
  plageDebut: string; // "08:00"
  plageFin: string; // "18:00"
  statutVerification: "en_verification" | "verifie";
  note: number;
  nbAvis: number;
  creeLe: string;
};

const CLE = "sparkles_groupes";

type NouveauGroupe = Omit<Groupe, "id" | "userId" | "statutVerification" | "note" | "nbAvis" | "creeLe">;

type GroupeContextType = {
  monGroupe: Groupe | null;
  pret: boolean;
  creerGroupe: (data: NouveauGroupe) => Groupe;
  majGroupe: (patch: Partial<NouveauGroupe>) => void;
  getGroupeById: (id: string) => Groupe | undefined;
};

const GroupeContext = createContext<GroupeContextType | null>(null);

function lireTout(): Groupe[] {
  try {
    const v = localStorage.getItem(CLE);
    return v ? (JSON.parse(v) as Groupe[]) : [];
  } catch {
    return [];
  }
}

export function GroupeProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [tout, setTout] = useState<Groupe[]>([]);
  const [pret, setPret] = useState(false);

  useEffect(() => {
    setTout(lireTout());
    setPret(true);
  }, []);

  function persister(next: Groupe[]) {
    setTout(next);
    try {
      localStorage.setItem(CLE, JSON.stringify(next));
    } catch {}
  }

  const monGroupe = tout.find((g) => g.userId === user?.id) ?? null;

  function creerGroupe(data: NouveauGroupe): Groupe {
    const groupe: Groupe = {
      ...data,
      id: crypto.randomUUID(),
      userId: user?.id ?? "anon",
      statutVerification: "en_verification",
      note: 5,
      nbAvis: 0,
      creeLe: new Date().toISOString(),
    };
    // remplace un éventuel groupe existant pour ce référent
    persister([...tout.filter((g) => g.userId !== groupe.userId), groupe]);
    return groupe;
  }

  function majGroupe(patch: Partial<NouveauGroupe>) {
    if (!monGroupe) return;
    persister(tout.map((g) => (g.id === monGroupe.id ? { ...g, ...patch } : g)));
  }

  const getGroupeById = (id: string) => tout.find((g) => g.id === id);

  return (
    <GroupeContext.Provider value={{ monGroupe, pret, creerGroupe, majGroupe, getGroupeById }}>
      {children}
    </GroupeContext.Provider>
  );
}

export function useGroupe() {
  const ctx = useContext(GroupeContext);
  if (!ctx) throw new Error("useGroupe doit être utilisé dans <GroupeProvider>");
  return ctx;
}
