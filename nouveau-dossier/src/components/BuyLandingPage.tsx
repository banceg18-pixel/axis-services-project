import Link from "next/link";
import PopularProducts, { type PopularProduct } from "./shop/PopularProducts";
import LocationFinder from "./LocationFinder/LocationFinder";
import FaqAccordion from "./FaqAccordion";
import { getFaqItems, getProducts } from "@/server/data";
import type { FaqItem, Product } from "@/server/types";

/** Where "Nous rendre visite" (hero) leads: the finder with the map. */
const VISIT_ANCHOR = "nous-trouver";

const categories = [
  {
    id: "or",
    label: "Acheter de l'or",
    href: "/boutique/achat-or/",
    image: "/images/categories/acheter-or.png",
  },
  {
    id: "argent",
    label: "Acheter de l'argent",
    href: "/boutique/achat-argent/",
    image: "/images/categories/acheter-argent.png",
  },
  {
    id: "platine",
    label: "Acheter du platine et du palladium",
    href: "/boutique/achat-platine/",
    image: "/images/categories/acheter-platine.webp",
  },
  {
    id: "historique",
    label: "Acheter des pièces et des billets historiques",
    href: "/boutique/monnaie-historique/",
    image: "/images/categories/acheter-historique.png",
  },
  {
    id: "montres",
    label: "Acheter des montres",
    href: "/boutique/",
    image: "/images/categories/acheter-montres.webp",
  },
  {
    id: "bijoux",
    label: "Acheter des bijoux",
    href: "/boutique/",
    image: "/images/categories/acheter-bijoux.webp",
  },
];

/** Product feature → the short label its card shows. */
const CARD_SPECS: [feature: string, label: string][] = [
  ["Métal précieux", "Métal"],
  ["Poids", "Poids"],
  ["Pureté", "Pureté"],
];

function toPopularProduct(product: Product): PopularProduct {
  const cover = (product.images && product.images[0]) ?? null;
  return {
    id: product.id,
    path: product.path,
    name: product.name,
    // The 480 px WebP copy: the card shows it at ~200 px (see server/data.ts).
    image: cover ? { src: cover.src, webp: cover.cardWebp ?? cover.webp, alt: cover.alt ?? product.name } : null,
    specs: CARD_SPECS.flatMap(([feature, label]) => {
      let value = product.features?.[feature];
      if (!value) return [];
      // Compact cards: "999,9 ‰ (24 carats)" → "999,9 ‰" (the carats are on the
      // product page); "(1,55 g)" is kept but never split across two lines.
      if (feature === "Pureté") value = value.replace(/\s*\([^)]*\)/g, "");
      value = value.replace(/\([^)]*\)/g, (group) => group.replace(/ /g, " "));
      return [[label, value] as [string, string]];
    }),
    price: product.price,
    quantity: product.quantity,
  };
}

// The four questions that matter most before a purchase, in this order; any
// that is missing is replaced by the next question of the FAQ.
const BUY_FAQ_TOPICS = [/commande/i, /paiement/i, /livraison/i, /rendez-vous/i];

function pickBuyFaq(items: FaqItem[]): FaqItem[] {
  const picked: FaqItem[] = [];
  for (const topic of BUY_FAQ_TOPICS) {
    const match = items.find((item) => topic.test(item.question) && !picked.includes(item));
    if (match) picked.push(match);
  }
  for (const item of items) {
    if (picked.length >= 4) break;
    if (!picked.includes(item)) picked.push(item);
  }
  return picked.slice(0, 4);
}

export default async function BuyLandingPage() {
  const active = getProducts().filter((product) => product.active);
  // Twelve per metal: two full rows of six on desktop (fewer shown on smaller
  // screens so the last row is never half empty, see globals.css).
  const popular = (prefix: string) =>
    active.filter((product) => product.path.startsWith(prefix)).slice(0, 12).map(toPopularProduct);
  const gold = popular("/boutique/achat-or/");
  const silver = popular("/boutique/achat-argent/");
  const faq = pickBuyFaq(await getFaqItems());

  return (
    <main className="buy-page">
      {/* Same hero as the home page (theme markup): the photo as is, the text
          on the brand-blue panel, the whole height left below the header. */}
      <section className="glb-pagina-header buy-hero">
        <section className="hero-header accent-bar accent-bar--right">
          <div className="mobile-background accent-bar accent-bar--right">
            <picture>
              <source srcSet="/images/Dames_Ring_2000x1000-1800-da60d9ba5b.jpg" media="(min-width: 1800px)" />
              <source srcSet="/images/Dames_Ring_2000x1000-1200-d55ed7bde4.webp" type="image/webp" media="(min-width: 1200px)" />
              <source srcSet="/images/Dames_Ring_2000x1000-600-d1c257de0a.jpg" media="(min-width: 300px)" />
              <img
                src="/images/Dames_Ring_2000x1000-0012680caa.jpg"
                alt="Une spécialiste présente une bague en or à une cliente"
                fetchPriority="high"
                decoding="async"
              />
            </picture>
          </div>
          <div className="container content-container">
            <div className="row">
              <div className="col-md-8 offset-md-2 offset-lg-0 col-xl-6">
                <div className="hero-header__content">
                  <h1 className="text--wit">
                    Acheter chez
                    <br />
                    <strong>Maison Joubert</strong>
                  </h1>
                  <p>
                    Quiconque souhaite acheter des bijoux de luxe, des montres, des pièces de monnaie
                    historiques ou des métaux précieux a des exigences élevées. Ces biens ont une
                    valeur à la fois émotionnelle et matérielle. Chez nous, vous pouvez commander facilement, en
                    toute sécurité et en toute confiance.
                  </p>
                  <div className="buy-page__hero-actions">
                    <Link className="button button--cta" href="/boutique/">
                      Voir la boutique
                    </Link>
                    <a className="button buy-page__hero-ghost" href={`#${VISIT_ANCHOR}`}>
                      Nous rendre visite
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </section>

      <section className="buy-page__section buy-page__universe" aria-labelledby="buy-categories-title">
        <div className="buy-page__universe-text">
          <h2 id="buy-categories-title">Montrez qui vous êtes ou choisissez un bien de valeur</h2>
          <p>
            Découvrez nos pièces et lingots d&rsquo;or, d&rsquo;argent, de platine et de palladium,
            que vous fassiez votre premier achat ou que vous soyez connaisseur. Ou complétez
            votre collection de pièces et de billets de collection avec notre collection de monnaies
            historiques. Avec nos bijoux d&rsquo;occasion authentiques et nos montres de luxe, vous
            pouvez montrer qui vous êtes tout en faisant un achat durable.
            Grâce à la garantie de qualité et aux conseils personnalisés de nos spécialistes, vous
            savez toujours exactement ce que vous achetez.
          </p>
        </div>
        <div className="buy-page__categories">
          {categories.map((category) => (
            <Link key={category.id} href={category.href} className="buy-page__category">
              <img src={category.image} alt="" width={320} height={180} loading="lazy" />
              <span className="buy-page__category-label">
                <span>{category.label}</span>
                <span className="buy-page__category-arrow" aria-hidden="true">
                  →
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Image left, text right: the site's usual text + media block. */}
      <section className="glb-tekstblok-met-media padding tekstblok-50-50 tekstblok-50-50--flip">
        <div className="container">
          <div className="row">
            <div className="col-lg-6 col-xl-5 content">
              <div>
                <h2>
                  VENEZ VISITER LES SPÉCIALISTES DE LA&nbsp;<strong>VALEUR</strong>
                </h2>
                <p>
                  Vous souhaitez nous visiter&nbsp;? Aucun problème&nbsp;! À Maison Joubert, vous
                  êtes toujours le bienvenu dans notre boutique. Curieux de savoir si Maison Joubert
                  se trouve près de chez vous&nbsp;?
                </p>
                <Link className="button button--cta" href="/planifiez-votre-rendez-vous/">
                  Prendre un rendez-vous
                </Link>
              </div>
            </div>
            <div className="col-lg-6 media">
              <div className="accent-image">
                <picture>
                  <source srcSet="/images/Algemeen-3-1200-cb4272f242.webp" type="image/webp" media="(min-width: 600px)" />
                  <source srcSet="/images/Algemeen-3-600-6714906190.webp" type="image/webp" />
                  <img
                    src="/images/Algemeen-3-265330a07d.jpg"
                    alt="Une spécialiste Maison Joubert conseille une cliente en boutique"
                    loading="lazy"
                    decoding="async"
                    style={{ width: "100%", height: "auto", display: "block" }}
                  />
                </picture>
              </div>
            </div>
          </div>
        </div>
      </section>

      {gold.length > 0 || silver.length > 0 ? (
        <section className="buy-page__section buy-page__popular" aria-labelledby="buy-products-title">
          <h2 id="buy-products-title">Produits populaires</h2>
          <PopularProducts gold={gold} silver={silver} />
          <div className="buy-page__popular-more">
            <Link className="buy-page__all-link" href="/boutique/">
              Tout voir <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>
      ) : null}

      {/* Image left, text right. */}
      <section className="glb-tekstblok-met-media padding tekstblok-50-50 tekstblok-50-50--flip">
        <div className="container">
          <div className="row">
            <div className="col-lg-6 col-xl-5 content">
              <div>
                <h2>
                  POURQUOI ACHETER CHEZ <strong>MAISON JOUBERT</strong>&nbsp;?
                </h2>
                <div className="intro">
                  <p>
                    Vous pouvez compter sur notre expertise dans l&rsquo;achat et la vente de métaux
                    précieux, de bijoux, de pièces de monnaie et de billets de banque.
                  </p>
                </div>
                <p>
                  Dans notre boutique comme sur notre boutique en ligne, vous bénéficiez toujours de
                  l&rsquo;attention personnelle et du service professionnel dont vous avez besoin.
                  Vous profitez de notre connaissance du marché, de livraisons rapides et de prix
                  compétitifs. Vous pouvez compter sur nous, car nous tenons toujours nos promesses.
                </p>
              </div>
            </div>
            <div className="col-lg-6 media">
              <div className="accent-image">
                <picture>
                  <source
                    srcSet="/images/categories/preview-gouden-munten-400.webp"
                    type="image/webp"
                    media="(max-width: 599px)"
                  />
                  <img
                    src="/images/categories/preview-gouden-munten.jpg"
                    alt="Pièces et lingotins d'or dans les mains d'un client"
                    loading="lazy"
                    decoding="async"
                    style={{ width: "100%", height: "auto", display: "block" }}
                  />
                </picture>
              </div>
            </div>
          </div>
        </div>
      </section>

      {faq.length > 0 ? (
        // Questions left, image right; the full list is on /faq/.
        <section className="glb-tekstblok-met-media padding tekstblok-50-50 buy-page__faq">
          <div className="container">
            <div className="row">
              <div className="col-lg-6 col-xl-5 content">
                <div>
                  <h2>
                    QUESTIONS <strong>FRÉQUENTES</strong>
                  </h2>
                  <div className="faq">
                    <FaqAccordion items={faq} />
                  </div>
                  <Link className="button button--primary buy-page__faq-all" href="/faq/">
                    Afficher toutes les questions
                  </Link>
                </div>
              </div>
              <div className="col-lg-6 media">
                <div className="accent-image">
                  <picture>
                    <source
                      srcSet="/images/categories/zilveren-munten-1200.webp"
                      type="image/webp"
                      media="(min-width: 600px)"
                    />
                    <source
                      srcSet="/images/categories/zilveren-munten-600.webp"
                      type="image/webp"
                    />
                    <img
                      src="/images/categories/zilveren-munten-1200.jpg"
                      alt="Un client montre une pièce d'argent Maple Leaf"
                      loading="lazy"
                      decoding="async"
                      style={{ width: "100%", height: "auto", display: "block" }}
                    />
                  </picture>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <LocationFinder id={VISIT_ANCHOR} />
    </main>
  );
}
