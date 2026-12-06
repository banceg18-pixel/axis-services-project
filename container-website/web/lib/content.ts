import type { Category, FaqGroup, HomeContent } from "./types";
import { featuredProducts } from "./products";

// Local content for the Simon Transit site, taken from simontransit.com. This
// is the single source of truth while the design is built; the WordPress
// adapter returns the same shape once the CMS is connected, so no component
// needs to change.

export const CATEGORIES: Category[] = [
  {
    slug: "stockage-standard",
    title: "Stockage standard",
    description:
      "Une large gamme de conteneurs maritimes Dry et High Cube, de 6 à 45 pieds, fabriqués en acier Corten et certifiés CSC. Idéaux pour le stockage de chantier, l'abri de jardin ou l'entreposage polyvalent.",
    image: "/images/famille-standard.jpg",
    intro:
      "C'est le conteneur qu'on vend le plus, et pour une bonne raison : il fait le travail sans complication. Dry ou High Cube, de 6 à 45 pieds, en acier Corten — le même acier qui résiste à la corrosion sur les navires. Certifié CSC, donc utilisable aussi bien sur chantier que pour de l'entreposage longue durée.",
    highlights: ["6 à 45 pieds", "Acier Corten", "Certifié CSC", "Neuf ou occasion"],
    specs: [
      ["Tailles", "6, 8, 10, 15, 20, 40 et 45 pieds"],
      ["Variantes", "Dry, Dry High Cube, High Cube Pallet Wide"],
      ["Hauteur intérieure", "2,39 m (Dry) · 2,69 m (High Cube)"],
      ["Volume utile", "~28 m³ en 20 pieds · ~67 m³ en 40 pieds High Cube"],
      ["Étanchéité", "Contrôlée wind & watertight avant livraison"],
      ["État", "Neuf (premier voyage) ou occasion contrôlée"],
    ],
    uses: "abri de jardin renforcé, stockage de chantier, réserve de matériel, archives, stock saisonnier, self-stockage.",
  },
  {
    slug: "stockage-frigorifique",
    title: "Stockage frigorifique",
    description:
      "Conteneurs Reefer et High Cube Reefer, de 10 à 45 pieds, de -25 °C à +25 °C. Conformes aux exigences de la chaîne du froid pour vos denrées et matériels sensibles.",
    image: "/images/famille-frigorifique.jpg",
    intro:
      "Là, on change de catégorie. Le Reefer maintient une température constante grâce à un groupe frigorifique intégré, alimenté sur secteur ou par groupe électrogène. Isolation renforcée, sol en caillebotis pour la circulation d'air, et régulation précise.",
    highlights: ["-25 °C à +25 °C", "10 à 45 pieds", "Norme HACCP", "Groupe froid intégré"],
    specs: [
      ["Tailles", "10, 20, 40 et 45 pieds High Cube"],
      ["Plage de température", "-25 °C à +25 °C, régulation continue"],
      ["Alimentation", "Secteur triphasé ou groupe électrogène, en continu"],
      ["Isolation", "Panneaux polyuréthane, portes à joints renforcés"],
      ["Norme", "Conforme aux exigences HACCP pour l'alimentaire"],
      ["Point de vigilance", "Consommation électrique permanente à prévoir"],
    ],
    uses: "produits frais et surgelés, fleurs, produits pharmaceutiques, événementiel, chambre froide temporaire.",
  },
  {
    slug: "stockage-specifique",
    title: "Stockage spécifique",
    description:
      "Open Side, Double Door ou Open Top, de 20 à 40 pieds, certifiés CSC. Le conteneur adapté à vos contraintes de chargement les plus techniques.",
    image: "/images/famille-specifique.jpg",
    intro:
      "Le conteneur classique n'a qu'une porte, à une extrémité. Parfois ça ne suffit pas. Open Side ouvre tout un côté, Double Door donne un accès aux deux bouts, Open Top se découvre par le dessus pour un chargement à la grue, et le Tank transporte du liquide en vrac.",
    highlights: ["20 et 40 pieds", "Open Side", "Double Door", "Open Top"],
    specs: [
      ["Open Side", "Ouverture latérale complète, 20 et 40 pieds"],
      ["Double Door", "Portes aux deux extrémités, 20 et 40 pieds"],
      ["Open Top", "Toit ouvrant bâché, chargement vertical possible"],
      ["Tank", "Citerne pour liquides alimentaires ou industriels"],
      ["Certification", "CSC, acier Corten"],
      ["Point de vigilance", "Un Open Side s'empile différemment d'un Dry standard"],
    ],
    uses: "chargement de pièces longues, accès fréquent, manutention par grue, machines volumineuses, liquides en vrac.",
  },
  {
    slug: "conteneurs-amenages",
    title: "Conteneurs aménagés",
    description:
      "Bureau de chantier, sanitaire, atelier ou local sur-mesure : nous aménageons votre conteneur selon votre activité et vos besoins spécifiques.",
    image: "/images/famille-amenages.jpg",
    intro:
      "Ici on ne vend plus une boîte en acier, mais un espace prêt à l'usage. On part du conteneur brut et on ajoute ce qu'il faut : isolation, cloisons, électricité, fenêtres, porte, revêtement de sol. Le résultat arrive fini, pas à finir.",
    highlights: ["Bureau", "Sanitaire", "Atelier", "Sur mesure"],
    specs: [
      ["Configurations", "Bureau, sanitaire, atelier, vestiaire, local technique"],
      ["Équipements", "Isolation, électricité, éclairage, fenêtres, porte piétonne"],
      ["Délai", "Plus long qu'un standard : comptez en semaines, pas en jours"],
      ["Sur mesure", "Cloisonnement et implantation étudiés avec vous"],
      ["Finitions", "Coloris RAL au choix, bardage possible"],
      ["Livraison", "Camion-grue, pose délicate, raccordements à votre charge"],
    ],
    uses: "bureau de chantier, base vie, sanitaires de site, atelier équipé, local associatif, point de vente éphémère.",
  },
];

export const FAQ: FaqGroup[] = [
  {
    title: "Commande & devis",
    items: [
      { q: "Comment obtenir un devis ?", a: "Via le formulaire de contact ou par téléphone. Réponse sous 24 h avec un prix ferme, transport et pose inclus." },
      { q: "Le devis est-il gratuit et sans engagement ?", a: "Oui. Le devis est gratuit, valable 30 jours, et ne vous engage à rien." },
      { q: "Puis-je commander plusieurs conteneurs en une fois ?", a: "Oui, et une remise sur volume est possible selon la quantité. Précisez-le au moment du devis." },
      { q: "Puis-je modifier ma commande après validation ?", a: "Oui, tant que le conteneur n'a pas été expédié. Contactez-nous dès que possible pour ajuster." },
      { q: "Proposez-vous des conteneurs sur mesure hors catalogue ?", a: "Oui, notamment pour les aménagements (bureau, atelier, sanitaire). Chaque demande spécifique est étudiée individuellement." },
      { q: "Vendez-vous aux particuliers comme aux professionnels ?", a: "Les deux. Un particulier qui cherche un abri de jardin renforcé est traité avec le même sérieux qu'une entreprise qui commande dix unités. Seule différence : les particuliers bénéficient du droit de rétractation prévu par le Code de la consommation." },
      { q: "Combien de temps mon devis reste-t-il valable ?", a: "30 jours. Passé ce délai, le prix peut évoluer selon la disponibilité du modèle et le coût du transport, mais nous vous le disons franchement avant de refaire un chiffrage." },
    ],
  },
  {
    title: "Livraison",
    items: [
      { q: "Quels sont les délais de livraison ?", a: "Comptez 5 à 10 jours ouvrés après validation du devis, selon votre région et la disponibilité du conteneur." },
      { q: "Livrez-vous partout en France ?", a: "Oui, sur toute la France métropolitaine, par camion-grue." },
      { q: "Le déchargement est-il inclus dans le prix ?", a: "Oui, la livraison inclut systématiquement le déchargement et la mise en place sur votre site." },
      { q: "Que se passe-t-il si l'accès est difficile (rue étroite, terrain en pente) ?", a: "Signalez-le dès le devis. On adapte le véhicule ou la méthode de pose en conséquence — mieux vaut le savoir avant que le jour de la livraison." },
      { q: "Puis-je suivre ma livraison ?", a: "Oui, on vous contacte pour convenir d'un créneau précis avant le jour J." },
      { q: "Faut-il être présent à la livraison ?", a: "Oui, ou quelqu'un de mandaté. La présence d'un interlocuteur permet de valider l'emplacement exact de pose et de vérifier l'état du conteneur avant le départ du chauffeur." },
      { q: "Que faire si mon terrain n'est pas stabilisé ?", a: "Signalez-le au devis. Sur sol meuble, on préconise des plots béton ou des rails de répartition sous les coins. Un conteneur posé sur terrain instable finit par se voiler, et les portes ne ferment plus correctement." },
    ],
  },
  {
    title: "Produits & types de conteneurs",
    items: [
      { q: "Quelle est la différence entre Dry et High Cube ?", a: "Le High Cube fait 30 cm de plus en hauteur (2,90 m contre 2,59 m). Ça compte si vous stockez des objets hauts ou aménagez l'intérieur." },
      { q: "Les conteneurs sont-ils étanches ?", a: "Oui, tous nos conteneurs sont contrôlés et certifiés étanches (wind & watertight) avant livraison." },
      { q: "Quelle taille choisir pour du stockage courant ?", a: "Le 20 pieds (28 m³) convient à la majorité des usages. Le 40 pieds est préférable pour de gros volumes ou du matériel encombrant." },
      { q: "Un conteneur frigorifique fonctionne-t-il sans électricité ?", a: "Non. Le groupe frigorifique a besoin d'une alimentation continue, secteur ou groupe électrogène." },
      { q: "Proposez-vous des conteneurs avec ouverture large (Open Side) ?", a: "Oui, en 20 et 40 pieds. Pratiques pour charger du long ou du large sans manœuvrer par l'arrière." },
      { q: "Peut-on empiler plusieurs conteneurs ?", a: "Oui, c'est prévu par conception : les coins ISO sont faits pour ça. Attention toutefois aux variantes Open Side, dont la structure latérale est modifiée et qui ne s'empilent pas de la même façon." },
    ],
  },
  {
    title: "Paiement & facturation",
    items: [
      { q: "Quels moyens de paiement acceptez-vous ?", a: "Virement bancaire et carte bancaire." },
      { q: "Le paiement se fait-il avant ou après la livraison ?", a: "Un acompte est demandé à la commande, le solde à la livraison (les modalités exactes figurent sur votre devis)." },
      { q: "Recevrai-je une facture avec TVA ?", a: "Oui, systématiquement. Facture conforme, TVA FR57822353405." },
    ],
  },
  {
    title: "Garantie & SAV",
    items: [
      { q: "Les conteneurs neufs sont-ils garantis ?", a: "Oui, garantie écrite sur l'étanchéité et l'intégrité structurelle." },
      { q: "Et les conteneurs d'occasion ?", a: "Ils sont contrôlés avant vente et garantis fonctionnels. L'état exact est indiqué sur la fiche produit, sans surprise à la livraison." },
      { q: "Que faire en cas de problème après livraison ?", a: "Contactez-nous sous 48 h. On intervient ou on remplace selon la nature du problème." },
      { q: "Puis-je percer ou souder mon conteneur après achat ?", a: "Techniquement oui, c'est votre bien. Sachez simplement que toute modification (ouverture, perçage, soudure) met fin à la garantie d'étanchéité et peut fragiliser la structure si elle touche un montant porteur." },
    ],
  },
  {
    title: "Location",
    items: [
      { q: "Proposez-vous la location de conteneurs ?", a: "Oui, en courte comme en longue durée." },
      { q: "Quelle est la durée minimale de location ?", a: "Généralement un mois, mais ça dépend du type de conteneur — demandez-nous au devis." },
      { q: "Puis-je acheter le conteneur après une période de location ?", a: "C'est possible selon les cas. Parlez-en avec nous dès le départ si l'option vous intéresse." },
    ],
  },
];

export const homeContent: HomeContent = {
  siteName: "Simon Transit",
  nav: [
    { label: "Accueil", href: "/" },
    { label: "Boutique", href: "/nos-conteneurs" },
    { label: "Nos types de conteneurs", href: "/nos-types-de-conteneurs" },
  ],
  hero: {
    title: "Le conteneur qu'il vous faut, livré chez vous",
    subtitle:
      "Achat, location et aménagement de conteneurs maritimes et de stockage. Standard, frigorifique ou sur-mesure — un devis clair sous 24 h.",
    ctaLabel: "Demander un devis",
    ctaHref: "/contact",
    image: "/images/hero.jpg",
  },
  features: [
    {
      index: "01",
      title: "Livraison 5 à 10 jours",
      description: "Partout en France, camion-grue inclus.",
      image: "/images/hero-2.jpg",
    },
    {
      index: "02",
      title: "Garantie écrite",
      description: "Étanchéité wind & watertight contrôlée avant chaque livraison.",
      image: "/images/intro-1.jpg",
    },
    {
      index: "03",
      title: "Devis en 24 h",
      description: "Réponse rapide, prix ferme tout compris : conteneur, transport et déchargement.",
      image: "/images/intro-2.jpg",
    },
    {
      index: "04",
      title: "Paiement sécurisé",
      description: "Virement ou carte, en toute confiance.",
      image: "/images/famille-specifique.jpg",
    },
  ],
  about: {
    title: "Simon Transit",
    paragraphs: [
      "Vente et location de conteneurs maritimes et de stockage, partout en France. Une entreprise à taille humaine, un interlocuteur unique, des prix annoncés sans mauvaise surprise.",
      "Un stock réel, un prix ferme transport et pose compris, et une date de livraison qu'on tient. Simon Transit vend et loue des conteneurs standards, frigorifiques, spécifiques et aménagés sur toute la France métropolitaine.",
    ],
    image: "/images/about.jpg",
  },
  products: {
    title: "Notre catalogue en stock",
    subtitle: "Un vrai stock disponible immédiatement, prix et disponibilité en temps réel.",
    items: featuredProducts(),
  },
  steps: {
    title: "Pourquoi choisir Simon Transit ?",
    items: [
      { index: "1", title: "Choisissez votre conteneur", description: "Standard, frigorifique ou sur-mesure dans notre catalogue." },
      { index: "2", title: "Devis personnalisé", description: "Un prix ferme et clair sous 24 h, sans frais cachés." },
      { index: "3", title: "Livraison & installation", description: "Transport par camion-grue et mise en place sur votre site." },
    ],
  },
  contact: {
    phone: "07 87 03 61 69",
    email: "contacts@simontransit.fr",
    address: "9 rue des Dix Arpents, 28380 Saint-Rémy-sur-Avre, France",
    company: "Simon Transit",
    legalForm: "Entreprise individuelle — Monsieur Willy Simon",
    siren: "822 353 405",
    vat: "FR57822353405",
    hours: "Lundi au vendredi, 8 h – 18 h",
  },
  stats: [
    { value: "1 850+", label: "Conteneurs livrés" },
    { value: "920+", label: "Clients accompagnés" },
    { value: "10+", label: "Années d'expérience" },
    { value: "4", label: "Familles de conteneurs" },
  ],
  cta: {
    title: "Besoin d'un conteneur ?",
    subtitle: "Décrivez-nous votre besoin : prix ferme, transport et mise au sol compris.",
    ctaLabel: "Demander un devis",
    ctaHref: "/contact",
    image: "/images/cta-bg.jpg",
  },
  footer: {
    tagline:
      "Simon Transit vend et loue des conteneurs maritimes et de stockage partout en France : standards, frigorifiques, spécifiques et aménagés. Devis ferme sous 24 h, transport et mise au sol inclus, conteneurs contrôlés avant chaque livraison.",
    columns: [
      {
        title: "L'entreprise",
        links: [
          { label: "Accueil", href: "/" },
          { label: "À propos", href: "/a-propos" },
          { label: "Contact", href: "/contact" },
          { label: "FAQ", href: "/faq" },
        ],
      },
      {
        title: "Nos services",
        links: [
          { label: "Nos conteneurs", href: "/nos-conteneurs" },
          { label: "Conteneurs aménagés", href: "/nos-conteneurs/conteneurs-amenages" },
          { label: "Traitement anti-corrosion", href: "/traitement-anti-corrosion" },
          { label: "Livraison & transport", href: "/systeme-de-transport" },
        ],
      },
      {
        title: "Informations",
        links: [
          { label: "Retours & remboursements", href: "/politique-de-retours-et-remboursements" },
          { label: "Confidentialité", href: "/politique-de-confidentialite" },
          { label: "Mentions légales", href: "/mentions-legales" },
          { label: "Paiement & sécurité", href: "/paiement-securite" },
        ],
      },
    ],
    legal: "© 2026 Simon Transit — Vente & location de conteneurs",
  },
};
