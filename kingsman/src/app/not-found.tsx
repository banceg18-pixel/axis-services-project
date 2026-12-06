import type { Metadata } from "next";
import Link from "next/link";
import { PageFrame } from "@/components/layout/LegalPage";
import { HelpCard, PageActions, PageHero } from "@/components/layout/PageHero";
import { Icon } from "@/components/ui/Icon";
import styles from "./not-found.module.css";

export const metadata: Metadata = {
  title: "Page introuvable",
  robots: { index: false },
};

const DESTINATIONS = [
  { label: "Le bonbon", text: "Ce qu'il contient, ce qu'il change.", href: "/#le-bonbon" },
  { label: "Les offres", text: "Découverte, Boîte ou Trio, dès 20 €.", href: "/#offres" },
  { label: "Les avis", text: "Ce qu'en disent ceux qui l'ont essayé.", href: "/#avis" },
  { label: "Questions fréquentes", text: "Prise, livraison, discrétion.", href: "/#questions" },
];

export default function NotFound() {
  return (
    <PageFrame>
      <PageHero
        watermark="404"
        title={
          <>
            Cette page s&apos;est <span className="accent">évaporée.</span>
          </>
        }
        text="Le lien est peut-être ancien, ou l'adresse mal saisie. Le bonbon, lui, est toujours là."
      >
        <PageActions primary={{ label: "Revenir à l'accueil", href: "/" }} secondary={{ label: "Voir les offres", href: "/#offres" }} />
      </PageHero>

      <section className={styles.links} aria-labelledby="destinations">
        <h2 id="destinations" className={styles.heading}>
          Où souhaitez-vous aller ?
        </h2>
        <ul>
          {DESTINATIONS.map((d, i) => (
            <li key={d.href}>
              <Link href={d.href} className={styles.card}>
                <span className={styles.num}>{String(i + 1).padStart(2, "0")}</span>
                <span className={styles.label}>{d.label}</span>
                <span className={styles.text}>{d.text}</span>
                <span className={styles.arrow} aria-hidden="true">
                  <Icon name="arrow" size={18} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <HelpCard />
    </PageFrame>
  );
}
