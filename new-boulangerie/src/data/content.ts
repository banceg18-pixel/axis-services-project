// Every displayed text of the site — La Boulangerie de Paris (FR). Source: brand/BRAND GUIDELINES (mission, valeurs,
// slogan traduit à la demande de l'utilisateur : « Un goût de Paris, dans chaque bouchée », menu p.14). Fit-text viewBoxes are measured by scripts/measure-fit.mjs.
export const content = {
  loader: { first: "Cuiss", rest: "n " },
  shop: { title: "Les créations du jour" },
  productCard: { cta: "Je le veux" },
  home: {
    hero: {
      title: "La Boulangerie de Paris",
      fit: { viewBox: "-4 0 990 150", size: 120 },
      text: "Le savoir-faire boulanger parisien, entre tradition et modernité, pour des moments de plaisir chaque jour.",
      cta: { label: "Découvrir la boutique", href: "/framer-commerce" },
    },
    intro: ["Un goût de Paris,", "dans chaque", "bouchée."],
    introFit: { viewBox: "-6 0 730 450", size: 120 },
    about: {
      prefix: "Fait ",
      words: ["maison", "avec soin", "chaque jour", "maison"],
      text: "Offrir une expérience boulangère authentique, inspirée du savoir-faire parisien : des recettes fidèles aux traditions françaises, des ingrédients choisis sans compromis et un accueil qui réchauffe autant qu'il régale.",
      cta: { label: "Notre histoire", href: "/about" },
    },
    featured: {
      title: ["L'art boulanger", "au quotidien"],
      cards: [
        { number: "01", color: "var(--c-navy)", title: "Authenticité", text: "Des recettes fidèles aux traditions boulangères françaises, sans compromis sur la qualité des ingrédients." },
        { number: "02", color: "var(--c-gold)", title: "Savoir-faire", text: "Un artisanat maîtrisé, transmis avec soin : la gestuelle, le temps et l'attention au détail." },
        { number: "03", color: "var(--c-navy)", title: "Excellence", text: "Le détail parfait, l'œil exigeant : chaque produit, chaque visuel porté au plus haut niveau." },
        { number: "04", color: "var(--c-gold)", title: "Chaleur", text: "Un accueil humain, des espaces conviviaux, une maison qui réchauffe autant qu'elle régale." },
      ],
    },
    quote: "Des recettes fidèles aux traditions boulangères françaises, façonnées chaque matin pour vos plus beaux moments",
    ticker: "La Boulangerie de Paris",
    popular: {
      title: ["Nos", " incontournables"],
      fit: { viewBox: "-4 0 536 100", size: 80 },
      desktop: ["croissant", "pain-au-chocolat", "paris-brest"],
      compact: ["croissant", "pain-au-chocolat", "paris-brest", "baguette-tradition"],
    },
    cta: {
      title: "Suivez nos fournées",
      text: "Nouveautés, éditions de saison et petites attentions : retrouvez La Boulangerie de Paris sur les réseaux.",
      button: "Nous suivre",
    },
  },
  about: {
    hero: {
      words: [
        { text: "Notre", viewBox: "0 0 216 100", size: 80 },
        { text: "maison ", viewBox: "0 0 222 100", size: 80 },
        { text: "parisienne", viewBox: "0 0 236 100", size: 80 },
      ],
      phone: { before: "Notre maison ", strong: "parisienne" },
      subtitle: "Devenir une référence de la boulangerie artisanale moderne, reconnue pour l'excellence de ses produits et la richesse de son identité.",
    },
    intro: "Une boulangerie artisanale premium qui valorise le savoir-faire traditionnel français dans un univers chaleureux, authentique et résolument contemporain",
    ticker: "Un goût de Paris, dans chaque bouchée",
    quality: [
      { title: "Authenticité", text: "Des recettes fidèles aux traditions boulangères françaises, sans compromis sur la qualité des ingrédients.", number: "01.", image: "about/quality-1" },
      { title: "Savoir-faire", text: "Un artisanat maîtrisé, transmis avec soin : la gestuelle, le temps et l'attention au détail.", number: "02.", image: "about/quality-2" },
      { title: "Excellence", text: "Le détail parfait, l'œil exigeant : chaque produit porté au plus haut niveau.", number: "03.", image: "about/quality-3" },
      { title: "Chaleur", text: "Un accueil humain, des espaces conviviaux, une marque qui réchauffe autant qu'elle régale.", number: "04.", image: "about/quality-4" },
    ],
    members: "Les mains de la maison",
  },
} as const;
