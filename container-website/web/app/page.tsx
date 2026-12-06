import { getHomeContent } from "@/lib/wordpress";
import { CATEGORIES } from "@/lib/content";
import Hero from "@/components/sections/Hero";
import Features from "@/components/sections/Features";
import Categories from "@/components/sections/Categories";
import Products from "@/components/sections/Products";
import Steps from "@/components/sections/Steps";
import About from "@/components/sections/About";
import Stats from "@/components/sections/Stats";
import FaqPreview from "@/components/sections/FaqPreview";
import JoinCTA from "@/components/sections/JoinCTA";

// The four questions shown on the original home page.
const HOME_FAQ = [
  { q: "Quels sont les délais de livraison ?", a: "5 à 10 jours ouvrés après validation du devis, selon votre région et la disponibilité du modèle." },
  { q: "Le déchargement est-il inclus ?", a: "Oui, systématiquement. Nos camions sont équipés d'une grue : le conteneur est déposé à l'emplacement convenu." },
  { q: "Quelle différence entre Dry et High Cube ?", a: "Le High Cube offre 30 cm de hauteur intérieure en plus (2,69 m contre 2,39 m). Utile pour du matériel haut ou un aménagement." },
  { q: "Livrez-vous partout en France ?", a: "Oui, sur toute la France métropolitaine. Signalez-nous simplement les accès difficiles dès le devis." },
];

export default async function HomePage() {
  const c = await getHomeContent();
  return (
    <>
      <Hero hero={c.hero} />
      <Features features={c.features} />
      <Categories categories={CATEGORIES} />
      <Products products={c.products} />
      <Steps steps={c.steps} />
      <About about={c.about} />
      <Stats stats={c.stats} />
      <FaqPreview items={HOME_FAQ} />
      <JoinCTA cta={c.cta} />
    </>
  );
}
