// Generates a FICTITIOUS catalogue so every shop screen (categories, listings,
// pagination, filters, product pages, cart) can be seen filled.
//
//   node scripts/generate-sample-catalog.mjs
//
// It rewrites data/products.json and data/categories.json and draws the
// placeholder illustrations under public/images/exemple-*.svg. Every name,
// producer and price is invented and is not a real product. To go back to an
// empty shop, write `{ "items": [] }` in those two files (or run the script
// with --empty).
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const IMAGES = path.join(ROOT, "public", "images");
const now = new Date().toISOString();
const write = (file, value) => writeFileSync(path.join(ROOT, file), JSON.stringify(value, null, 2) + "\n");

if (process.argv.includes("--empty")) {
  write("data/products.json", { generatedAt: now, count: 0, items: [] });
  write("data/categories.json", { generatedAt: now, count: 0, items: [], pages: [] });
  console.log("catalogue vidé");
  process.exit(0);
}

/* ------------------------------------------------------- illustrations */

const PALETTE = {
  or: ["#f1dc9a", "#c9a24a", "#8a6d1f"],
  argent: ["#f4f6f8", "#b4bcc6", "#7b8590"],
};

function ingot(metal, view) {
  const [light, mid, dark] = PALETTE[metal];
  const skew = [0, 40, -40][view];
  return `<g transform="translate(${skew} 0)">
    <polygon points="250,470 750,470 690,650 310,650" fill="${dark}"/>
    <polygon points="310,650 690,650 690,690 310,690" fill="${mid}" opacity="0.8"/>
    <polygon points="290,400 710,400 750,470 250,470" fill="${light}"/>
    <rect x="360" y="500" width="280" height="110" rx="10" fill="none" stroke="${light}" stroke-width="6" opacity="0.7"/>
  </g>`;
}

function coin(metal, view) {
  const [light, mid, dark] = PALETTE[metal];
  const rx = [230, 190, 150][view];
  return `<ellipse cx="500" cy="520" rx="${rx}" ry="230" fill="${dark}"/>
    <ellipse cx="500" cy="520" rx="${rx - 14}" ry="216" fill="${mid}"/>
    <ellipse cx="500" cy="520" rx="${rx - 50}" ry="180" fill="none" stroke="${light}" stroke-width="10"/>
    <ellipse cx="500" cy="520" rx="${Math.max(rx - 120, 40)}" ry="110" fill="${light}" opacity="0.55"/>`;
}

function svg(type, view) {
  const [kind, metal] = type.split("-");
  const body = kind === "lingot" ? ingot(metal, view) : coin(metal, view);
  const bg = ["#f5f6f8", "#eef0f4", "#f8f5ee"][view];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" role="img" aria-label="Illustration du produit">
  <rect width="1000" height="1000" fill="${bg}"/>
  ${body}
  <text x="500" y="900" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="34" fill="#6b7280">Illustration factice</text>
</svg>
`;
}

mkdirSync(IMAGES, { recursive: true });
const TYPES = ["lingot-or", "lingot-argent", "piece-or", "piece-argent"];
for (const type of TYPES) {
  for (let view = 0; view < 3; view++) {
    writeFileSync(path.join(IMAGES, `exemple-${type}-${view + 1}.svg`), svg(type, view));
  }
}

/* ------------------------------------------------------------- catalogue */

const PRODUCERS = ["Fonderie Exemple", "Atelier Exemple", "Monnaie Exemple"];
const SERIES = ["I", "II", "III", "IV", "V", "VI", "VII"];
const PATHS = {
  root: "/boutique/",
  or: "/boutique/achat-or/",
  argent: "/boutique/achat-argent/",
  "lingot-or": "/boutique/achat-or/lingots/",
  "piece-or": "/boutique/achat-or/pieces/",
  "lingot-argent": "/boutique/achat-argent/lingots/",
  "piece-argent": "/boutique/achat-argent/pieces/",
};
const CATEGORY_NAMES = {
  "lingot-or": "Lingots d'or",
  "piece-or": "Pièces d'or",
  "lingot-argent": "Lingots d'argent",
  "piece-argent": "Pièces d'argent",
};

const slugify = (text) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
const fmt = (n) => String(n).replace(".", ",");

/** [type, name, weight in g, producer index, model label] */
const specs = [];
for (const w of [1, 2.5, 5, 10, 20, 31.1, 50, 100, 250, 500]) {
  ["A", "B", "C"].forEach((model, i) => specs.push(["lingot-or", `Lingot d'or ${fmt(w)} g (modèle ${model})`, w, i, model]));
}
for (const w of [3.2, 6.45, 7.32, 9.67, 15.55, 31.1]) {
  ["I", "II"].forEach((s, i) => specs.push(["piece-or", `Pièce d'or ${fmt(w)} g (série ${s})`, w, i, s]));
}
for (const w of [10, 20, 50, 100, 250, 500, 1000]) {
  ["A", "B"].forEach((model, i) => specs.push(["lingot-argent", `Lingot d'argent ${fmt(w)} g (modèle ${model})`, w, i, model]));
}
for (const [label, w] of [["1/2 once", 15.55], ["1 once", 31.1]]) {
  SERIES.forEach((s, i) => specs.push(["piece-argent", `Pièce d'argent ${label} (série ${s})`, w, i % 3, s]));
}

const products = specs.map(([type, name, weight, producerIndex], index) => {
  const metal = type.endsWith("or") ? "Or" : "Argent";
  const perGram = metal === "Or" ? 100 : 1.1;
  const premium = 1.02 + producerIndex * 0.02 + (weight < 10 ? 0.06 : 0);
  const price = Math.round(weight * perGram * premium * 100) / 100;
  const taxRate = metal === "Or" ? 0 : 20;
  const taxExcluded = Math.round((price / (1 + taxRate / 100)) * 100) / 100;
  const quantity = (index * 7) % 9 === 0 ? 0 : 3 + ((index * 5) % 28);
  const images = Array.from({ length: 1 + (index % 3) }, (_, v) => ({
    id: `ex-${index + 1}-${v + 1}`,
    src: `/images/exemple-${type}-${v + 1}.svg`,
    webp: null,
    thumb: `/images/exemple-${type}-${v + 1}.svg`,
    thumbWebp: null,
    hasMaster: true,
    remoteMaster: null,
    alt: name,
  }));
  const slug = slugify(name);
  const categoryPath = PATHS[type];
  const categoryName = CATEGORY_NAMES[type];
  return {
    id: 900001 + index,
    slug,
    path: `${categoryPath}${slug}/`,
    name,
    reference: `EX-${String(index + 1).padStart(3, "0")}`,
    manufacturer: PRODUCERS[producerIndex % PRODUCERS.length],
    categorySlug: categoryPath.split("/").filter(Boolean).pop(),
    categoryName,
    categoryPath,
    price,
    priceTaxExcluded: taxExcluded,
    priceWithoutReduction: price,
    reduction: 0,
    currency: "EUR",
    taxRate,
    quantity,
    minimalQuantity: 1,
    availableForOrder: true,
    active: true,
    condition: "Neuf",
    deliveryInStock: "",
    deliveryOutStock: "",
    weightUnit: "g",
    description:
      `<h2>${name}</h2>\n<p>Description factice : ce texte occupe la place de la présentation du produit (origine, fabrication, usage). À remplacer par le contenu réel.</p>\n` +
      `<h2>Informations complémentaires</h2>\n<p>Second paragraphe factice pour visualiser la mise en page de la fiche produit.</p>`,
    descriptionShort: "Produit factice servant à visualiser le catalogue.",
    metaTitle: null,
    metaDescription: null,
    features: {
      "Métal précieux": metal,
      Poids: `${fmt(weight)} g`,
      Pureté: metal === "Or" ? "999,9 ‰" : "999 ‰",
      Producteur: PRODUCERS[producerIndex % PRODUCERS.length],
      Qualité: "Valeur exemple",
    },
    reviews: index % 5 === 0 ? { rating: 4 + (index % 10) / 10, count: 3 + (index % 17) } : null,
    breadcrumbs: [],
    images,
    coverImage: images[0].src,
    sourceUrl: null,
  };
});

const count = (type) => products.filter((p) => p.categoryPath === PATHS[type]).length;
const orTotal = count("lingot-or") + count("piece-or");
const argentTotal = count("lingot-argent") + count("piece-argent");

const crumbs = (...items) => items.map(([label, href]) => ({ label, href }));
const categories = [
  {
    path: PATHS.root, slug: "boutique", title: "Boutique",
    description: "Description de la boutique à compléter.",
    breadcrumbs: crumbs(["Boutique", PATHS.root]),
    productCount: products.length, childPaths: [PATHS.or, PATHS.argent],
  },
  {
    path: PATHS.or, slug: "achat-or", title: "Or",
    description: "Description de la catégorie à compléter.",
    breadcrumbs: crumbs(["Boutique", PATHS.root], ["Or", PATHS.or]),
    productCount: orTotal, childPaths: [PATHS["lingot-or"], PATHS["piece-or"]],
  },
  {
    path: PATHS.argent, slug: "achat-argent", title: "Argent",
    description: "Description de la catégorie à compléter.",
    breadcrumbs: crumbs(["Boutique", PATHS.root], ["Argent", PATHS.argent]),
    productCount: argentTotal, childPaths: [PATHS["lingot-argent"], PATHS["piece-argent"]],
  },
  ...TYPES.map((type) => {
    const parent = type.endsWith("or") ? "or" : "argent";
    return {
      path: PATHS[type], slug: PATHS[type].split("/").filter(Boolean).pop(), title: CATEGORY_NAMES[type],
      description: "Description de la catégorie à compléter.",
      breadcrumbs: crumbs(["Boutique", PATHS.root], [parent === "or" ? "Or" : "Argent", PATHS[parent]], [CATEGORY_NAMES[type], PATHS[type]]),
      productCount: count(type), childPaths: [],
    };
  }),
];

for (const product of products) {
  const category = categories.find((c) => c.path === product.categoryPath);
  product.breadcrumbs = [...category.breadcrumbs, { label: product.name, href: null }];
}

write("data/products.json", { generatedAt: now, count: products.length, items: products });
write("data/categories.json", { generatedAt: now, count: categories.length, items: categories, pages: [] });
console.log(`${products.length} produits factices, ${categories.length} catégories, ${TYPES.length * 3} illustrations`);
