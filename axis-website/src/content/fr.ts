import type { Content } from './types';

const fr: Content = {
  site: {
    name: 'Axis Services',
    tagline: 'Des solutions numériques sur mesure, pensées pour votre réalité, pas pour un manuel.',
    description:
      "Axis Services conçoit des applications métiers, de l'automatisation, de l'IA et des outils de pilotage sur mesure pour les PME de 5 à 200 salariés. Premier résultat concret en moins de 30 jours.",
    availability: { title: 'Disponibilité', days: 'Du lundi au vendredi', time: 'de 8 h à 19 h' },
  },

  nav: [
    { label: 'Accueil', path: '/' },
    { label: 'À propos', path: '/about' },
    { label: 'Services', path: '/services' },
    { label: 'Réalisations', path: '/work' },
    { label: 'Contact', path: '/contact' },
  ],

  footer: {
    label: 'Un projet en tête ?',
    write: 'Écrivez-nous',
    exploreTitle: 'Explorer',
    faq: 'FAQ',
    legalNotice: 'Mentions légales',
    privacy: 'Confidentialité',
    contactTitle: 'Contact',
    socialTitle: 'Suivez-nous',
    backToTop: 'Retour en haut',
    rights: 'Tous droits réservés.',
  },

  cta: {
    lines: ['Un appel gratuit de 30 minutes', 'pour imaginer votre futur outil.'],
    highlight: '30 minutes',
    button: 'Réserver un appel',
  },

  notFound: {
    title: "Cette page n'existe pas",
    body: "La page que vous cherchez n'existe plus ou a changé d'adresse. Revenez à l'accueil pour continuer votre visite.",
    button: "Retour à l'accueil",
  },

  metadata: {
    home: {
      title: 'Axis Services | Solutions numériques sur mesure pour PME',
      description:
        "Applications métiers, automatisation, IA et pilotage de données sur mesure. Premier résultat concret en moins de 30 jours, sans jargon inutile.",
    },
    about: {
      title: 'À propos',
      description:
        "Axis Services accompagne les PME de 5 à 200 salariés dans leur transformation numérique, avec une méthode pragmatique et des cycles courts.",
    },
    services: {
      title: 'Services',
      description:
        'Quatre expertises complémentaires : applications métiers, automatisation, intelligence artificielle et pilotage & data.',
    },
    work: {
      title: 'Réalisations',
      description: 'Des projets concrets menés avec des PME, du cadrage à la mise en production.',
    },
    contact: {
      title: 'Contact',
      description: 'Réservez un appel gratuit de 30 minutes ou écrivez-nous directement.',
    },
  },

  home: {
    hero: {
      lines: ['Des outils sur mesure', 'qui travaillent pour vous,', "pas l'inverse."],
      highlight: 'sur mesure',
      cta: 'Passez votre appel',
      imageAlt: 'Bureau moderne au crépuscule, ordinateur portable ouvert face aux immeubles de la ville',
    },
    expertise: {
      intro: "Chaque solution qu'on construit repose sur une expertise technique pointue, traduite en résultats métiers concrets.",
      highlight: 'résultats métiers concrets',
      outro: 'Des solutions numériques sur mesure, pensées pour votre réalité, pas pour un manuel.',
      outroHighlight: 'pensées pour votre réalité',
      learnMore: 'Découvrir',
    },
    industries: {
      title: 'Des solutions pensées pour les PME de 5 à 200 salariés',
    },
    stats: {
      title: 'Une méthode conçue pour aller vite',
    },
    work: {
      title: 'Nos réalisations',
      intro: 'Des projets concrets, menés avec des PME comme la vôtre, du premier appel à la mise en production.',
      highlight: 'comme la vôtre',
      next: {
        title: 'Votre projet pourrait être le prochain.',
        highlight: 'le prochain',
        body: 'Tout commence par un appel de 30 minutes, gratuit et sans engagement.',
        cta: 'Passez votre appel',
        allWork: 'Toutes nos réalisations',
      },
    },
    testimonials: {
      title: 'Ils nous ont fait confiance',
    },
    faq: {
      title: 'Vos questions, nos réponses',
      intro: "Tout ce qu'il faut savoir avant notre premier échange.",
    },
    offers: {
      title: 'Deux offres. Un seul objectif : vous faire gagner du temps et des clients.',
      highlight: 'du temps et des clients',
      hint: 'Choisissez une offre pour la découvrir.',
      open: "Voir l'offre",
      close: "Refermer l'offre",
    },
    process: {
      title: 'Comment ça marche',
      intro: 'Simple. Rapide. Sans jargon. Voici comment on travaille ensemble, de A à Z.',
    },
  },

  about: {
    hero: {
      title: 'Des outils numériques à la taille des PME.',
      highlight: 'à la taille des PME',
      body: "Nous sommes une équipe de développeurs et de consultants qui construisent des outils numériques sur mesure pour les PME, sans détour ni jargon.",
      cta: 'Découvrir nos services',
    },
    panels: {
      problemLabel: 'Le constat',
      problem:
        "Les PME peinent à trouver des solutions numériques adaptées à leur taille : soit des logiciels génériques trop rigides, soit des développements sur mesure trop lents et trop chers.",
      proofLabel: 'Notre réponse',
      proof:
        "Nous concevons des outils réellement adaptés à votre activité, livrés par cycles courts pour que vous voyiez des résultats concrets rapidement.",
      statValue: '< 30 jours',
      statLabel: 'pour une première version fonctionnelle',
      statCta: 'En savoir plus',
      photoAlt: "Un développeur Axis Services travaillant sur un projet client",
    },
    founding:
      "Nous avons créé Axis Services pour donner aux PME l'accès à des solutions numériques sur mesure, sans les délais ni les coûts habituels du développement classique. Notre objectif : transformer vos process réels en outils concrets, pas en projets qui s'éternisent.",
    foundingHighlight: 'outils concrets',
    milestonesIntro: {
      title: 'Notre approche en construction',
      body: 'Une méthode que nous affinons projet après projet, avec chaque PME que nous accompagnons.',
    },
    milestones: [
      {
        tag: '01',
        title: 'Le constat',
        body: "Trop d'outils numériques sont pensés pour de grandes entreprises et mal adaptés aux PME. Nous voulions changer cela.",
      },
      {
        tag: '02',
        title: 'Une méthode sur mesure',
        body: 'Nous avons développé une approche par cycles courts : comprendre vite, livrer vite, ajuster ensemble.',
      },
      {
        tag: '03',
        title: "Une expertise élargie",
        body: "À l'applicatif métier se sont ajoutées l'automatisation, l'intelligence artificielle et le pilotage de données.",
      },
      {
        tag: '04',
        title: "Aujourd'hui",
        body: 'Nous accompagnons des PME de 5 à 200 salariés, tous secteurs confondus, dans leurs projets numériques.',
      },
    ],
    process: {
      title: 'Notre méthode',
      intro: 'Quatre étapes claires, du premier appel à la mise en production.',
    },
  },

  services: {
    hero: {
      title: 'Quatre expertises, une seule exigence : le concret.',
      highlight: 'le concret',
      body: "Applications métiers, automatisation, intelligence artificielle et pilotage de données. Chaque projet part de votre réalité, pas d'un modèle standard.",
      cta: 'Réserver un appel',
    },
    pillarsTitle: 'Notre façon de travailler',
    expertiseTitle: 'Nos quatre expertises',
    relatedWork: 'Exemple de projet',
    pillars: [
      {
        title: "D'abord votre métier",
        body: "Nous commençons toujours par comprendre vos process réels avant de proposer la moindre solution technique.",
      },
      {
        title: 'Des cycles courts',
        body: 'Vous voyez une première version fonctionnelle en quelques semaines, pas en quelques mois.',
      },
      {
        title: 'Des résultats mesurables',
        body: "Chaque projet est cadré autour d'objectifs concrets : temps gagné, erreurs évitées, décisions facilitées.",
      },
    ],
    benefits: {
      title: 'Des bénéfices concrets pour votre activité',
      items: [
        {
          title: 'Du temps retrouvé',
          body: "Moins de tâches manuelles et répétitives, plus de temps pour ce qui fait avancer votre activité.",
        },
        {
          title: 'Des décisions plus sûres',
          body: 'Des données fiables et lisibles, pour arbitrer sans deviner.',
        },
        {
          title: 'Un outil qui vous ressemble',
          body: "Construit autour de vos process réels, pas l'inverse.",
        },
      ],
    },
    workTeaserLearnMore: 'En savoir plus',
    detail: {
      cta: 'Parlons de votre projet',
      ctaNote: 'Appel gratuit de 30 min',
      discover: "Découvrir l'expertise",
      benefitsTitle: 'Ce que vous gagnez concrètement',
      casesTitle: 'Ce que nos clients ont obtenu',
      casesBody: 'Des résultats concrets, pas des promesses.',
      before: 'Avant',
      done: "Ce qu'on a mis en place",
      result: 'Résultat',
      next: 'Expertise suivante',
    },
  },

  offers: [
    {
      name: 'Présence & Acquisition',
      title: 'Vous rendre visible là où vos clients cherchent',
      body: 'Vous avez une bonne activité, mais vos clients potentiels ne vous trouvent pas en ligne. On construit votre présence digitale de A à Z, pour que Google travaille pour vous 24 h/24, sans effort de votre côté.',
      cta: 'Je veux plus de visibilité',
      panels: [
        { tag: 'Google', caption: 'Trouvé dans votre zone', items: ['Votre entreprise', 'Ouvert · Prendre rendez-vous'] },
        { tag: 'Agenda', caption: 'Rendez-vous en ligne', items: ['09:00', '10:30', '14:00'] },
      ],
    },
    {
      name: 'Automatisation opérationnelle',
      title: 'Récupérez des heures chaque semaine en automatisant ce qui est répétitif',
      body: 'Devis, relances, onboarding, reporting, messagerie… On identifie les 3 tâches qui coûtent le plus de temps à votre équipe, et on les automatise en 30 jours.',
      cta: 'Je veux automatiser mon équipe',
      panels: [
        { tag: 'Flux', caption: 'Tâches automatisées', items: ['Devis envoyé', 'Relance planifiée', 'Facture créée'] },
        { tag: 'Suivi', caption: 'Pilotage en temps réel', items: [] },
      ],
    },
  ],

  expertise: [
    {
      number: '01',
      title: 'Applications métiers',
      body: "Des outils numériques taillés pour vos processus, pas l'inverse.",
      bullets: ['Un outil taillé pour vos équipes', 'Données centralisées, décisions simplifiées', 'Évolutif sans refonte'],
      page: {
        title: 'Des applications conçues pour votre réalité, pas pour une liste de fonctionnalités',
        highlight: 'votre réalité',
        body: "Vos outils internes devraient s'adapter à vos équipes, pas l'inverse. On développe des applications web et mobile sur mesure, pensées pour vos vrais processus opérationnels.",
        imageAlt: 'Une application métier sur mesure utilisée au quotidien',
        whyTitle: 'Pourquoi les logiciels standard ne suffisent plus',
        why: [
          'La plupart des PME utilisent 4 à 7 outils différents qui ne se parlent pas entre eux. Résultat : des données éparpillées, des ressaisies manuelles, des erreurs, et des heures perdues chaque semaine.',
          "Une application métier sur mesure, c'est un seul outil construit autour de vos processus réels. Il fait exactement ce dont vous avez besoin, rien de plus, rien de moins. Et contrairement à un SaaS générique, il évolue avec vous.",
          'Avec les technologies modernes (React, Node.js, bases de données cloud), on développe des solutions fiables, rapides et maintenables, sans vous enfermer dans une dépendance technique.',
        ],
        benefits: [
          {
            title: 'Un outil taillé pour vos équipes',
            body: "Un outil que vos collaborateurs adoptent vraiment, parce qu'il correspond à leur façon de travailler, pas à un cahier des charges générique.",
          },
          {
            title: 'Données centralisées, décisions simplifiées',
            body: 'Fini les fichiers Excel éparpillés et les ressaisies. Toutes vos données au même endroit, accessibles en temps réel.',
          },
          {
            title: 'Évolutif sans refonte',
            body: "Votre activité évolue ? Votre application aussi. On construit des bases solides qui permettent d'ajouter des fonctionnalités sans tout reconstruire.",
          },
          {
            title: 'Indépendance totale',
            body: 'Vous êtes propriétaire de votre application, de votre code et de vos données. Aucun abonnement imposé, aucune dépendance à un éditeur tiers.',
          },
        ],
      },
    },
    {
      number: '02',
      title: 'Automatisation de processus',
      body: "Moins de tâches manuelles. Plus de temps pour l'essentiel.",
      bullets: ['Du temps récupéré dès la première semaine', 'Zéro erreur humaine sur les tâches critiques', 'Aucune dépendance après livraison'],
      page: {
        title: 'Vos équipes méritent mieux que de ressaisir les mêmes données toute la journée',
        highlight: 'méritent mieux',
        body: 'On identifie les tâches répétitives qui volent le temps de vos collaborateurs, et on les automatise. En 30 jours, votre équipe travaille sur ce qui compte vraiment.',
        imageAlt: 'Des flux de travail automatisés entre plusieurs outils',
        whyTitle: "L'automatisation, c'est quoi concrètement ?",
        why: [
          'Dans la plupart des entreprises, entre 20 et 40 % du temps de travail est consacré à des tâches qui pourraient être exécutées automatiquement : envoyer un e-mail de confirmation, remplir un tableau, relancer un client, générer un rapport hebdomadaire…',
          "L'automatisation de processus consiste à faire faire ces tâches par des systèmes, pas par vos équipes. Les outils utilisés (Make, Zapier, n8n, scripts sur mesure) connectent vos applications existantes et créent des enchaînements logiques qui s'exécutent sans intervention humaine.",
          "Le résultat est immédiat : moins d'erreurs, moins de friction, plus de temps disponible pour les tâches à haute valeur ajoutée, et des équipes plus sereines.",
        ],
        benefits: [
          {
            title: 'Du temps récupéré dès la première semaine',
            body: 'Les automatisations prioritaires sont déployées rapidement. Vos équipes voient la différence avant même la fin du mois.',
          },
          {
            title: 'Zéro erreur humaine sur les tâches critiques',
            body: "Relances, confirmations, transferts de données : tout s'exécute sans oubli, sans faute de frappe, sans retard.",
          },
          {
            title: 'Une vision claire sur vos processus',
            body: "L'audit préalable vous donne une cartographie de votre fonctionnement. Beaucoup de clients nous disent que c'est la première fois qu'ils voient vraiment comment leur entreprise tourne.",
          },
          {
            title: 'Aucune dépendance technique après livraison',
            body: 'On forme vos équipes. Vous pouvez modifier, désactiver ou étendre les automatisations vous-mêmes. Pas de boîte noire.',
          },
        ],
      },
    },
    {
      number: '03',
      title: 'Intelligence artificielle',
      body: "L'IA au service de vos décisions, pas de la science-fiction.",
      bullets: ['Des décisions basées sur vos vraies données', 'Un premier jet de vos contenus en quelques secondes', 'Intégrée à vos outils existants'],
      page: {
        title: "L'IA qui travaille dans les coulisses de votre entreprise, discrètement et efficacement",
        highlight: 'discrètement et efficacement',
        body: "Pas besoin d'un labo de recherche. On intègre l'intelligence artificielle là où elle fait gagner du temps et améliore vos décisions, sans bouleverser votre façon de travailler.",
        imageAlt: "L'intelligence artificielle intégrée aux outils de l'entreprise",
        whyTitle: "L'IA n'est plus réservée aux grandes entreprises",
        why: [
          "Depuis 2024, les outils d'IA sont devenus accessibles, fiables et intégrables dans n'importe quelle infrastructure. Ce qui prenait des mois de développement il y a quelques années peut aujourd'hui être déployé en quelques semaines.",
          "Concrètement, l'IA peut analyser vos données clients pour détecter des signaux d'achat, répondre automatiquement aux demandes entrantes, trier et qualifier vos leads, générer des contenus ou des rapports à votre place, et s'améliorer dans le temps.",
          'On ne parle pas de science-fiction. On parle de GPT, de Claude, de modèles open source légers, connectés à vos outils existants via des API. Le tout configuré pour votre secteur, vos données, vos contraintes.',
        ],
        benefits: [
          {
            title: 'Des décisions basées sur vos vraies données',
            body: "L'IA analyse des volumes d'information que personne n'a le temps de lire. Vous obtenez des insights actionnables, pas des rapports de 40 pages.",
          },
          {
            title: 'Un gain de temps sur vos contenus et rapports',
            body: "Comptes-rendus, synthèses, réponses clients, fiches produits : l'IA génère un premier jet en quelques secondes. Vos équipes finalisent, elles ne partent plus de zéro.",
          },
          {
            title: 'Une amélioration continue sans effort',
            body: "Contrairement à un outil figé, un système d'IA s'affine avec le temps et les données. Plus vous l'utilisez, plus il devient pertinent.",
          },
          {
            title: 'Intégrée dans vos outils existants',
            body: "Pas besoin de changer de logiciel. On connecte l'IA à votre CRM, votre messagerie, votre site, là où vous travaillez déjà.",
          },
        ],
      },
    },
    {
      number: '04',
      title: 'Pilotage & data visualisation',
      body: 'Voyez votre activité en temps réel. Décidez avec les bons chiffres.',
      bullets: ['Votre activité en temps réel', "Des alertes avant que les problèmes s'aggravent", "Accès partout, pour toute l'équipe"],
      page: {
        title: 'Arrêtez de piloter votre entreprise dans le brouillard',
        highlight: 'dans le brouillard',
        body: "On transforme vos données éparpillées en tableaux de bord clairs, accessibles en temps réel, depuis n'importe quel écran. Vous voyez ce qui se passe. Vous agissez au bon moment.",
        imageAlt: "Un tableau de bord qui rassemble les indicateurs clés de l'activité",
        whyTitle: "La donnée, vous l'avez déjà. Il manque juste la lisibilité.",
        why: [
          "La plupart des dirigeants de PME travaillent avec des indicateurs qu'ils extraient manuellement, une fois par mois, depuis des fichiers Excel ou des exports logiciels. C'est lent, fastidieux, et souvent inexact.",
          "Un tableau de bord bien construit change tout : il agrège vos données en temps réel depuis vos sources existantes (CRM, ERP, comptabilité, e-commerce, Google Analytics…) et les rend lisibles en un coup d'œil.",
          "On utilise des outils comme Metabase, Power BI ou des tableaux de bord développés sur mesure, selon vos besoins et vos contraintes. L'objectif est toujours le même : que vous passiez moins de temps à chercher les chiffres, et plus de temps à les utiliser.",
        ],
        benefits: [
          {
            title: 'Votre activité en temps réel',
            body: "Chiffre d'affaires, taux de conversion, performance par équipe ou par produit : tout est visible en quelques secondes, sans extraction manuelle.",
          },
          {
            title: "Des alertes avant que les problèmes s'aggravent",
            body: "On configure des seuils et des alertes automatiques. Vous êtes notifié dès qu'un indicateur sort de la normale, pas deux semaines après.",
          },
          {
            title: 'Des décisions basées sur des faits',
            body: "Savoir exactement ce qui fonctionne (et ce qui ne fonctionne pas) vous permet d'investir votre énergie et votre budget au bon endroit.",
          },
          {
            title: "Accès partout, pour toute l'équipe",
            body: 'Vos managers, commerciaux et opérationnels accèdent aux bons indicateurs depuis leur poste ou leur téléphone. Chacun pilote son périmètre.',
          },
        ],
      },
    },
  ],

  clientCases: [
    {
      name: 'Kingsman',
      sector: 'Magasin de bonbons',
      before: '0 présence digitale, 100 % du remplissage par le bouche-à-oreille.',
      done: 'Un système complet déployé : Instagram automatisé, Meta Ads, prise de rendez-vous en ligne.',
      result: 'Taux de remplissage multiplié, 0 appel manqué.',
    },
  ],

  industries: [
    {
      title: 'Industrie & production',
      body: 'Suivi de production, maintenance, traçabilité : des outils connectés à votre terrain.',
    },
    {
      title: 'Conseil & services',
      body: 'Gestion de missions, reporting client, facturation : moins de temps administratif, plus de temps client.',
    },
    {
      title: 'Commerce & distribution',
      body: 'Gestion des stocks, commandes, relation client : des outils qui suivent votre activité au quotidien.',
    },
    {
      title: 'Santé & services à la personne',
      body: 'Planification, suivi des dossiers, coordination des équipes : des outils fiables pour des enjeux sensibles.',
    },
  ],

  process: [
    {
      number: '01',
      title: 'On se parle 30 minutes, gratuitement',
      body: 'Un appel pour comprendre votre situation, vos objectifs et vos contraintes. Pas de pitch commercial. Juste une conversation honnête pour voir si on peut vous aider, et comment.',
      cta: 'Réserver un appel',
    },
    {
      number: '02',
      title: 'On vous fait un plan clair',
      body: "Sous 48 h, vous recevez une proposition concrète : ce qu'on va faire, pourquoi, et dans quel ordre. Pas d'approximation, pas de surprise.",
      cta: 'En savoir plus',
    },
    {
      number: '03',
      title: 'On exécute, vous validez',
      body: "On développe votre solution. Vous êtes impliqué uniquement pour valider les étapes clés. Pas besoin d'être technique : on s'occupe de tout.",
      cta: 'En savoir plus',
    },
    {
      number: '04',
      title: 'Vous avez les clés',
      body: "Livraison, formation, documentation. Votre solution est opérationnelle et vous êtes 100 % autonome. On reste disponibles si besoin, mais ce n'est jamais une obligation.",
      cta: 'Nous contacter',
    },
  ],

  stats: [
    {
      body: 'Le délai moyen entre le premier échange et une première version fonctionnelle de votre outil.',
      value: '< 30 jours',
      label: 'jusqu\'à la première version',
      details: {
        title: 'Comment on tient ce délai',
        points: [
          "Un périmètre resserré sur l'essentiel, fixé dès l'appel de cadrage",
          'Des cycles courts, avec une démonstration à chaque étape',
          'Une première version utilisée par vos équipes, pas une maquette',
        ],
      },
    },
    {
      body: 'Un premier échange pour comprendre votre besoin, sans engagement de votre part.',
      value: '30 min',
      label: "d'appel découverte offert",
      details: {
        title: 'Ce que vous en retirez',
        points: [
          'Un échange gratuit et sans engagement',
          'Un premier avis sur la faisabilité, les délais et le budget',
          'Les priorités à traiter en premier pour votre activité',
        ],
      },
    },
    {
      body: 'La taille des entreprises que nous accompagnons au quotidien, tous secteurs confondus.',
      value: '5-200',
      label: 'salariés, notre terrain de jeu',
      details: {
        title: 'Pourquoi les PME',
        points: [
          'Des outils dimensionnés pour votre taille, ni trop lourds ni trop légers',
          'Des interlocuteurs directs, sans intermédiaires',
          'Industrie, conseil, distribution, santé : vos process, pas un modèle standard',
        ],
      },
    },
  ],

  testimonials: [
    {
      quote:
        "Nous avions besoin d'un outil pour suivre notre production en temps réel. En quelques semaines, nous avions une première version que nos équipes utilisaient déjà au quotidien.",
      name: 'Directeur des opérations',
      role: 'PME industrielle, Île-de-France',
    },
    {
      quote:
        "L'équipe a pris le temps de comprendre nos process avant de coder la moindre ligne. Le résultat colle exactement à notre façon de travailler, pas l'inverse.",
      name: 'Associé fondateur',
      role: "Cabinet de conseil, Lyon",
    },
    {
      quote:
        "Nos tableaux de bord étaient éclatés entre cinq fichiers Excel. Aujourd'hui, tout est centralisé et à jour automatiquement. Un vrai gain de temps chaque semaine.",
      name: 'Responsable administratif et financier',
      role: 'Entreprise de distribution, Nantes',
    },
  ],

  faqs: [
    {
      question: 'Est-ce que je dois être technique pour travailler avec vous ?',
      answer:
        "Non, absolument pas. Notre rôle est précisément de traduire vos besoins métiers en solutions concrètes. Vous n'avez pas besoin de comprendre comment ça fonctionne sous le capot. Vous avez juste besoin que ça fonctionne.",
    },
    {
      question: 'Combien de temps avant de voir des résultats ?',
      answer:
        "Ça dépend de l'offre choisie. Pour la présence digitale, les premiers effets SEO apparaissent en 4 à 8 semaines. Pour l'automatisation, vous récupérez du temps dès la première semaine de déploiement.",
    },
    {
      question: 'Pourquoi pas un logiciel standard ?',
      answer:
        'Les SaaS vous imposent leurs règles et des abonnements à vie. Nous, on construit ce qui résout vos vrais problèmes, et ça vous appartient.',
    },
    {
      question: 'Est-ce que je deviens dépendant de vous une fois le projet livré ?',
      answer:
        "Non. On livre avec la formation et la documentation nécessaires pour que vous soyez 100 % autonomes. Si vous avez besoin de nous pour faire évoluer la solution, on est là, mais ce n'est jamais une obligation.",
    },
    {
      question: "Vous travaillez avec quel type d'entreprises ?",
      answer:
        "Principalement des PME et TPE françaises de 5 à 200 salariés, dans tous les secteurs. Nos solutions s'adaptent à votre réalité métier, pas l'inverse.",
    },
    {
      question: 'Comment démarre-t-on ?',
      answer:
        "Par un appel gratuit de 30 minutes. Pas de contrat à signer, pas d'engagement. On écoute, on analyse, on vous dit honnêtement si et comment on peut vous aider.",
    },
  ],

  work: {
    hero: {
      title: 'Des outils en production, pas des maquettes.',
      highlight: 'en production',
      body: "Quelques projets menés avec des PME, du premier échange à la mise en production.",
    },
    viewProject: 'Voir le projet',
    resultsLabel: 'Résultats',
    allWork: 'Toutes les réalisations',
    nextProject: 'Projet suivant',
    sectionLabels: {
      intro: 'Contexte',
      goals: 'Objectifs',
      solution: 'Notre solution',
    },
  },

  caseStudies: [
    {
      slug: 'suivi-de-production-pme-industrielle',
      sector: 'PME industrielle',
      title: 'Un suivi de production en temps réel pour une PME industrielle',
      summary:
        "Remplacement de relevés papier par une application de suivi de production en temps réel, connectée aux lignes de fabrication.",
      bullets: [
        'Saisie terrain remplacée par une application mobile',
        'Tableaux de bord de production en temps réel',
        'Alertes automatiques en cas d\'écart de production',
      ],
      body: {
        intro:
          "Cette PME industrielle suivait sa production sur des feuilles papier, ressaisies en fin de journée dans un tableur. Les écarts de production n'étaient détectés que le lendemain, une fois trop tard pour réagir.",
        goals:
          "L'objectif était de donner aux équipes de production un outil simple pour saisir leurs données directement sur le terrain, et à la direction une vision en temps réel de l'activité.",
        goalsBullets: [
          'Remplacer la saisie papier par une saisie numérique terrain',
          'Obtenir une vision de production en temps réel',
          'Être alerté immédiatement en cas d\'écart',
          'Garder un outil simple, utilisable sans formation longue',
        ],
        solution:
          "Nous avons développé une application mobile de saisie terrain connectée à un tableau de bord de pilotage. Les données remontent en temps réel et déclenchent des alertes automatiques en cas d'écart par rapport aux objectifs.",
        solutionBullets: [
          'Application mobile de saisie terrain, utilisable hors ligne',
          'Tableau de bord de pilotage en temps réel',
          'Alertes automatiques par email en cas d\'écart',
          'Mise en production en moins de 30 jours',
        ],
        pullQuote:
          "En quelques semaines, nous avions une première version que nos équipes utilisaient déjà au quotidien.",
      },
      testimonial: {
        quote:
          "Nous avions besoin d'un outil pour suivre notre production en temps réel. En quelques semaines, nous avions une première version que nos équipes utilisaient déjà au quotidien.",
        name: 'Directeur des opérations',
        role: 'PME industrielle, Île-de-France',
      },
    },
    {
      slug: 'automatisation-facturation-cabinet-conseil',
      sector: 'Cabinet de conseil',
      title: 'Automatiser le suivi de missions et la facturation d\'un cabinet de conseil',
      summary:
        "Automatisation du suivi des missions, de la facturation et du reporting client pour un cabinet de conseil en croissance.",
      bullets: [
        'Suivi des missions centralisé et automatisé',
        'Facturation générée automatiquement',
        'Reporting client prêt en quelques clics',
      ],
      body: {
        intro:
          "Ce cabinet de conseil suivait ses missions dans des fichiers séparés par consultant, avec une facturation manuelle chronophage en fin de mois et des reportings clients refaits à la main à chaque fois.",
        goals:
          "L'objectif était de centraliser le suivi des missions, d'automatiser la facturation et de générer des reportings clients homogènes sans ressaisie.",
        goalsBullets: [
          'Centraliser le suivi de missions de tous les consultants',
          'Automatiser la génération des factures',
          'Standardiser et automatiser le reporting client',
          'Réduire le temps administratif de fin de mois',
        ],
        solution:
          "Nous avons construit une application centralisant le suivi des missions, connectée à un module de facturation automatique et à des modèles de reporting généré automatiquement pour chaque client.",
        solutionBullets: [
          'Application de suivi de missions par consultant',
          'Facturation automatique à partir du temps saisi',
          'Reporting client généré automatiquement',
          'Connexion à l\'outil de comptabilité existant',
        ],
        pullQuote:
          "Le résultat colle exactement à notre façon de travailler, pas l'inverse.",
      },
      testimonial: {
        quote:
          "L'équipe a pris le temps de comprendre nos process avant de coder la moindre ligne. Le résultat colle exactement à notre façon de travailler, pas l'inverse.",
        name: 'Associé fondateur',
        role: 'Cabinet de conseil, Lyon',
      },
    },
    {
      slug: 'tableau-de-bord-pilotage-distribution',
      sector: 'Entreprise de distribution',
      title: 'Centraliser le pilotage financier d\'une entreprise de distribution',
      summary:
        "Remplacement de cinq fichiers Excel par un tableau de bord centralisé et automatiquement mis à jour pour le pilotage financier.",
      bullets: [
        'Données financières centralisées en un seul endroit',
        'Mise à jour automatique depuis les outils existants',
        'Indicateurs clés visibles en un coup d\'œil',
      ],
      body: {
        intro:
          "Le pilotage financier de cette entreprise de distribution reposait sur cinq fichiers Excel maintenus manuellement, avec un risque d'erreur élevé et des données souvent obsolètes au moment des comités de direction.",
        goals:
          "L'objectif était de centraliser l'ensemble des indicateurs financiers dans un tableau de bord unique, mis à jour automatiquement depuis les outils existants.",
        goalsBullets: [
          'Centraliser les données dispersées dans cinq fichiers',
          'Automatiser la mise à jour des indicateurs',
          'Fiabiliser les chiffres présentés en comité de direction',
          'Garder un outil lisible pour des non-spécialistes',
        ],
        solution:
          "Nous avons développé un tableau de bord centralisé, connecté directement aux outils comptables et de gestion existants, avec une mise à jour automatique quotidienne des indicateurs clés.",
        solutionBullets: [
          'Tableau de bord financier centralisé',
          'Connexion automatique aux outils comptables existants',
          'Mise à jour quotidienne des indicateurs',
          'Vue synthétique pensée pour le comité de direction',
        ],
        pullQuote:
          "Aujourd'hui, tout est centralisé et à jour automatiquement. Un vrai gain de temps chaque semaine.",
      },
      testimonial: {
        quote:
          "Nos tableaux de bord étaient éclatés entre cinq fichiers Excel. Aujourd'hui, tout est centralisé et à jour automatiquement. Un vrai gain de temps chaque semaine.",
        name: 'Responsable administratif et financier',
        role: 'Entreprise de distribution, Nantes',
      },
    },
  ],

  contact: {
    hero: {
      title: 'Parlons de votre projet',
      highlight: 'votre projet',
      body: "Un appel de 30 minutes, gratuit et sans engagement, pour comprendre votre besoin, ou écrivez-nous directement.",
    },
    formTitle: 'Envoyez-nous un message',
    formBody: 'Une question, un projet à décrire ? Nous répondons sous 24 heures ouvrées.',
    booking: {
      title: 'Réservez directement un créneau',
      body: "30 minutes, gratuit, sans engagement. Choisissez le format, le jour et l'heure qui vous conviennent.",
      steps: { mode: 'Format', day: 'Jour', time: 'Heure', project: 'Votre projet', documents: 'Documents', details: 'Vos coordonnées' },
      modes: {
        meet: { label: 'Google Meet', hint: 'Visio, lien automatique' },
        phone: { label: 'Téléphone', hint: 'Nous vous appelons' },
      },
      timeZoneNote: 'Heures de Paris',
      loading: 'Chargement des créneaux disponibles…',
      noSlots: "Aucun créneau n'est disponible pour le moment. Envoyez-nous un message : nous trouverons un moment ensemble.",
      nameLabel: 'Votre nom',
      emailLabel: 'Votre adresse e-mail',
      companyLabel: 'Votre entreprise',
      phoneLabel: 'Téléphone',
      optional: 'facultatif',
      project: {
        needsLabel: 'Votre besoin',
        needsHint: 'Plusieurs choix possibles',
        needs: {
          presence: 'Présence & Acquisition',
          automation: 'Automatisation',
          apps: 'Application métier',
          ai: 'Intelligence artificielle',
          data: 'Pilotage & data',
          other: 'Autre',
        },
        descriptionLabel: 'Votre projet en quelques mots',
        descriptionPlaceholder: 'Votre activité, ce qui vous fait perdre du temps, ce que vous aimeriez changer…',
        timelineLabel: 'Délai souhaité',
        timelinePlaceholder: 'Sélectionnez…',
        timelines: {
          asap: 'Dès que possible',
          month: 'Dans le mois',
          quarter: 'Dans 1 à 3 mois',
          later: 'Plus tard',
          unsure: 'Je ne sais pas encore',
        },
        next: 'Continuer',
      },
      documents: {
        intro: "Cahier des charges, captures d'écran, fichiers Excel… Joignez ce qui nous aidera à préparer l'appel.",
        drop: 'Glissez vos fichiers ici',
        browse: 'ou parcourez votre appareil',
        limits: 'PDF, Word, Excel, PowerPoint, images · {max} fichiers, {size} Mo chacun',
        remove: 'Retirer',
        unavailable: "L'envoi de documents arrive très bientôt. Vous pourrez nous les transmettre par e-mail après le rendez-vous.",
        next: 'Continuer',
        skip: 'Continuer sans document',
        uploading: 'Envoi de vos documents…',
        uploaded: 'Documents bien reçus',
        failed: "Certains documents n'ont pas pu être envoyés. Vous pourrez nous les transmettre par e-mail.",
      },
      submit: 'Réserver ce créneau',
      submitting: 'Réservation en cours…',
      stepOf: 'Étape {n} sur {total}',
      back: 'Retour',
      successTitle: 'Rendez-vous confirmé',
      successBody: "Une invitation vient d'être envoyée à {email} : le rendez-vous est déjà dans votre agenda, et un récapitulatif suit par e-mail.",
      pendingTitle: 'Créneau réservé',
      pendingBody: "Votre demande est bien enregistrée. Nous vous envoyons la confirmation et l'invitation pour votre agenda à {email} très rapidement.",
      joinLabel: 'Lien de la réunion',
      phoneNote: 'Nous vous appellerons au {phone}.',
      another: 'Réserver un autre créneau',
      errors: {
        name: 'Indiquez votre nom',
        company: 'Indiquez votre entreprise',
        email: 'Adresse e-mail invalide',
        phone: 'Numéro de téléphone invalide',
        needs: 'Choisissez au moins un besoin',
        description: 'Décrivez votre projet en quelques mots',
        tooBig: '{name} dépasse {size} Mo',
        badType: '{name} : format non accepté',
        tooManyFiles: '{max} fichiers au maximum',
        slotTaken: "Ce créneau vient d'être réservé. Choisissez-en un autre.",
        tooMany: 'Trop de tentatives. Réessayez dans quelques minutes.',
        generic: "La réservation n'a pas abouti. Réessayez ou écrivez-nous via le formulaire de message.",
        notConfigured: 'Envoi impossible pour le moment. Écrivez-nous via le formulaire de message.',
      },
    },
    form: {
      nameLabel: 'Votre nom',
      companyLabel: 'Nom de votre entreprise',
      sizeLabel: 'Taille de l\'entreprise',
      sizeOptions: ['1 à 10 salariés', '10 à 50 salariés', '50 à 200 salariés', '200 salariés et plus'],
      sizePlaceholder: 'Sélectionnez...',
      emailLabel: 'Votre adresse email',
      messageLabel: 'Votre message',
      submitLabel: 'Envoyer',
      sentLabel: 'Message envoyé',
      thanksMessage: 'Merci, nous revenons vers vous rapidement.',
      notConfiguredMessage:
        "Le formulaire n'est pas encore activé. En attendant, écrivez-nous directement par email.",
      errorMessage: "L'envoi n'a pas abouti. Réessayez dans un instant.",
      errors: {
        name: 'Merci d\'indiquer votre nom.',
        company: 'Merci d\'indiquer le nom de votre entreprise.',
        size: 'Merci de sélectionner une taille d\'entreprise.',
        email: 'Merci d\'indiquer une adresse email valide.',
        message: 'Merci de préciser un peu plus votre message.',
      },
    },
  },
};

export default fr;
