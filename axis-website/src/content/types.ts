export type NavItem = { label: string; path: string };

export type BulletBody = { title: string; body: string; bullets: string[] };

export type Content = {
  site: {
    name: string;
    tagline: string;
    description: string;
    /** when the team is reachable, shown in the footer, menu and contact page —
        keep in step with `booking.hours` in data/booking.ts */
    availability: { title: string; days: string; time: string };
  };

  nav: NavItem[];

  footer: {
    label: string;
    /** the big link's text while no contact email is set (it then opens the contact page) */
    write: string;
    exploreTitle: string;
    faq: string;
    legalNotice: string;
    privacy: string;
    contactTitle: string;
    socialTitle: string;
    backToTop: string;
    rights: string;
  };

  /** closing call to action: one sentence, `highlight` being a phrase of it shown in green */
  cta: {
    /** one sentence set on exactly two lines (from tablet up) */
    lines: [string, string];
    highlight: string;
    button: string;
  };

  notFound: {
    title: string;
    body: string;
    button: string;
  };

  metadata: {
    home: { title: string; description: string };
    about: { title: string; description: string };
    services: { title: string; description: string };
    work: { title: string; description: string };
    contact: { title: string; description: string };
  };

  home: {
    /**
     * One sentence set on exactly three lines; `highlight` is a phrase found
     * in one of them, shown in green. `cta` labels the button to /contact.
     */
    hero: { lines: [string, string, string]; highlight: string; cta: string; imageAlt: string };
    /** `intro` opens the expertise grid; `highlight` is a phrase of it, shown in green */
    /** `intro` sits above the expertise grid, `outro` right under it; each `…Highlight` is a phrase of it, in green */
    expertise: { intro: string; highlight: string; outro: string; outroHighlight: string; learnMore: string };
    industries: { title: string };
    stats: { title: string };
    /**
     * `title` heads the work list on other pages; on the home showcase `intro`
     * opens it (`highlight` is a phrase of it, in green) and `next` is the
     * call-to-action panel closing it (its `highlight` is a phrase of its title).
     */
    work: {
      title: string;
      intro: string;
      highlight: string;
      next: { title: string; highlight: string; body: string; cta: string; allWork: string };
    };
    testimonials: { title: string };
    /** opens the FAQ (`faqs`) that follows the testimonials */
    faq: { title: string; intro: string };
    /**
     * opens the two packaged offers (`offers`); `highlight` is a phrase of
     * `title`, `hint` invites to open one, `open` / `close` label its toggle
     */
    offers: { title: string; highlight: string; hint: string; open: string; close: string };
    /** "how it works": the steps of `process` */
    process: { title: string; intro: string };
  };

  /** page heroes: `highlight` is a phrase of `title`, shown in green */
  about: {
    hero: { title: string; highlight: string; body: string; cta: string };
    panels: {
      problemLabel: string;
      problem: string;
      proofLabel: string;
      proof: string;
      statValue: string;
      statLabel: string;
      statCta: string;
      photoAlt: string;
    };
    founding: string;
    /** a phrase of `founding`, shown in green once its words have sharpened */
    foundingHighlight: string;
    milestonesIntro: { title: string; body: string };
    milestones: { tag: string; title: string; body: string }[];
    process: { title: string; intro: string };
  };

  services: {
    hero: { title: string; highlight: string; body: string; cta: string };
    pillarsTitle: string;
    pillars: { title: string; body: string }[];
    expertiseTitle: string;
    /** labels the case study teaser under each expertise */
    relatedWork: string;
    benefits: { title: string; items: { title: string; body: string }[] };
    workTeaserLearnMore: string;
    /** labels of the page of each expertise (/services/[slug]) */
    detail: {
      cta: string;
      ctaNote: string;
      discover: string;
      benefitsTitle: string;
      casesTitle: string;
      casesBody: string;
      before: string;
      done: string;
      result: string;
      next: string;
    };
  };

  /**
   * The two packaged offers, on the home and services pages. `panels` are the
   * words of the two small illustrations an open offer shows (which drawing
   * goes with which is set in `data/services.ts`, `offerVisuals`).
   */
  offers: {
    name: string;
    title: string;
    body: string;
    cta: string;
    panels: { tag: string; caption: string; items: string[] }[];
  }[];

  /**
   * The four expertises: `body` and `bullets` on the home cards; `page` is
   * the expertise's own page — its opener (`highlight` a phrase of `title`),
   * why it matters, and the four benefits (also listed on /services).
   */
  expertise: {
    number: string;
    title: string;
    body: string;
    bullets: string[];
    page: {
      title: string;
      highlight: string;
      body: string;
      imageAlt: string;
      whyTitle: string;
      why: string[];
      benefits: { title: string; body: string }[];
    };
  }[];

  /** client results shown on the expertise pages: before → what was set up → result */
  clientCases: { name: string; sector: string; before: string; done: string; result: string }[];

  industries: { title: string; body: string }[];

  /** `cta` of the first step labels the button that closes the section */
  process: { number: string; title: string; body: string; cta: string }[];

  /** `details` is the back face of each figure card */
  stats: {
    body: string;
    value: string;
    label: string;
    details: { title: string; points: string[] };
  }[];

  testimonials: { quote: string; name: string; role: string }[];

  faqs: { question: string; answer: string }[];

  work: {
    hero: { title: string; highlight: string; body: string };
    viewProject: string;
    resultsLabel: string;
    allWork: string;
    nextProject: string;
    sectionLabels: { intro: string; goals: string; solution: string };
  };

  caseStudies: {
    slug: string;
    sector: string;
    title: string;
    summary: string;
    bullets: string[];
    body: {
      intro: string;
      goals: string;
      goalsBullets: string[];
      solution: string;
      solutionBullets: string[];
      pullQuote: string;
    };
    testimonial: { quote: string; name: string; role: string };
  }[];

  contact: {
    hero: { title: string; highlight: string; body: string };
    formTitle: string;
    formBody: string;
    /** the booking widget: pick a format, a day and a time, then confirm */
    booking: {
      title: string;
      body: string;
      steps: { mode: string; day: string; time: string; project: string; documents: string; details: string };
      modes: Record<'meet' | 'phone', { label: string; hint: string }>;
      timeZoneNote: string;
      loading: string;
      noSlots: string;
      nameLabel: string;
      emailLabel: string;
      companyLabel: string;
      phoneLabel: string;
      optional: string;
      /** the project step: what it is about (several needs), a few words, and when */
      project: {
        needsLabel: string;
        needsHint: string;
        needs: Record<'presence' | 'automation' | 'apps' | 'ai' | 'data' | 'other', string>;
        descriptionLabel: string;
        descriptionPlaceholder: string;
        timelineLabel: string;
        timelinePlaceholder: string;
        timelines: Record<'asap' | 'month' | 'quarter' | 'later' | 'unsure', string>;
        next: string;
      };
      /** the documents step; `{max}` and `{size}` are replaced in `limits` */
      documents: {
        intro: string;
        drop: string;
        browse: string;
        limits: string;
        remove: string;
        unavailable: string;
        next: string;
        skip: string;
        uploading: string;
        uploaded: string;
        failed: string;
      };
      submit: string;
      submitting: string;
      /** `{n}` and `{total}` are replaced */
      stepOf: string;
      back: string;
      successTitle: string;
      /** `{email}` is replaced */
      successBody: string;
      /** after a request sent while Google Calendar isn't connected (confirmed by hand) */
      pendingTitle: string;
      /** `{email}` is replaced */
      pendingBody: string;
      joinLabel: string;
      /** `{phone}` is replaced */
      phoneNote: string;
      another: string;
      errors: {
        name: string;
        company: string;
        email: string;
        phone: string;
        needs: string;
        description: string;
        /** `{name}` and `{size}` are replaced */
        tooBig: string;
        /** `{name}` is replaced */
        badType: string;
        /** `{max}` is replaced */
        tooManyFiles: string;
        slotTaken: string;
        tooMany: string;
        generic: string;
        notConfigured: string;
      };
    };
    form: {
      nameLabel: string;
      companyLabel: string;
      sizeLabel: string;
      sizeOptions: string[];
      sizePlaceholder: string;
      emailLabel: string;
      messageLabel: string;
      submitLabel: string;
      sentLabel: string;
      thanksMessage: string;
      notConfiguredMessage: string;
      errorMessage: string;
      errors: {
        name: string;
        company: string;
        size: string;
        email: string;
        message: string;
      };
    };
  };
};
