"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth, type Role } from "@/context/auth";
import { StarIcon } from "@/components/Icons";
import GoogleButton from "@/components/GoogleButton";

export default function ConnexionPage() {
  return (
    <Suspense fallback={<div className="container-site py-24" />}>
      <ConnexionInner />
    </Suspense>
  );
}

function ConnexionInner() {
  const router = useRouter();
  const params = useSearchParams();
  const suite = params.get("suite");
  const { user, pret, connecter, connecterAvecGoogle } = useAuth();
  const [form, setForm] = useState({ email: "", motDePasse: "" });
  const [erreur, setErreur] = useState("");

  function destination(role: Role) {
    if (suite) return suite;
    return role === "nettoyeur" ? "/espace-nettoyeur" : "/espace-client";
  }

  useEffect(() => {
    if (pret && user) router.replace(destination(user.role));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pret, user]);

  const maj = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErreur("");
    const res = connecter(form.email, form.motDePasse);
    if (!res.ok || !res.user) {
      setErreur(res.erreur ?? "Identifiants incorrects.");
      return;
    }
    router.push(destination(res.user.role));
  }

  function avecGoogle() {
    const res = connecterAvecGoogle("client");
    if (res.ok && res.user) router.push(destination(res.user.role));
  }

  return (
    <section className="container-site flex justify-center py-16 lg:py-24">
      <div className="w-full max-w-md">
        <p className="eyebrow justify-center">
          <StarIcon className="h-3.5 w-3.5 text-sunny" /> Connexion
        </p>
        <h1 className="mt-5 text-center text-4xl lg:text-5xl">Se connecter</h1>
        <p className="mt-3 text-center text-ink/60">Clients et nettoyeurs : accédez à votre espace.</p>

        <div className="mt-8 rounded-card bg-white p-7 shadow-[0_24px_60px_-40px_rgba(13,21,38,0.4)] lg:p-8">
          <GoogleButton onClick={avecGoogle} />
          <div className="my-6 flex items-center gap-4 text-xs text-ink/40">
            <span className="h-px flex-1 bg-ink/10" /> ou <span className="h-px flex-1 bg-ink/10" />
          </div>
          <form onSubmit={onSubmit}>
            <label className="block">
              <span className="label-champ">E-mail</span>
              <input type="email" className="champ" value={form.email} onChange={maj("email")} autoComplete="email" />
            </label>
            <label className="mt-5 block">
              <span className="label-champ">Mot de passe</span>
              <input type="password" className="champ" value={form.motDePasse} onChange={maj("motDePasse")} autoComplete="current-password" />
            </label>

            {erreur && <p className="mt-4 text-sm text-red-600">{erreur}</p>}

            <button type="submit" className="btn btn-dark mt-6 w-full">
              Se connecter
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-ink/60">
            Pas encore de compte ?{" "}
            <Link href="/inscription" className="font-semibold underline underline-offset-2">
              Créer un compte client
            </Link>
          </p>
        </div>
        <p className="mt-6 text-center text-sm text-ink/60">
          Vous êtes nettoyeur ?{" "}
          <Link href="/inscription-nettoyeur" className="font-semibold underline underline-offset-2">
            Inscrire mon groupe
          </Link>
        </p>
      </div>
    </section>
  );
}
