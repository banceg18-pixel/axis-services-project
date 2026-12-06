import type { MediaName } from "./media.generated";

/**
 * Content model shared by the Kingsman site and the reference reproduction.
 *
 * Rich-text convention for titles (keeps copy editable without JSX):
 *   "\n"        → line break
 *   "*words*"   → accent (blue on the reference, ember serif italic on Kingsman)
 */
export type RichTitle = string;

/** Marks copy that is provisional and must be validated or replaced. */
export type Provisional = { provisional?: true; note?: string };

export type ImageRef =
  | { kind: "media"; name: MediaName; alt: string }
  | { kind: "static"; src: string; width: number; height: number; alt: string };

export type Link = { label: string; href: string; external?: boolean; ariaLabel?: string };

export type Cta = Link & { variant?: "primary" | "alt" };

export type IconName =
  | "arrow"
  | "check"
  | "chevron-left"
  | "chevron-right"
  | "plus"
  | "close"
  | "menu"
  | "whatsapp"
  | "phone"
  | "mail"
  | "pin"
  | "truck"
  | "shield"
  | "leaf"
  | "flame"
  | "bolt"
  | "clock"
  | "star"
  | "package"
  | "chat"
  | "spark"
  | "card"
  | "lock"
  | "store"
  | "chevron-down";

export type StackCardContent = {
  id: string;
  front:
    | {
        kind: "product";
        brand: string;
        brandSub: string;
        image: ImageRef;
        labels: { name: string; role: string }[];
        title: string;
        text: string;
      }
    | { kind: "photo"; image: ImageRef; focal?: string; title: string; subtitle: string; text: string };
  back: {
    logo: string;
    rows: { label: string; value: string; strong?: boolean }[];
    footnote?: string;
  };
  flipLabel: string;
};

export type FeatureContent = {
  title: string;
  text: string;
  bullets: string[];
  image: ImageRef;
  /** where the overflowing object sits */
  side: "left" | "right";
  imageWidth?: number;
  imageRotate?: number;
};

/** Long-form chapter of the editorial section (client copy, SEO). */
export type StoryChapter = {
  title: RichTitle;
  paragraphs: string[];
  /** ingredient cards */
  ingredients?: { name: string; text: string }[];
  /** big figures */
  facts?: { value: string; label: string }[];
  /** check lists, optionally titled */
  lists?: { title?: string; items: string[] }[];
  /** reason cards */
  reasons?: { icon: IconName; title: string; text: string }[];
  closing?: string;
  image?: ImageRef;
};

export type SiteContent = {
  meta: {
    siteUrl: string;
    title: string;
    description: string;
    ogImage: string;
    noindex?: boolean;
  };
  brand: { name: string; logo: ImageRef | null; logoText?: string; homeHref: string };
  nav: { links: Link[]; cta: Cta; menuLabel: string; closeLabel: string };
  stickyCta?: { kicker: string; value: string; detail?: string; cta: Cta };
  ageNotice?: { text: string; accept: string } & Provisional;

  hero: {
    proof: { text: string; strong?: string; icon?: IconName }[];
    eyebrow?: string;
    title: RichTitle;
    lead: string;
    text: string;
    cta: Cta;
    secondary?: Cta;
    /** small price hint next to the buttons */
    priceHint?: string;
    background: ImageRef;
    /** CSS object-position of the background photo */
    focal?: string;
    /** mirror the background photo horizontally */
    flip?: boolean;
    /** "cover": full-bleed photo (reference) · "stage": photo + floating products (Kingsman) */
    layout: "cover" | "stage";
    product?: { image: ImageRef; rotate: number; width: number };
    /** floating product cut-outs of the "stage" layout (x/y = centre, % of the stage) */
    products?: { image: ImageRef; width: number; rotate: number; x: number; y: number; depth: number }[];
  };

  marquee: {
    eyebrow: string;
    items: { label: string; kind: "logo" | "word"; src?: string; width?: number; height?: number }[];
    speed: number;
  };

  intro: { id?: string; eyebrow: string; title: RichTitle; text: string };

  stack: {
    bgWords: [string, string];
    carbon?: boolean;
    cards: StackCardContent[];
    labels: { prev: string; next: string; region: string; close: string };
  };

  numbers: { items: { value: number; prefix?: string; suffix?: string; label: string }[] } & Provisional;

  features: {
    id?: string;
    eyebrow?: string;
    title: RichTitle;
    text: string;
    items: FeatureContent[];
  };

  fullBleed: {
    image: ImageRef;
    eyebrow?: string;
    title: RichTitle;
    text: string;
    cta: Cta;
    tear?: boolean;
    /** "bleed": photo fills the section · "framed": photo in a frame next to the copy (keeps low-res photos sharp) */
    layout?: "bleed" | "framed";
  };

  chart: {
    id?: string;
    title: RichTitle;
    text: string;
    card: { eyebrow: string; title: string; text: string };
  } & (
    | {
        kind: "comparison";
        ticks: string[];
        series: { name: string; color: string; path: string; label: { x: number; y: number } }[];
        hero: { name: string; points: string[] };
        others: { name: string; note: string; color: string }[];
      }
    | {
        kind: "ritual";
        ticks: { label: string; at: number }[];
        milestones: { at: number; title: string; text: string }[];
        band: { from: number; to: number; label: string };
        legend: { title: string; points: string[] };
        footnote: string;
      }
  );

  /** reference layout only */
  plan?: { eyebrow: string; title: RichTitle; text: string };

  /** Kingsman shop (prices live in src/content/offers.ts) */
  offers?: { eyebrow?: string; title: RichTitle; text: string; trust: { icon: IconName; label: string }[] };

  story?: { id: string; title: RichTitle; lead: string; image?: ImageRef; chapters: StoryChapter[]; note?: string };
  faq?: { id?: string; eyebrow?: string; title: RichTitle; items: { q: string; a: string }[] } & Provisional;

  /** reference layout only */
  pricing?: {
    product: {
      brand: string;
      brandSub: string;
      items: { name: string; role: string; icon: IconName }[];
      image: ImageRef;
      imageWidth: number;
      imageRotate: number;
    };
    offer: {
      name: string;
      badge: string;
      kicker: string;
      price: string;
      unit?: string;
      was?: string;
      detail?: string;
      perks: string[];
      cta: Cta;
      fineprint: string;
    } & Provisional;
  };

  steps: {
    id?: string;
    eyebrow?: string;
    title: RichTitle;
    items: { kicker: string; title: string; text: string }[];
  };

  testimonials: {
    id?: string;
    eyebrow?: string;
    title: RichTitle;
    bgText: [string, string];
    disclaimer?: string;
    /** "marquee" (reference, many reviews) or "wall" (rating summary + a few review cards) */
    layout?: "marquee" | "wall";
    items: { name: string; title: string; quote: string; rating: number; avatar?: string; date?: string; source?: string; verified?: boolean }[];
    rating?: {
      label: string;
      value: number;
      source: string;
      count?: number;
      /** share of 5★ … 1★ ratings, in % */
      distribution?: number[];
      note?: string;
    };
  } & Provisional;

  finalCta: { title: RichTitle; text: string; cta: Cta; secondary?: Cta };

  footer: {
    tagline?: string;
    columns?: { title: string; links: (Link & { icon?: IconName })[] }[];
    payments?: string[];
    credit?: string;
    features?: { icon: IconName; label: string }[];
    contacts: { icon: IconName; label: string; href: string; external?: boolean }[];
    paragraphs: { title?: string; text: string }[];
    copyright?: string;
    links: Link[];
  };
};
