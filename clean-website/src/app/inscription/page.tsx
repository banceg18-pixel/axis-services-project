"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth";
import { StarIcon } from "@/components/Icons";
import GoogleButton from "@/components/GoogleButton";

export default function InscriptionPage() {
  const router = useRouter();
  const { user, pret, inscrire, connecterAvecGoogle } = useAuth();
  const [form, setForm] = useState({ prenom: "", nom: "", email: "", telephone: "", motDePasse: "" });
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    if (pret && user) router.replace("/espace-client");
  }, [pret, user, router]);

  const maj = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErreur("");
    if (!form.prenom || !form.nom || !form.email || !form.telephone || !form.motDePasse) {
      setErreur("Merci de remplir tous les champs.");
      return;
    }
    if (form.motDePasse.length < 6) {
      setErreur("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }
    setEnvoi(true);
    const res = inscrire({ ...form, role: "client" });
    if (!res.ok) {
      setEnvoi(false);
      setErreur(res.erreur ?? "Une erreur est survenue.");
      return;
    }
    router.push("/espace-client");
  }

  function avecGoogle() {
    const res = connecterAvecGoogle("client");
    if (res.ok) router.push("/espace-client");
  }

  return (
    <section className="container-site flex justify-center py-16 lg:py-24">
      <div className="w-full max-w-md">
        <p className="eyebrow justify-center">
          <StarIcon className="h-3.5 w-3.5 text-sunny" /> Espace client
        </p>
        <h1 className="mt-5 text-center text-4xl lg:text-5xl">Créer mon compte</h1>
        <p className="mt-3 text-center text-ink/60">Réservez une équipe de nettoyage en quelques minutes.</p>

        <div className="mt-8 rounded-card bg-white p-7 shadow-[0_24px_60px_-40px_rgba(13,21,38,0.4)] lg:p-8">
          <GoogleButton onClick={avecGoogle} />
          <div className="my-6 flex items-center gap-4 text-xs text-ink/40">
            <span className="h-px flex-1 bg-ink/10" /> ou <span className="h-px flex-1 bg-ink/10" />
          </div>
          <form onSubmit={onSubmit}>
          <div className="grid gap-5 sm:grid-cols-2">
            <label>
              <span className="label-champ">Prénom</span>
              <input className="champ" value={form.prenom} onChange={maj("prenom")} autoComplete="given-name" />
            </label>
            <label>
              <span className="label-champ">Nom</span>
              <input className="champ" value={form.nom} onChange={maj("nom")} autoComplete="family-name" />
            </label>
          </div>
          <label className="mt-5 block">
            <span className="label-champ">E-mail</span>
            <input type="email" className="champ" value={form.email} onChange={maj("email")} autoComplete="email" />
          </label>
          <label className="mt-5 block">
            <span className="label-champ">Téléphone</span>
            <input type="tel" className="champ" value={form.telephone} onChange={maj("telephone")} autoComplete="tel" placeholder="06 12 34 56 78" />
          </label>
          <label className="mt-5 block">
            <span className="label-champ">Mot de passe</span>
            <input type="password" className="champ" value={form.motDePasse} onChange={maj("motDePasse")} autoComplete="new-password" placeholder="6 caractères minimum" />
          </label>

          {erreur && <p className="mt-4 text-sm text-red-600">{erreur}</p>}

          <button type="submit" disabled={envoi} className="btn btn-dark mt-6 w-full disabled:opacity-60">
            {envoi ? "Création…" : "Créer mon compte"}
          </button>

          <p className="mt-5 text-center text-sm text-ink/60">
            Déjà un compte ?{" "}
            <Link href="/connexion" className="font-semibold underline underline-offset-2">
              Se connecter
            </Link>
          </p>
          </form>
        </div>
        <p className="mt-6 text-center text-sm text-ink/60">
          Vous êtes nettoyeur ?{" "}
          <Link href="/inscription-nettoyeur" className="font-semibold underline underline-offset-2">
            Inscrire mon groupe
          </Link>
        </p>
        <p className="mt-3 text-center text-xs text-ink/40">
          Démo : les comptes sont stockés dans votre navigateur. Le bouton Google est simulé.
        </p>
      </div>
    </section>
  );
}
