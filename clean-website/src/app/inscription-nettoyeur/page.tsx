"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth";
import { CheckIcon, StarIcon } from "@/components/Icons";
import GoogleButton from "@/components/GoogleButton";

export default function InscriptionNettoyeurPage() {
  const router = useRouter();
  const { user, pret, inscrire, connecterAvecGoogle } = useAuth();
  const [form, setForm] = useState({ prenom: "", nom: "", email: "", telephone: "", motDePasse: "" });
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    if (pret && user) router.replace(user.role === "nettoyeur" ? "/espace-nettoyeur" : "/espace-client");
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
    const res = inscrire({ ...form, role: "nettoyeur" });
    if (!res.ok) {
      setEnvoi(false);
      setErreur(res.erreur ?? "Une erreur est survenue.");
      return;
    }
    router.push("/espace-nettoyeur/mon-groupe");
  }

  function avecGoogle() {
    const res = connecterAvecGoogle("nettoyeur");
    if (res.ok) router.push("/espace-nettoyeur/mon-groupe");
  }

  return (
    <section className="container-site py-16 lg:py-24">
      <div className="mx-auto grid max-w-4xl items-center gap-12 lg:grid-cols-2">
        <div>
          <p className="eyebrow">
            <StarIcon className="h-3.5 w-3.5 text-sunny" /> Espace nettoyeurs
          </p>
          <h1 className="mt-5 text-4xl lg:text-6xl">Inscrivez votre groupe</h1>
          <p className="mt-5 text-ink/65">
            Créez votre compte de référent, puis constituez votre groupe d'au moins 3 nettoyeurs.
            Vous définirez ensuite votre zone et vos disponibilités.
          </p>
          <ul className="mt-8 space-y-3">
            {[
              "Des missions près de chez vous",
              "Vous acceptez les missions qui vous conviennent",
              "Paiement sécurisé, réglé après la prestation",
            ].map((t) => (
              <li key={t} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-periwinkle text-ink">
                  <CheckIcon className="h-3.5 w-3.5" />
                </span>
                <span className="text-ink/80">{t}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="rounded-card bg-white p-7 shadow-[0_24px_60px_-40px_rgba(13,21,38,0.4)] lg:p-8">
            <GoogleButton onClick={avecGoogle} />
            <div className="my-6 flex items-center gap-4 text-xs text-ink/40">
              <span className="h-px flex-1 bg-ink/10" /> ou <span className="h-px flex-1 bg-ink/10" />
            </div>
            <form onSubmit={onSubmit}>
              <div className="grid gap-5 sm:grid-cols-2">
                <label>
                  <span className="label-champ">Prénom (référent)</span>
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
                <span className="label-champ">Téléphone (référent)</span>
                <input type="tel" className="champ" value={form.telephone} onChange={maj("telephone")} placeholder="06 12 34 56 78" />
              </label>
              <label className="mt-5 block">
                <span className="label-champ">Mot de passe</span>
                <input type="password" className="champ" value={form.motDePasse} onChange={maj("motDePasse")} autoComplete="new-password" placeholder="6 caractères minimum" />
              </label>

              {erreur && <p className="mt-4 text-sm text-red-600">{erreur}</p>}

              <button type="submit" disabled={envoi} className="btn btn-dark mt-6 w-full disabled:opacity-60">
                {envoi ? "Création…" : "Continuer vers mon groupe"}
              </button>
            </form>

            <p className="mt-5 text-center text-sm text-ink/60">
              Déjà inscrit ?{" "}
              <Link href="/connexion" className="font-semibold underline underline-offset-2">
                Se connecter
              </Link>
            </p>
          </div>
          <p className="mt-3 text-center text-xs text-ink/40">
            Démo : comptes stockés dans le navigateur. Bouton Google simulé.
          </p>
        </div>
      </div>
    </section>
  );
}
