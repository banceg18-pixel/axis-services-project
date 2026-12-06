import type { ImageRef, SiteContent } from "./types";

/**
 * Neutral content for /reference — a structural reproduction of
 * quad.medvi.org used only to compare layout and motion. No copy, image or
 * trademark of the reference is reused: texts are generic placeholders of
 * similar length, visuals are the vector placeholders in /public/reference.
 */

const img = (name: string, width: number, height: number, alt = ""): ImageRef => ({
  kind: "static",
  src: `/reference/${name}`,
  width,
  height,
  alt,
});

const cta = { label: "Get started", href: "#reference-top" };

export const reference: SiteContent = {
  meta: {
    siteUrl: "https://kingsman-candy.example",
    title: "Reference reproduction",
    description: "Structural reproduction used for visual comparison. Not for publication.",
    ogImage: "/og-kingsman.jpg",
    noindex: true,
  },
  brand: { name: "BRAND", logo: null, logoText: "BRAND", homeHref: "/reference/" },
  nav: {
    links: [
      { label: "Science", href: "#science" },
      { label: "How it Works", href: "#how-it-works" },
      { label: "Testimonials", href: "#testimonials" },
    ],
    cta: { label: "Get started", href: "#reference-top" },
    menuLabel: "Open menu",
    closeLabel: "Close menu",
  },
  stickyCta: { kicker: "Starting at", value: "$00/mo", detail: "Save $00", cta: { label: "Start my private evaluation", href: "#reference-top" } },

  hero: {
    proof: [
      { strong: "Excellent 4.5 out of 5", text: "Rating source", icon: "star" },
      { text: "Placeholder origin | Placeholder claim", icon: "shield" },
    ],
    eyebrow: "Brand product  ·  Product category",
    title: "A bold promise in\nthree short lines.",
    lead: "First question? Second question? Third question?",
    text: "One sentence that explains what the product does for you.",
    cta: { label: "Start my private evaluation", href: "#reference-top", variant: "alt" },
    layout: "cover",
    background: img("hero.svg", 1440, 900, ""),
    product: { image: img("vial.svg", 180, 370, "Product placeholder"), rotate: 13, width: 140 },
  },

  marquee: {
    eyebrow: "Globally recognized",
    speed: 60,
    items: ["Outlet One", "OUTLET", "News Co", "healthsite", "MAGAZINE", "The Daily Paper", "Newswire", "COMPANY", "Journal"].map(
      (label) => ({ kind: "word" as const, label }),
    ),
  },

  intro: {
    id: "science",
    eyebrow: "The breakthrough",
    title: "First line of the claim,\n*Second line in accent.*",
    text: "Supporting sentence of medium length that explains the benefit in plain words.",
  },

  stack: {
    bgWords: ["Prod", "Stack"],
    labels: { prev: "Previous card", next: "Next card", region: "Product cards", close: "Back to front" },
    cards: [
      {
        id: "product",
        flipLabel: "See the science",
        front: {
          kind: "product",
          brand: "PRODUCT",
          brandSub: "4-in-1 performance",
          image: img("vial.svg", 180, 370, "Product placeholder"),
          labels: [
            { name: "Ingredient A", role: "Benefit one" },
            { name: "Ingredient B", role: "Benefit two" },
            { name: "Ingredient C", role: "Benefit three" },
            { name: "Ingredient D", role: "Benefit four" },
          ],
          title: "Complete Stack",
          text: "1 solution, 4 ingredients",
        },
        back: {
          logo: "BRAND",
          rows: [
            { label: "Ingredient", value: "Ingredient A", strong: true },
            { label: "Mechanism", value: "Short description of how the ingredient works." },
            { label: "Benefit", value: "Short description of the benefit for the user." },
          ],
        },
      },
      ...(["card-1.svg", "card-2.svg", "card-3.svg"] as const).map((file, i) => ({
        id: `photo-${i}`,
        flipLabel: "See the science",
        front: {
          kind: "photo" as const,
          image: img(file, 503, 640),
          title: ["The Spark", "The Strength", "The Stamina"][i] as string,
          subtitle: ["Subtitle one", "Subtitle two", "Subtitle three"][i] as string,
          text: "One short supporting line.",
        },
        back: {
          logo: "BRAND",
          rows: [
            { label: "Ingredient", value: `Ingredient ${"BCD"[i]}`, strong: true },
            { label: "Mechanism", value: "Short description of how the ingredient works." },
            { label: "Benefit", value: "Short description of the benefit for the user." },
          ],
        },
      })),
    ],
  },

  numbers: {
    items: [
      { value: 15, suffix: " min", label: "Activation time" },
      { value: 4, label: "Powerful ingredients" },
      { value: 36, suffix: " hr", label: "Response window" },
    ],
  },

  features: {
    eyebrow: "The advantage",
    title: "Engineered for *your body.*",
    text: "A short line that sets up the three arguments below.",
    items: [
      {
        title: "Argument one",
        text: "Two or three lines of explanation that describe the first argument in a calm, factual tone for the reader.",
        bullets: ["First supporting point.", "Second supporting point.", "Third supporting point."],
        image: img("object-1.svg", 300, 300),
        side: "right",
        imageWidth: 270,
      },
      {
        title: "Argument two.",
        text: "Two or three lines of explanation that describe the second argument in a calm, factual tone for the reader.",
        bullets: ["First supporting point.", "Second supporting point.", "Third supporting point."],
        image: img("object-2.svg", 300, 300),
        side: "left",
        imageWidth: 270,
      },
      {
        title: "Argument three.",
        text: "Two or three lines of explanation that describe the third argument.",
        bullets: ["First supporting point.", "Second supporting point.", "Third supporting point."],
        image: img("object-3.svg", 300, 300),
        side: "right",
        imageWidth: 260,
      },
    ],
  },

  fullBleed: {
    image: img("fullbleed.svg", 1440, 900),
    eyebrow: "No waiting. No lines.",
    title: "Your best result.\nDelivered.",
    text: "Two lines of supporting copy that invite the visitor to start the process right now.",
    cta: { label: "Get started", href: "#reference-top" },
  },

  chart: {
    kind: "comparison",
    title: "*Why settle* for an\nincomplete formula?",
    text: "See how the formula compares",
    card: {
      eyebrow: "The ultimate stack",
      title: "Old way vs. the new way",
      text: "One or two lines that explain what the chart compares and why it matters.",
    },
    ticks: ["10M", "15M", "4HR", "36HR"],
    series: [
      { name: "Option A", color: "#10b981", path: "M136 279 C160 279 175 130 220 130 C270 130 330 279 390 279", label: { x: 220, y: 130 } },
      { name: "Option B", color: "#3b82f6", path: "M270 279 C300 279 320 70 350 70 C380 70 400 279 420 279", label: { x: 350, y: 70 } },
      { name: "Option C", color: "#7c3aed", path: "M300 279 C350 279 380 120 470 110 C540 104 590 104 616 104", label: { x: 470, y: 110 } },
    ],
    hero: { name: "New way", points: ["Starts in 10 minutes", "Peak strength", "Lasts all weekend", "Boosts desire"] },
    others: [
      { name: "Option A", note: "(Starts fast)", color: "#10b981" },
      { name: "Option B", note: "(Max strength)", color: "#3b82f6" },
      { name: "Option C", note: "(Lasts longer)", color: "#7c3aed" },
    ],
  },

  plan: {
    eyebrow: "Premium power without the markup.",
    title: "The power of four.\n*In one dose.*",
    text: "Two lines of copy about value: direct delivery, no middleman, no awkwardness, just results.",
  },

  pricing: {
    product: {
      brand: "PRODUCT",
      brandSub: "4-in-1 performance",
      items: [
        { name: "Ingredient A", role: "Benefit one", icon: "flame" },
        { name: "Ingredient B", role: "Benefit two", icon: "bolt" },
        { name: "Ingredient C", role: "Benefit three", icon: "spark" },
        { name: "Ingredient D", role: "Benefit four", icon: "clock" },
      ],
      image: img("vial.svg", 180, 370),
      imageWidth: 259,
      imageRotate: -7,
    },
    offer: {
      name: "Product plan",
      badge: "Most popular",
      kicker: "Starting at",
      price: "$00",
      unit: "/month",
      was: "$00",
      detail: "Or bundle & save more",
      perks: ["Consultation included", "Free shipping", "24/7 support", "Cancel anytime"],
      cta,
      fineprint: "Risk-free placeholder line.",
    },
  },

  steps: {
    id: "how-it-works",
    eyebrow: "How it works",
    title: "3 steps to total confidence",
    items: [
      { kicker: "Step 1", title: "Online visit", text: "Answer a few questions. It takes a few minutes." },
      { kicker: "Step 2", title: "Approval", text: "A professional reviews your request within a day." },
      { kicker: "Step 3", title: "Fast discreet delivery", text: "Your order arrives in a plain package." },
    ],
  },

  testimonials: {
    id: "testimonials",
    eyebrow: "Testimonials",
    title: "Verified results from\n*00,000+* people",
    bgText: ["What Our", "Clients Say"],
    items: ["Alex", "Ben", "Chris", "Dan", "Eli", "Finn"].map((n, i) => ({
      name: `${n} ${"ABCDEF"[i]}.`,
      title: "Short review title",
      quote: "A placeholder review of two to four lines describing a generic positive experience with the product.",
      rating: i === 3 ? 4 : 5,
    })),
    rating: { label: "Excellent", value: 4.5, source: "Rating source" },
  },

  finalCta: {
    title: "Your best result is\n*one click away.*",
    text: "A short reassurance line about the first step and who reviews the request.",
    cta,
  },

  footer: {
    features: [
      { icon: "truck", label: "Free, expedited delivery" },
      { icon: "shield", label: "Expert-led plans" },
      { icon: "star", label: "No hidden fees" },
    ],
    contacts: [
      { icon: "mail", label: "hello@example.com", href: "mailto:hello@example.com" },
      { icon: "phone", label: "(000) 000-0000", href: "tel:+10000000000" },
      { icon: "pin", label: "000 Placeholder St., City", href: "#reference-top" },
    ],
    paragraphs: [
      { text: "Placeholder disclaimer paragraph of two lines, matching the length of the reference's regulatory notice." },
      { title: "Partners", text: "Placeholder paragraph about partners, of two lines." },
    ],
    copyright: "© 2026 Brand. All rights reserved",
    links: ["Terms", "Privacy", "Practices", "Refunds", "Consent", "Residents", "Rights"].map((label) => ({
      label,
      href: "#reference-top",
    })),
  },
};
