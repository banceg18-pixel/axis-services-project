"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth";
import { CheckIcon } from "@/components/Icons";

export default function ProfilPage() {
  const router = useRouter();
  const { user, majProfil, deconnecter } = useAuth();
  const [form, setForm] = useState({ prenom: "", nom: "", email: "", telephone: "" });
  const [enregistre, setEnregistre] = useState(false);

  useEffect(() => {
    if (user) setForm({ prenom: user.prenom, nom: user.nom, email: user.email, telephone: user.telephone });
  }, [user]);

  const maj = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    majProfil(form);
    setEnregistre(true);
    setTimeout(() => setEnregistre(false), 2500);
  }

  function seDeconnecter() {
    deconnecter();
    router.push("/");
  }

  return (
    <section className="container-site py-12 lg:py-16">
      <div className="mx-auto max-w-2xl">
        <p className="eyebrow">Mon profil</p>
        <h1 className="mt-4 text-4xl lg:text-5xl">Mes informations</h1>

        <form onSubmit={onSubmit} className="mt-8 rounded-card bg-white p-7 shadow-[0_24px_60px_-40px_rgba(13,21,38,0.4)] lg:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <label>
              <span className="label-champ">Prénom</span>
              <input className="champ" value={form.prenom} onChange={maj("prenom")} />
            </label>
            <label>
              <span className="label-champ">Nom</span>
              <input className="champ" value={form.nom} onChange={maj("nom")} />
            </label>
          </div>
          <label className="mt-5 block">
            <span className="label-champ">E-mail</span>
            <input type="email" className="champ" value={form.email} onChange={maj("email")} />
          </label>
          <label className="mt-5 block">
            <span className="label-champ">Téléphone</span>
            <input type="tel" className="champ" value={form.telephone} onChange={maj("telephone")} />
          </label>

          <div className="mt-6 flex items-center gap-4">
            <button type="submit" className="btn btn-dark">Enregistrer</button>
            {enregistre && (
              <span className="flex items-center gap-1.5 text-sm text-green-700">
                <CheckIcon className="h-4 w-4" /> Modifications enregistrées
              </span>
            )}
          </div>
        </form>

        <button type="button" onClick={seDeconnecter} className="btn btn-ghost mt-6 !text-red-600">
          Se déconnecter
        </button>
      </div>
    </section>
  );
}
