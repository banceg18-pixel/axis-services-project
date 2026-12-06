import type { SiteContent } from "./types";

/**
 * ALL Kingsman copy lives here. Items marked `provisional: true` (or listed in
 * docs/content-to-replace.md) are placeholders written from the client's
 * documents; they must be validated before going live.
 *
 * Health wording: claims of treating a disease (impotence, infertility,
 * premature ejaculation, HIV…) found in the client's documents are NOT used.
 * See docs/art-direction.md §7.
 */

// Single contact, WhatsApp only (client, 15/10/2026): no phone calls.
const WHATSAPP = { display: "+33 6 40 87 07 40", e164: "+33640870740" };
const WA_TEXT = encodeURIComponent("Bonjour, j'ai une question sur Kingsman Candy.");
/** Contact e-mail (client, 14/10/2026) */
export const EMAIL = "kingsmanaphro@gmail.com";
/** WhatsApp number in wa.me format (digits only) — also used as order fallback */
export const WHATSAPP_NUMBER = WHATSAPP.e164.slice(1);
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${WA_TEXT}`;

// Orders are taken online (brief 13/10/2026): every "Commander" leads to the offers.
const order = { label: "Commander", href: "#offres" } as const;

export const site: SiteContent = {
  meta: {
    // NEXT_PUBLIC_SITE_URL (final domain) if set, else the Vercel production
    // domain (system variable, build time), else a placeholder.
    siteUrl:
      process.env.NEXT_PUBLIC_SITE_URL ??
      (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://kingsman-candy.example"),
    // meta title / description from the client document
    title: "Kingsman Candy : un bonbon aphrodisiaque pour les hommes",
    description:
      "Aphrodisiaque et complément alimentaire masculin 100% naturel, le bonbon Kingsman vous garantit 100% de plaisir au lit.",
    ogImage: "/og-kingsman.jpg",
  },

  brand: {
    name: "Kingsman",
    logo: { kind: "media", name: "logo", alt: "Kingsman" },
    homeHref: "/",
  },

  nav: {
    links: [
      { label: "Le bonbon", href: "#le-bonbon" },
      { label: "Le rituel", href: "#rituel" },
      { label: "Offres", href: "#offres" },
      { label: "Avis", href: "#avis" },
    ],
    cta: order,
    menuLabel: "Ouvrir le menu",
    closeLabel: "Fermer le menu",
  },

  stickyCta: {
    kicker: "Kingsman Candy",
    value: "Dès 20 €",
    cta: order,
  },

  ageNotice: {
    text: "Ce site présente un complément alimentaire réservé aux adultes (18 ans et plus).",
    accept: "J'ai compris",
  },

  hero: {
    proof: [],
    title: "Réveillez\nle *roi* en vous.",
    lead: "Plus d'énergie ? Plus de désir ? Plus d'endurance ?",
    text: "Kingsman Candy, le bonbon aphrodisiaque à laisser fondre 30 minutes avant, aux plantes réputées pour la vigueur masculine.",
    cta: order,
    secondary: { label: "Découvrir le bonbon", href: "#le-bonbon" },
    priceHint: "Dès 20 € · Paiement sécurisé par carte · Envoi discret",
    layout: "stage",
    // client photo: Kingsman sachets on black satin (the product is in the
    // picture itself, so no floating cut-outs on top)
    background: { kind: "media", name: "hero-night", alt: "Bonbons Kingsman dans leurs sachets blancs sur un satin noir" },
    focal: "52% 38%",
    flip: false,
  },

  marquee: {
    eyebrow: "La signature Kingsman",
    speed: 60,
    items: [
      { kind: "word", label: "Energy" },
      { kind: "word", label: "Healthy" },
      { kind: "word", label: "Powerful" },
      { kind: "word", label: "Fabriqué en Malaisie" },
      { kind: "word", label: "À base de plantes" },
      { kind: "word", label: "Sans colorant" },
      { kind: "word", label: "Sans conservateur" },
      { kind: "word", label: "Emballage discret" },
    ],
  },

  intro: {
    id: "le-bonbon",
    eyebrow: "Le bonbon du bonheur",
    title: "Un seul bonbon.\n*Et la nuit vous appartient.*",
    text: "On le laisse fondre lentement, sans le croquer, 30 minutes à 1 heure avant le moment venu. Pas d'eau, pas de comprimé, pas de rituel compliqué.",
  },

  stack: {
    bgWords: ["KINGS", "MAN"],
    carbon: true,
    labels: {
      prev: "Carte précédente",
      next: "Carte suivante",
      region: "Le coffret Kingsman, en quatre cartes",
      close: "Revenir au recto",
    },
    cards: [
      {
        id: "bonbon",
        flipLabel: "Voir la composition",
        front: {
          kind: "product",
          brand: "Kingsman",
          brandSub: "Energy · Healthy · Powerful",
          image: { kind: "media", name: "sachet-hd", alt: "Bonbon Kingsman dans son sachet blanc imprimé du lion couronné" },
          labels: [
            { name: "Tongkat Ali", role: "Vigueur" },
            { name: "Ginseng", role: "Énergie" },
            { name: "Maca", role: "Désir" },
            { name: "Café", role: "Éveil" },
          ],
          title: "Le bonbon royal",
          text: "Un bonbon, des plantes reconnues",
        },
        back: {
          logo: "Kingsman",
          rows: [
            {
              label: "Composition",
              value:
                "Tongkat Ali (Eurycoma longifolia), Panax ginseng, café, maca (Lepidium meyenii), Cynomorium songaricum, fructose.",
              strong: true,
            },
            { label: "Format", value: "Bonbon à sucer, en sachet individuel." },
            { label: "Origine", value: "Fabriqué en Malaisie." },
          ],
          footnote: "D'après la fiche du fabricant — composition à confirmer.",
        },
      },
      {
        id: "etincelle",
        flipLabel: "Voir l'actif",
        front: {
          kind: "photo",
          image: { kind: "media", name: "box-closeup", alt: "Coffret Kingsman noir au liseré orange et son bonbon, sur satin noir" },
          focal: "40% 50%",
          title: "L'Étincelle",
          subtitle: "Le désir s'éveille",
          text: "Maca et ginseng, utilisés depuis des siècles.",
        },
        back: {
          logo: "Kingsman",
          rows: [
            { label: "Actifs", value: "Maca (Lepidium meyenii) & Panax ginseng", strong: true },
            {
              label: "Usage traditionnel",
              value: "Plantes des pharmacopées andine et asiatique, utilisées pour soutenir l'énergie et la libido.",
            },
            { label: "Dans Kingsman", value: "Associés au café pour un coup d'éclat rapide." },
          ],
          footnote: "Usages traditionnels : ce ne sont pas des allégations de santé validées.",
        },
      },
      {
        id: "puissance",
        flipLabel: "Voir l'actif",
        front: {
          kind: "photo",
          image: { kind: "media", name: "box-angle", alt: "Coffret Kingsman de trois quarts, liseré orange lumineux, sur satin gris" },
          focal: "62% 40%",
          title: "La Puissance",
          subtitle: "Vigueur & tonus",
          text: "Le Tongkat Ali, racine phare de Malaisie.",
        },
        back: {
          logo: "Kingsman",
          rows: [
            { label: "Actif", value: "Tongkat Ali (Eurycoma longifolia)", strong: true },
            {
              label: "Usage traditionnel",
              value: "Racine emblématique d'Asie du Sud-Est, traditionnellement associée à la vigueur masculine.",
            },
            { label: "Dans Kingsman", value: "Actif principal de la formule, selon la fiche produit." },
          ],
          footnote: "Usages traditionnels : ce ne sont pas des allégations de santé validées.",
        },
      },
      {
        id: "endurance",
        flipLabel: "Voir l'actif",
        front: {
          kind: "photo",
          image: { kind: "media", name: "box-wide", alt: "Coffret Kingsman posé sur un satin noir, un bonbon devant" },
          focal: "62% 50%",
          title: "L'Endurance",
          subtitle: "Jusqu'à 48 h",
          text: "Un seul bonbon, un effet annoncé longue durée.",
        },
        back: {
          logo: "Kingsman",
          rows: [
            { label: "Actif", value: "Cynomorium songaricum", strong: true },
            { label: "Usage traditionnel", value: "Plante tonique de la pharmacopée chinoise traditionnelle." },
            { label: "Fenêtre annoncée", value: "Jusqu'à 48 h selon le fabricant." },
          ],
          footnote: "Durée indiquée par le fabricant, à valider.",
        },
      },
    ],
  },

  numbers: {
    provisional: true,
    note: "Chiffres issus des documents client (docx / flyer), à valider.",
    items: [
      { value: 30, suffix: " min", label: "Avant le moment venu" },
      { value: 23, label: "Oligo-éléments annoncés" },
      { value: 48, suffix: " h", label: "Fenêtre d'effet annoncée" },
    ],
  },

  features: {
    title: "Pensé pour *l'instant.*",
    text: "L'intimité ne se planifie pas. Votre bonbon non plus.",
    items: [
      {
        title: "Il fond, il agit.",
        text: "On le suce lentement au lieu de le croquer : selon le fabricant, c'est ainsi que ses actifs se diffusent le mieux.",
        bullets: ["Rien à avaler, pas besoin d'eau.", "30 minutes à 1 heure avant.", "À 2 h des repas, idéalement à jeun."],
        image: { kind: "media", name: "sachet-hd", alt: "" },
        side: "right",
        imageWidth: 290,
        imageRotate: -8,
      },
      {
        title: "Discret comme un bonbon.",
        text: "Un emballage de bonbon ordinaire, glissé dans une poche ou un sac. Personne n'a besoin de savoir.",
        bullets: ["Sachet individuel neutre.", "Ni comprimé, ni boîte de médicament.", "Se prend en toute discrétion."],
        image: { kind: "media", name: "box-front", alt: "" },
        side: "left",
        imageWidth: 300,
        imageRotate: -6,
      },
      {
        title: "Une prise, un week-end.",
        text: "Inutile de multiplier les prises : un seul bonbon suffit. Le fabricant annonce un effet jusqu'à 48 heures.",
        bullets: ["Un bonbon par prise.", "Une seule prise par période de 48 heures.", "Réservé aux adultes de plus de 18 ans."],
        image: { kind: "media", name: "sachet-hd", alt: "" },
        side: "right",
        imageWidth: 260,
        imageRotate: 8,
      },
    ],
  },

  fullBleed: {
    image: { kind: "media", name: "box-wide", alt: "Le coffret Kingsman et son bonbon sur un satin noir" },
    title: "Votre coffret.\n*Livré en toute discrétion.*",
    text: "Un colis neutre, sans mention du contenu. Commandez en ligne, payez par carte : la Boîte est livrée gratuitement, le Trio en 24 h.",
    cta: { label: "Voir les offres", href: "#offres" },

    layout: "framed",
  },

  chart: {
    id: "rituel",
    kind: "ritual",
    title: "Le bon moment,\n*c'est vous qui le choisissez.*",
    text: "Une prise simple, une fenêtre longue.",
    card: {
      eyebrow: "Mode d'emploi",
      title: "Le rituel Kingsman",
      text: "Un bonbon, sucé lentement, 30 minutes à 1 heure avant. Ensuite, laissez faire.",
    },
    ticks: [
      { label: "0", at: 0 },
      { label: "30 min", at: 0.14 },
      { label: "1 h", at: 0.24 },
      { label: "24 h", at: 0.62 },
      { label: "48 h", at: 1 },
    ],
    milestones: [
      { at: 0, title: "Laissez fondre", text: "Sucez, ne croquez pas." },
      { at: 0.19, title: "30 min – 1 h", text: "Les premiers effets." },
      { at: 1, title: "Jusqu'à 48 h", text: "Fenêtre annoncée." },
    ],
    band: { from: 0.14, to: 1, label: "Fenêtre d'effet annoncée par le fabricant" },
    legend: {
      title: "Kingsman Candy",
      points: ["1 bonbon par prise", "À sucer, sans eau", "À 2 h des repas", "Réservé aux 18 ans et +"],
    },
    footnote: "Indications du fabricant, non évaluées par une autorité sanitaire. Échelle de temps non linéaire.",
  },

  offers: {
    title: "Choisissez *votre formule.*",
    text: "Paiement sécurisé par carte bancaire, directement sur le site. Colis neutre et discret.",
    trust: [
      { icon: "lock", label: "Paiement sécurisé par carte" },
      { icon: "truck", label: "Livraison 24 h avec le Trio" },
      { icon: "package", label: "Colis neutre et discret" },
      { icon: "store", label: "Retrait gratuit (Découverte)" },
    ],
  },

  steps: {
    id: "comment-ca-marche",
    title: "3 étapes, *zéro gêne.*",
    items: [
      { kicker: "Étape 1", title: "Choisissez", text: "Découverte, Boîte ou Trio : sélectionnez votre formule et votre mode de réception." },
      { kicker: "Étape 2", title: "Payez par carte", text: "Paiement sécurisé par Stripe, directement sur le site. Vos données bancaires restent protégées." },
      { kicker: "Étape 3", title: "Recevez", text: "Colis neutre et discret, livré chez vous (24 h avec le Trio) ou retrait gratuit pour la Découverte." },
    ],
  },

  // Real reviews and rating from the Amazon.fr listing "Kingsman bonbons
  // VITAMAX" (screenshots sent by the client, 14/10/2026). Texts verbatim, names
  // shortened to first name + initial. One review claiming "no side effects"
  // is not reproduced (same health-wording rule as the rest of the site).
  testimonials: {
    id: "avis",
    title: "Ce qu'ils *en disent.*",
    bgText: ["Bonbon du", "bonheur"],
    layout: "wall",
    items: [
      { name: "Tayeb Z.", title: "Produit de qualité et tres efficace", quote: "Très efficace je recommande", rating: 5, date: "28 mars 2026", source: "Amazon.fr", verified: true },
      { name: "Olivier B.", title: "Bon produit", quote: "Très bien", rating: 4, date: "21 août 2025", source: "Amazon.fr", verified: true },
      { name: "Mafwabile M.", title: "Très efficace !", quote: "Répond à mes attentes 😃", rating: 5, date: "10 août 2025", source: "Amazon.fr", verified: true },
    ],
    rating: {
      label: "Note moyenne",
      value: 4.7,
      source: "Amazon.fr",
      count: 19,
      distribution: [80, 12, 8, 0, 0],
      note: "Note et avis clients publiés sur Amazon.fr, achats vérifiés par Amazon.",
    },
  },

  // Client copy (docx "Kingsman Candy", SEO texts). Kept as close as possible to
  // the document; claims of treating or preventing a disease (erectile
  // dysfunction, premature ejaculation, infections, HIV) and "no side effects"
  // are left out or reworded — see the header of this file.
  story: {
    id: "tout-savoir",
    title: "Kingsman Candy, partenaire de vos ébats\n*pour 100 % de plaisir.*",
    lead: "Envie de pimenter votre vie sexuelle ou besoin de booster votre libido et décupler votre puissance sous la couette ? Choisissez Kingsman Candy ! Un complément alimentaire 100 % naturel, facile à consommer, sans contraintes, avec un effet rapide et superpuissant pour délivrer le mâle alpha qui est en vous.",
    image: { kind: "media", name: "boxes-stack", alt: "Trois coffrets Kingsman noirs au liseré orange et une poignée de bonbons en sachets blancs" },
    chapters: [
      {
        title: "Un complément alimentaire\n*100 % naturel.*",
        paragraphs: [
          "Kingsman Candy est un aphrodisiaque naturel conçu pour augmenter vos performances sexuelles. C'est un bonbon à sucer, à laper, 30 minutes à 1 heure avant un rapport. Extrêmement stimulant, il contient des actifs superpuissants qui contribuent à augmenter la libido, et des ingrédients naturels connus pour leurs vertus aphrodisiaques :",
        ],
        ingredients: [
          { name: "Le miel", text: "Riche en vitamines B, il est réputé soutenir la vitalité et la virilité." },
          { name: "Le café", text: "Aphrodisiaque naturel reconnu, un vrai booster qui stimule et éveille les sens." },
          { name: "La grenade", text: "Comme le chocolat, elle est réputée booster la testostérone et stimuler l'appétit sexuel." },
          { name: "Le ginseng", text: "Réputé favoriser l'afflux sanguin vers la verge et l'équilibre vasculaire et hormonal." },
          { name: "Le sucre", text: "Excellent stimulant : bien dosé, il contribue à la sécrétion des hormones du plaisir." },
        ],
        facts: [
          { value: "15", label: "types d'acides aminés" },
          { value: "23", label: "sortes d'oligo-éléments" },
          { value: "0", label: "arôme artificiel, colorant ou conservateur" },
        ],
        closing:
          "Parfaitement élaboré, le bonbon contient aussi des antioxydants qui contribuent à une meilleure santé sexuelle masculine. Fabriqué en Malaisie avec des procédés 100 % naturels, il se prend à partir de 18 ans, sans limite d'âge.",
      },
      {
        title: "Un aphrodisiaque puissant\n*pour atteindre l'orgasme.*",
        paragraphs: [
          "Avec Kingsman Candy, expérimentez un acte sexuel parfaitement jouissif et épanouissant. Rejoignez le 7e ciel et donnez vie à vos plus grands fantasmes. Aphrodisiaque puissant, ce bonbon est destiné aux mâles alpha qui veulent assouvir leur désir ou vivre pleinement leur sexualité.",
          "Que vous soyez un jeune fougueux qui déborde d'appétit sexuel ou un adulte d'âge mûr qui souhaite pimenter sa relation, améliorer ses performances et sa puissance sous la couette, le bonbon Kingsman est fait pour vous. Ses effets stimulants se sentent très rapidement. Il peut en effet :",
        ],
        lists: [
          {
            items: [
              "Faciliter l'érection et privilégier des préliminaires de qualité.",
              "Intensifier l'excitation sexuelle, et donner envie à votre partenaire de ressentir ce désir.",
              "Procurer une sensation de légèreté, dans les organes sexuels comme dans tout le corps.",
              "Augmenter l'endurance et tenir bien plus longtemps au lit.",
              "Augmenter la libido et intensifier l'orgasme.",
              "Multiplier la jouissance et la puissance.",
            ],
          },
        ],
        closing: "Que ce soit pour prendre du plaisir à deux ou en solo, Kingsman Candy est votre meilleur allié.",
      },
      {
        title: "Un bonbon de bonheur\n*pour une sexualité épanouie.*",
        paragraphs: [
          "Une érection qui se fait attendre, une endurance qui flanche, un plaisir trop vite terminé : ces passages à vide empêchent de vivre pleinement sa sexualité. Kingsman Candy a été concocté pour vous aider à retrouver confiance et à ressentir le maximum de plaisir pendant l'acte.",
          "Désormais, vous pourrez autant satisfaire votre partenaire que vous satisfaire vous-même de vos performances. Une érection plus facile pour ne pas faire attendre votre partenaire, une endurance intensifiée pour faire durer le plaisir plus longtemps — avec un complément alimentaire 100 % naturel, sans contraintes.",
        ],
        closing: "Des troubles de l'érection ou de l'éjaculation qui durent ? Parlez-en à votre médecin : ils peuvent révéler un autre problème de santé.",
        image: { kind: "media", name: "sachets-white", alt: "Cinq bonbons Kingsman dans leurs sachets blancs au lion couronné" },
      },
      {
        title: "Un produit naturel\n*pour une meilleure santé sexuelle.*",
        paragraphs: [
          "La santé de vos organes sexuels est avant tout la garante d'une bonne performance au lit. Si vous voulez assurer de ce côté, prenez d'abord soin de votre corps. Grâce à ses différents actifs — oligo-éléments, protéines hydrolysées, acides aminés —, Kingsman Candy vous accompagne :",
        ],
        lists: [
          {
            title: "Pour votre vigueur",
            items: [
              "Il favorise la circulation sanguine et l'érection.",
              "Ses antioxydants contribuent à protéger l'organisme du vieillissement, pour garder une grande vigueur sexuelle avec les années.",
            ],
          },
          {
            title: "Pour tout le corps",
            items: [
              "Il participe au renforcement musculaire.",
              "Il soutient la mémoire et les fonctions cérébrales.",
              "Il soutient le système immunitaire.",
            ],
          },
        ],
      },
      {
        title: "Autres bonnes raisons\n*de choisir Kingsman.*",
        paragraphs: [],
        reasons: [
          {
            icon: "spark",
            title: "Sans contraintes",
            text: "Bien différent d'un médicament en comprimé, c'est un complément alimentaire facile à prendre : un bonbon qui fond, sans eau.",
          },
          {
            icon: "package",
            title: "Super discret",
            text: "Un emballage de bonbon des plus communs, rien qui puisse éveiller l'attention. Vous pouvez le prendre sans que personne ne le remarque.",
          },
          {
            icon: "clock",
            title: "Une prise, jusqu'à 48 h",
            text: "Un seul bonbon, 30 minutes à 1 heure avant les ébats : son effet dure jusqu'à 48 heures. Une seule prise par période de 48 heures, inutile d'en reprendre.",
          },
          {
            icon: "card",
            title: "Efficace, pas cher",
            text: "Une boîte contient 12 bonbons : de quoi tenir plusieurs semaines, voire des mois, sans y mettre un énorme budget.",
          },
        ],
      },
    ],
    note: "Kingsman Candy est un complément alimentaire, pas un médicament. Effets décrits d'après le fabricant et les usages traditionnels des ingrédients ; ils peuvent varier d'une personne à l'autre.",
  },

  faq: {
    id: "questions",
    provisional: true,
    note: "Réponses à valider par Kingsman (délais, zones de livraison, retrait).",
    title: "Tout ce qu'il faut *savoir.*",
    items: [
      {
        q: "Comment se prend Kingsman Candy ?",
        a: "Laissez fondre un bonbon en bouche, sans le croquer, 30 minutes à 1 heure avant le moment venu, idéalement à 2 heures des repas. Un seul bonbon par prise, une seule fois par période de 48 heures.",
      },
      {
        q: "Combien de temps dure l'effet ?",
        a: "Les premiers effets se font sentir 30 minutes à 1 heure après la prise et, selon le fabricant, durent jusqu'à 48 heures. Inutile de multiplier les prises : un seul bonbon suffit.",
      },
      {
        q: "Le paiement est-il sécurisé ?",
        a: "Oui. Le paiement par carte (Visa, Mastercard, CB) est assuré par Stripe, directement sur le site. Vos données bancaires ne transitent pas par nos serveurs et ne sont jamais conservées par Kingsman.",
      },
      {
        q: "Le colis est-il discret ?",
        a: "Toujours. Le colis est neutre, sans mention du contenu ni de la marque à l'extérieur. Les bonbons sont emballés individuellement, comme des bonbons ordinaires.",
      },
      {
        q: "Quels sont les délais et frais de livraison ?",
        a: "En France : la Découverte est livrée en 2 à 3 jours ouvrés pour 5 €, ou retirée gratuitement à la gare d'Enghien-les-Bains (95). La Boîte est livrée gratuitement, le Trio gratuitement en 24 h. Hors de France, les frais de livraison sont facturés selon la destination : commandez sur WhatsApp, nous vous indiquons le montant.",
      },
      {
        q: "Comment conserver les bonbons ?",
        a: "Dans leur sachet, dans un endroit frais et sec, à l'abri de la lumière directe du soleil et hors de portée des enfants.",
      },
      {
        q: "Qui peut prendre Kingsman Candy ?",
        a: "Réservé aux adultes de plus de 18 ans. Demandez l'avis de votre médecin en cas de maladie cardiaque, d'hypertension ou de traitement en cours. Kingsman Candy est un complément alimentaire, pas un médicament.",
      },
      {
        q: "Comment fonctionne la remise de 5 % ?",
        a: "Pendant votre visite, une offre de bienvenue peut vous être proposée : −5 % sur la Boîte de 12 bonbons. Elle est appliquée automatiquement au moment du paiement.",
      },
    ],
  },

  finalCta: {
    title: "Votre nuit commence\n*par un bonbon.*",
    text: "Choisissez votre formule et payez par carte en toute sécurité. Une question ? Notre équipe vous répond sur WhatsApp.",
    cta: { label: "Commander maintenant", href: "#offres" },
    secondary: { label: "Une question ? WhatsApp", href: WHATSAPP_URL, external: true, variant: "alt" },
  },

  footer: {
    tagline: "Le bonbon des rois. À base de plantes, livré en toute discrétion.",
    columns: [
      {
        title: "Découvrir",
        links: [
          { label: "Le bonbon", href: "/#le-bonbon" },
          { label: "Le rituel", href: "/#rituel" },
          { label: "Tout savoir", href: "/#tout-savoir" },
          { label: "Avis", href: "/#avis" },
          { label: "Questions fréquentes", href: "/#questions" },
        ],
      },
      {
        title: "Commander",
        links: [
          { label: "Découverte · 3 sachets", href: "/#offres" },
          { label: "La Boîte · 12 bonbons", href: "/#offres" },
          { label: "Le Trio · 3 boîtes", href: "/#offres" },
        ],
      },
      {
        title: "Contact",
        links: [
          { label: `WhatsApp ${WHATSAPP.display}`, href: WHATSAPP_URL, external: true, icon: "whatsapp" },
          { label: EMAIL, href: `mailto:${EMAIL}`, icon: "mail" },
        ],
      },
    ],
    contacts: [],
    paragraphs: [
      {
        text: "Kingsman Candy est un complément alimentaire, pas un médicament. Il ne remplace pas une alimentation variée et équilibrée ni un mode de vie sain. Ne pas dépasser la dose recommandée. Tenir hors de portée des enfants. Réservé aux adultes (18 ans et plus) ; demandez l'avis de votre médecin en cas d'affection cardiaque ou d'hypertension.",
      },
    ],
    links: [
      { label: "Mentions légales", href: "/mentions-legales/" },
      { label: "Confidentialité", href: "/confidentialite/" },
      { label: "Conditions de vente", href: "/conditions-de-vente/" },
    ],
  },
};
