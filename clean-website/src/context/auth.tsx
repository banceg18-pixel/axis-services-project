"use client";

/**
 * Authentification SIMULÉE (démo front-end).
 * Les comptes sont stockés dans le localStorage du navigateur — AUCUNE sécurité réelle.
 * Le bouton « Continuer avec Google » est également SIMULÉ : le vrai Google OAuth
 * nécessitera un backend (NextAuth/Auth.js) + des identifiants Google Cloud.
 */

import { createContext, useContext, useEffect, useState } from "react";

export type Role = "client" | "nettoyeur";

export type Utilisateur = {
  id: string;
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  role: Role;
};

type Compte = Utilisateur & { motDePasse: string };
type Inscription = Omit<Utilisateur, "id"> & { motDePasse: string };
type Resultat = { ok: boolean; erreur?: string; user?: Utilisateur };

type AuthContextType = {
  user: Utilisateur | null;
  pret: boolean;
  inscrire: (data: Inscription) => Resultat;
  connecter: (email: string, motDePasse: string) => Resultat;
  connecterAvecGoogle: (role: Role) => Resultat;
  deconnecter: () => void;
  majProfil: (data: Partial<Omit<Utilisateur, "id" | "role">>) => void;
};

const CLE_USER = "sparkles_user";
const CLE_USERS = "sparkles_users";

const AuthContext = createContext<AuthContextType | null>(null);

function lire<T>(cle: string, fallback: T): T {
  try {
    const v = localStorage.getItem(cle);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Utilisateur | null>(null);
  const [pret, setPret] = useState(false);

  useEffect(() => {
    setUser(lire<Utilisateur | null>(CLE_USER, null));
    setPret(true);
  }, []);

  function persister(u: Utilisateur | null) {
    setUser(u);
    try {
      if (u) localStorage.setItem(CLE_USER, JSON.stringify(u));
      else localStorage.removeItem(CLE_USER);
    } catch {}
  }

  function sansMotDePasse(c: Compte): Utilisateur {
    const { motDePasse: _m, ...reste } = c;
    void _m;
    return reste;
  }

  function inscrire(data: Inscription): Resultat {
    const users = lire<Compte[]>(CLE_USERS, []);
    if (users.some((u) => u.email.toLowerCase() === data.email.toLowerCase())) {
      return { ok: false, erreur: "Un compte existe déjà avec cet e-mail." };
    }
    const compte: Compte = { ...data, id: crypto.randomUUID() };
    try {
      localStorage.setItem(CLE_USERS, JSON.stringify([...users, compte]));
    } catch {}
    const u = sansMotDePasse(compte);
    persister(u);
    return { ok: true, user: u };
  }

  function connecter(email: string, motDePasse: string): Resultat {
    const users = lire<Compte[]>(CLE_USERS, []);
    const trouve = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!trouve) return { ok: false, erreur: "Aucun compte trouvé avec cet e-mail." };
    if (trouve.motDePasse !== motDePasse) return { ok: false, erreur: "Mot de passe incorrect." };
    const u = sansMotDePasse(trouve);
    persister(u);
    return { ok: true, user: u };
  }

  function connecterAvecGoogle(role: Role): Resultat {
    // SIMULATION : connecte un compte Google de démonstration selon le rôle.
    const email = `demo.google.${role}@gmail.com`;
    const users = lire<Compte[]>(CLE_USERS, []);
    let compte = users.find((u) => u.email === email);
    if (!compte) {
      compte = {
        id: crypto.randomUUID(),
        prenom: role === "nettoyeur" ? "Alex" : "Sam",
        nom: "Martin",
        email,
        telephone: "",
        role,
        motDePasse: "__google__",
      };
      try {
        localStorage.setItem(CLE_USERS, JSON.stringify([...users, compte]));
      } catch {}
    }
    const u = sansMotDePasse(compte);
    persister(u);
    return { ok: true, user: u };
  }

  function deconnecter() {
    persister(null);
  }

  function majProfil(data: Partial<Omit<Utilisateur, "id" | "role">>) {
    if (!user) return;
    const maj = { ...user, ...data };
    persister(maj);
    try {
      const users = lire<Compte[]>(CLE_USERS, []);
      const next = users.map((u) => (u.id === user.id ? { ...u, ...data } : u));
      localStorage.setItem(CLE_USERS, JSON.stringify(next));
    } catch {}
  }

  return (
    <AuthContext.Provider
      value={{ user, pret, inscrire, connecter, connecterAvecGoogle, deconnecter, majProfil }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth doit être utilisé dans <AuthProvider>");
  return ctx;
}
