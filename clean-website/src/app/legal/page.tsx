import type { Metadata } from "next";
import { StarIcon } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Mentions légales & Confidentialité",
  description: "Mentions légales, conditions d'utilisation et politique de confidentialité (RGPD) de Sparkles.",
};

const sections = [
  {
    h: "Éditeur du site",
    p: [
      "Sparkles (projet en cours de développement). Les présentes informations sont fournies à titre d'exemple et seront complétées avant toute mise en service commerciale.",
      "Contact : bonjour@sparkles.fr",
    ],
  },
  {
    h: "Hébergement",
    p: ["Le site est hébergé par Vercel Inc. Les informations d'hébergement définitives seront précisées à l'ouverture du service."],
  },
  {
    h: "Données personnelles (RGPD)",
    p: [
      "Sparkles collecte uniquement les données nécessaires au service : identité, coordonnées, adresse du logement et informations de la prestation. La géolocalisation sert exclusivement à rapprocher votre demande des équipes de votre secteur.",
      "Conformément au RGPD, vous disposez d'un droit d'accès, de rectification, d'effacement et d'opposition sur vos données. Pour l'exercer : bonjour@sparkles.fr.",
      "Les données ne sont ni vendues ni cédées à des tiers à des fins publicitaires.",
    ],
  },
  {
    h: "Cookies",
    p: ["Le site utilise le strict nécessaire au bon fonctionnement du service. Aucun cookie publicitaire n'est déposé."],
  },
  {
    h: "Conditions d'utilisation (CGU / CGV)",
    p: [
      "Sparkles met en relation des particuliers avec des groupes de nettoyeurs indépendants. Le paiement est encaissé à la réservation et sécurisé jusqu'à la réalisation de la prestation.",
      "Les conditions générales complètes (annulation, remboursement, responsabilités) seront publiées avant l'ouverture du service.",
    ],
  },
];

export default function LegalPage() {
  return (
    <>
      <section className="container-site pb-6 pt-14 lg:pt-20">
        <p className="eyebrow">
          <StarIcon className="h-3.5 w-3.5 text-sunny" /> Informations légales
        </p>
        <h1 className="mt-6 text-4xl leading-tight sm:text-5xl lg:text-6xl">
          Mentions légales &amp; confidentialité
        </h1>
        <p className="mt-4 text-sm text-ink/50">Dernière mise à jour : octobre 2025 — document provisoire (projet en développement).</p>
      </section>

      <section className="container-site pb-24">
        <div className="mx-auto max-w-3xl">
          {sections.map((s) => (
            <div key={s.h} className="mt-10">
              <h2 className="text-2xl lg:text-3xl">{s.h}</h2>
              {s.p.map((para) => (
                <p key={para} className="mt-4 text-ink/70">{para}</p>
              ))}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
