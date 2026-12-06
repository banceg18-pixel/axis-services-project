import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync, statSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SCRAPED_DIR = process.env.SCRAPED_DIR ?? path.join(ROOT, "scraped-products");
const PRODUCTS_JSON_SRC = path.join(SCRAPED_DIR, "products.json");
const DEST_IMG_BASE = path.join(ROOT, "public", "images", "products");
const DATA_PRODUCTS = path.join(ROOT, "data", "products.json");
const DATA_CATEGORIES = path.join(ROOT, "data", "categories.json");
const CARTS_JSON = path.join(ROOT, "data", "runtime", "carts.json");

const BRAND_NAME = "Maison Joubert";

if (!existsSync(PRODUCTS_JSON_SRC)) {
  console.error("Fichier source introuvable:", PRODUCTS_JSON_SRC);
  process.exit(1);
}

const rawProducts = JSON.parse(readFileSync(PRODUCTS_JSON_SRC, "utf-8"));
console.log(`Chargement de ${rawProducts.length} produits sources...`);

// ------------------------------------------------------------------ Weights
function extractWeight(name, description = "") {
  const n = (name || "").toLowerCase();
  const d = (description || "").toLowerCase();

  if (n.includes("1000-gramme") || n.includes("1000 gramme") || n.includes("1000g") || n.includes("1000 gr") || n.includes("1 kg") || n.includes("1kg") || n.includes("1 kilo") || n.includes("kilo net")) return "1000 g (1 kg)";
  if (n.includes("500-gramme") || n.includes("500 gramme") || n.includes("500g") || n.includes("500 gr")) return "500 g";
  if (n.includes("250-gramme") || n.includes("250 gramme") || n.includes("250g") || n.includes("250 gr")) return "250 g";
  if (n.includes("100-gramme") || n.includes("100 gramme") || n.includes("100g") || n.includes("100 gr")) return "100 g";
  if (n.includes("50-gramme") || n.includes("50 gramme") || n.includes("50g") || n.includes("50 gr")) return "50 g";
  if (n.includes("20-gramme") || n.includes("20 gramme") || n.includes("20g") || n.includes("20 gr")) return "20 g";
  if (n.includes("10-gramme") || n.includes("10 gramme") || n.includes("10g") || n.includes("10 gr")) return "10 g";
  if (n.includes("5-gramme") || n.includes("5 gramme") || n.includes("5g") || n.includes("5 gr")) return "5 g";
  if (n.includes("2,5-gramme") || n.includes("2.5 gramme") || n.includes("2,5 gramme") || n.includes("2.5g") || n.includes("2,5g")) return "2,5 g";
  if (n.includes("1-gramme") || n.includes("1 gramme") || n.includes("1g") || n.includes("1 gr")) return "1 g";

  if (n.includes("1/20 oz") || n.includes("1/20-oz") || n.includes("1-20-oz") || n.includes("1-20 oz") || n.includes("1/20")) return "1/20 oz (1,55 g)";
  if (n.includes("1/10 oz") || n.includes("1/10-oz") || n.includes("1-10-oz") || n.includes("1-10 oz") || n.includes("1/10")) return "1/10 oz (3,11 g)";
  if (n.includes("1/4 oz") || n.includes("1-4-oz") || n.includes("1/4-oz") || n.includes("1-4 oz") || n.includes("1/4")) return "1/4 oz (7,78 g)";
  if (n.includes("1/2 oz") || n.includes("1-2-oz") || n.includes("1/2-oz") || n.includes("1-2 oz") || n.includes("1/2")) return "1/2 oz (15,55 g)";
  if (n.includes("31,1") || n.includes("31.1") || n.includes("1 oz") || n.includes("1-oz") || n.includes("1 once") || n.includes("1oz")) return "1 oz (31,1 g)";
  if (n.includes("2 oz") || n.includes("2-oz") || n.includes("2 onces")) return "2 oz (62,2 g)";
  if (n.includes("5 kilo") || n.includes("5kg") || n.includes("5 kg")) return "5 kg";
  if (n.includes("10 oz") || n.includes("10-oz")) return "10 oz (311 g)";
  if (n.includes("100 oz") || n.includes("100-oz")) return "100 oz (3,11 kg)";

  if (n.includes("20 francs") || n.includes("20 franc")) return "6,45 g (dont 5,81 g or pur)";
  if (n.includes("10 florins")) return "6,72 g (dont 6,05 g or pur)";
  if (n.includes("50 pesos")) return "41,67 g (dont 37,5 g or pur)";
  if (n.includes("20 dollars")) return "33,43 g (dont 30,09 g or pur)";
  if (n.includes("souverain")) return "7,98 g (dont 7,32 g or pur)";
  if (n.includes("20 marks")) return "7,96 g (dont 7,16 g or pur)";
  if (n.includes("20 lires")) return "6,45 g (dont 5,81 g or pur)";
  if (n.includes("1 ducat")) return "3,49 g (dont 3,44 g or pur)";
  if (n.includes("5 francs")) return "25 g (argent 900‰)";
  if (n.includes("2 francs")) return "10 g (argent 835‰)";

  // Match in name: "xx g" or "xx grammes"
  const mName = n.match(/(\d+(?:[.,]\d+)?)\s*(?:grammes?|gr|g)\b/);
  if (mName) return mName[1].replace(".", ",") + " g";

  // Match in description: "pèse xx g" or "pesant xx g" or "contient xx g"
  const mDesc = d.match(/(?:pèse|pesant|contient|poids de)\s+(\d+(?:[.,]\d+)?\s*(?:g|grammes?|kg|onces?|oz)\b)/i);
  if (mDesc) return mDesc[1];

  return null;
}

// ------------------------------------------------------------------ Manufacturers
function extractManufacturer(item) {
  if (item.brand) {
    if (item.brand === "Verschiedene Marken") return "Divers producteurs";
    if (item.brand === "Munze Osterreich") return "Münze Österreich";
    if (item.brand === "Koninklijke Munt België") return "Monnaie Royale de Belgique";
    if (item.brand === "Heimerle Meule") return "Heimerle + Meule";
    if (item.brand === "China Gold Coin Corp") return "China Gold Coin Corp";
    return item.brand;
  }
  const n = (item.name || "").toLowerCase();
  if (n.includes("umicore")) return "Umicore";
  if (n.includes("valcambi")) return "Valcambi";
  if (n.includes("c.hafner") || n.includes("c. hafner")) return "C. Hafner";
  if (n.includes("heraeus")) return "Heraeus";
  if (n.includes("perth mint")) return "Perth Mint";
  if (n.includes("royal canadian mint") || n.includes("feuille d'érable") || n.includes("maple leaf")) return "Royal Canadian Mint";
  if (n.includes("united states mint") || n.includes("us mint") || n.includes("aigle américain") || n.includes("american eagle")) return "United States Mint";
  if (n.includes("royal mint") || n.includes("britannia") || n.includes("souverain")) return "The Royal Mint";
  if (n.includes("rand refinery") || n.includes("krugerrand")) return "Rand Refinery";
  if (n.includes("philharmonique") || n.includes("autrichien")) return "Münze Österreich";
  if (n.includes("leopold") || n.includes("albert") || n.includes("belgique") || n.includes("belges")) return "Monnaie Royale de Belgique";
  if (n.includes("mexicains") || n.includes("libertad")) return "Banco de México";
  if (n.includes("stonex")) return "StoneX";
  if (n.includes("vreneli") || n.includes("suisses")) return "Swissmint";
  if (n.includes("napoléon") || n.includes("français")) return "Monnaie de Paris";
  if (n.includes("panda")) return "China Gold Coin Corp";
  return "Divers producteurs";
}

// ------------------------------------------------------------------ Purity
function extractPurity(metal, name, description = "") {
  const text = (name + " " + description).toLowerCase();
  if (text.includes("999,9") || text.includes("999.9") || text.includes("99,99 %") || text.includes("99.99 %") || text.includes("24 carats")) {
    return "999,9 ‰ (24 carats)";
  }
  if (text.includes("999,5") || text.includes("999.5") || text.includes("99,95 %")) {
    return "999,5 ‰";
  }
  if (text.includes("999") || text.includes("99,9 %") || text.includes("argent pur")) {
    return "999 ‰";
  }
  if (text.includes("900/1000") || text.includes("900‰") || text.includes("900 ‰") || text.includes("90%")) {
    return "900 ‰";
  }
  if (text.includes("916,7") || text.includes("916/1000") || text.includes("22 carats")) {
    return "916,7 ‰ (22 carats)";
  }
  if (text.includes("835/1000") || text.includes("835‰")) {
    return "835 ‰";
  }
  if (metal === "Or") return "999,9 ‰ (24 carats)";
  if (metal === "Argent") return "999 ‰";
  if (metal === "Platine" || metal === "Palladium") return "999,5 ‰";
  return "999 ‰";
}

// ------------------------------------------------------------------ Descriptions HTML Formatter
function formatDescription(desc) {
  if (!desc) return "";
  let text = desc
    .replace(/Le Comptoir de l['’]Or/gi, BRAND_NAME)
    .replace(/au Comptoir de l['’]Or/gi, `chez ${BRAND_NAME}`)
    .replace(/du Comptoir de l['’]Or/gi, `de ${BRAND_NAME}`)
    .replace(/Comptoir de l['’]Or/gi, BRAND_NAME)
    .trim();

  // Inject paragraph breaks at clear thematic headings
  const splitKeywords = [
    "Pourquoi acheter",
    "Pourquoi acquérir",
    "Pourquoi investir",
    "Pourquoi choisir",
    "Reconnu dans le monde entier",
    "Histoire",
    "Le design",
    "Les caractéristiques",
    "Spécifications",
    "Finition",
    "Emballage",
    "Certification",
    "Garantie et authenticité"
  ];

  for (const kw of splitKeywords) {
    const re = new RegExp(`\\s+(${kw}\\b[^.?!\\n]*[?:]?)`, "g");
    text = text.replace(re, "\n\n$1\n\n");
  }

  const chunks = text.split(/\n\n+/).map((c) => c.trim()).filter(Boolean);
  const htmlParts = [];

  const headerPatterns = [
    /^(Acheter [^.\n?]+(?:\?|:)?)/i,
    /^(Pourquoi (?:acheter|acquérir|investir|choisir) [^.\n?]+(?:\?|:)?)/i,
    /^(Reconnu dans le monde entier)/i,
    /^(Histoire\b)/i,
    /^(Le design\b)/i,
    /^(Les caractéristiques\b)/i,
    /^(Spécifications\b)/i,
    /^(Finition\b)/i,
    /^(Emballage\b)/i,
    /^(Certification\b)/i,
    /^(Garantie et authenticité\b)/i
  ];

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    const isHeader =
      headerPatterns.some((p) => p.test(chunk)) ||
      (chunk.length < 80 && (chunk.endsWith("?") || chunk.endsWith(":") || (!chunk.includes(".") && i > 0)));

    if (isHeader && chunk.length < 120) {
      const cleanH = chunk.replace(/[:]$/, "");
      htmlParts.push(`<h2>${cleanH}</h2>`);
    } else {
      htmlParts.push(`<p>${chunk}</p>`);
    }
  }

  return htmlParts.join("\n");
}

// ------------------------------------------------------------------ Categorization
function classifyProduct(p) {
  let cat = p.category;
  let sub = p.subcategory;
  const name = (p.name || "").toLowerCase();
  const url = (p.url || "").toLowerCase();

  // Root category determination
  if (!cat) {
    if (url.includes("achat-or") || name.includes(" or") || name.includes("l'or") || name.includes("d'or")) {
      cat = "Or";
    } else if (url.includes("achat-argent") || name.includes("argent")) {
      cat = "Argent";
    } else if (url.includes("achat-platine") || name.includes("platine")) {
      cat = "Platine";
    } else if (url.includes("achat-palladium") || name.includes("palladium")) {
      cat = "Palladium";
    } else if (url.includes("monnaie-historique") || name.includes("franc") || name.includes("billet") || name.includes("gulden")) {
      cat = "Monnaie historique";
    } else if (name.includes("pack") || name.includes("paquet")) {
      cat = "Packs d'investissement";
    } else {
      cat = "Or";
    }
  }

  // Subcategory determination
  if (cat === "Or") {
    if (!sub || sub === "none") {
      sub = (name.includes("lingot") || name.includes("combibar") || url.includes("lingot")) ? "Lingots" : "Pièces";
    }
  } else if (cat === "Argent") {
    if (!sub || sub === "none") {
      if (name.includes("bijoux")) sub = "Bijoux en argent";
      else if (name.includes("lingot") || url.includes("lingot")) sub = "Lingots";
      else sub = "Pièces";
    }
  } else if (cat === "Platine") {
    if (!sub || sub === "none") {
      sub = (name.includes("lingot") || name.includes("baar") || url.includes("lingot")) ? "Lingots" : "Pièces";
    }
  } else if (cat === "Palladium") {
    sub = "Pièces";
  } else if (cat === "Monnaie historique") {
    if (!sub || sub === "none") {
      if (name.includes("billet") || name.includes("gulden") || url.includes("bankbiljetten")) sub = "Historische bankbiljetten";
      else if (name.includes("or") || url.includes("or")) sub = "Pièces historiques en or";
      else sub = "Pièces historiques en argent";
    }
  } else if (cat === "Packs d'investissement") {
    sub = "Packs";
  }

  // Determine standard route paths & titles
  let metalPrecieux = "Or";
  let categoryPath = "/boutique/achat-or/lingots/";
  let categorySlug = "lingots";
  let categoryName = "Lingots d'or";
  let breadcrumbs = [{ label: "Boutique", href: "/boutique/" }];

  if (cat === "Or") {
    metalPrecieux = "Or";
    breadcrumbs.push({ label: "Or", href: "/boutique/achat-or/" });
    if (sub === "Lingots") {
      categoryPath = "/boutique/achat-or/lingots/";
      categorySlug = "lingots";
      categoryName = "Lingots d'or";
      breadcrumbs.push({ label: "Lingots d'or", href: "/boutique/achat-or/lingots/" });
    } else {
      categoryPath = "/boutique/achat-or/pieces/";
      categorySlug = "pieces";
      categoryName = "Pièces d'or";
      breadcrumbs.push({ label: "Pièces d'or", href: "/boutique/achat-or/pieces/" });
    }
  } else if (cat === "Argent") {
    metalPrecieux = "Argent";
    breadcrumbs.push({ label: "Argent", href: "/boutique/achat-argent/" });
    if (sub === "Lingots") {
      categoryPath = "/boutique/achat-argent/lingots/";
      categorySlug = "lingots";
      categoryName = "Lingots d'argent";
      breadcrumbs.push({ label: "Lingots d'argent", href: "/boutique/achat-argent/lingots/" });
    } else if (sub === "Bijoux en argent") {
      categoryPath = "/boutique/achat-argent/bijoux/";
      categorySlug = "bijoux";
      categoryName = "Bijoux en argent";
      breadcrumbs.push({ label: "Bijoux en argent", href: "/boutique/achat-argent/bijoux/" });
    } else {
      categoryPath = "/boutique/achat-argent/pieces/";
      categorySlug = "pieces";
      categoryName = "Pièces d'argent";
      breadcrumbs.push({ label: "Pièces d'argent", href: "/boutique/achat-argent/pieces/" });
    }
  } else if (cat === "Platine") {
    metalPrecieux = "Platine";
    breadcrumbs.push({ label: "Platine", href: "/boutique/achat-platine/" });
    if (sub === "Lingots") {
      categoryPath = "/boutique/achat-platine/lingots/";
      categorySlug = "lingots";
      categoryName = "Lingots de platine";
      breadcrumbs.push({ label: "Lingots de platine", href: "/boutique/achat-platine/lingots/" });
    } else {
      categoryPath = "/boutique/achat-platine/pieces/";
      categorySlug = "pieces";
      categoryName = "Pièces de platine";
      breadcrumbs.push({ label: "Pièces de platine", href: "/boutique/achat-platine/pieces/" });
    }
  } else if (cat === "Palladium") {
    metalPrecieux = "Palladium";
    breadcrumbs.push({ label: "Palladium", href: "/boutique/achat-palladium/" });
    categoryPath = "/boutique/achat-palladium/pieces/";
    categorySlug = "pieces";
    categoryName = "Pièces de palladium";
    breadcrumbs.push({ label: "Pièces de palladium", href: "/boutique/achat-palladium/pieces/" });
  } else if (cat === "Monnaie historique") {
    breadcrumbs.push({ label: "Monnaie historique", href: "/boutique/monnaie-historique/" });
    if (sub === "Pièces historiques en or") {
      metalPrecieux = "Or";
      categoryPath = "/boutique/monnaie-historique/pieces-or/";
      categorySlug = "pieces-or";
      categoryName = "Pièces historiques en or";
      breadcrumbs.push({ label: "Pièces historiques en or", href: "/boutique/monnaie-historique/pieces-or/" });
    } else if (sub === "Historische bankbiljetten" || sub === "Billets") {
      metalPrecieux = "Papier-monnaie";
      categoryPath = "/boutique/monnaie-historique/billets/";
      categorySlug = "billets";
      categoryName = "Billets historiques";
      breadcrumbs.push({ label: "Billets historiques", href: "/boutique/monnaie-historique/billets/" });
    } else {
      metalPrecieux = "Argent";
      categoryPath = "/boutique/monnaie-historique/pieces-argent/";
      categorySlug = "pieces-argent";
      categoryName = "Pièces historiques en argent";
      breadcrumbs.push({ label: "Pièces historiques en argent", href: "/boutique/monnaie-historique/pieces-argent/" });
    }
  } else if (cat === "Packs d'investissement") {
    metalPrecieux = "Or & Argent";
    breadcrumbs.push({ label: "Packs d'investissement", href: "/boutique/packs-investissement/" });
    categoryPath = "/boutique/packs-investissement/";
    categorySlug = "packs-investissement";
    categoryName = "Packs d'investissement";
  }

  return {
    cat,
    sub,
    metalPrecieux,
    categoryPath,
    categorySlug,
    categoryName,
    breadcrumbs,
  };
}

// ------------------------------------------------------------------ Process Products
const usedSlugs = new Set();
const processedProducts = [];
let imagesCopied = 0;
let imagesReused = 0;

mkdirSync(DEST_IMG_BASE, { recursive: true });

for (const raw of rawProducts) {
  const id = Number(raw.id);
  let slug = (raw.folder || "").replace(/^\d+_/, "");
  if (!slug) {
    slug = raw.name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  // Ensure unique slug
  if (usedSlugs.has(slug)) {
    slug = `${slug}-${id}`;
  }
  usedSlugs.add(slug);

  const classification = classifyProduct(raw);
  const pathRoute = `${classification.categoryPath}${slug}/`;

  // Images copy & mapping
  const productImgDir = path.join(DEST_IMG_BASE, slug);
  let dirCreated = false;
  const productImages = [];

  const rawImages = raw.images || [];
  for (let i = 0; i < rawImages.length; i++) {
    const img = rawImages[i];
    const srcPath = path.join(SCRAPED_DIR, raw.folder, "images", img.filename);
    const destPath = path.join(productImgDir, img.filename);

    if (existsSync(srcPath)) {
      if (!dirCreated) {
        mkdirSync(productImgDir, { recursive: true });
        dirCreated = true;
      }

      if (existsSync(destPath) && statSync(destPath).size === statSync(srcPath).size) {
        imagesReused++;
      } else {
        copyFileSync(srcPath, destPath);
        imagesCopied++;
      }

      const webPath = `/images/products/${slug}/${img.filename}`;
      productImages.push({
        id: `img-${id}-${i + 1}`,
        src: webPath,
        webp: null,
        thumb: webPath,
        thumbWebp: null,
        hasMaster: true,
        remoteMaster: img.url || null,
        alt: img.alt || raw.name,
      });
    }
  }

  const coverImage = productImages[0]?.src || null;

  // Quantity parsing
  let quantity = 15;
  if (raw.availability_text) {
    const qm = raw.availability_text.match(/(\d+)/);
    if (qm) quantity = parseInt(qm[1], 10);
  } else if (raw.availability === "out_of_stock") {
    quantity = 0;
  }

  // Features
  const weight = extractWeight(raw.name, raw.description);
  const manufacturer = extractManufacturer(raw);
  const purity = extractPurity(classification.metalPrecieux, raw.name, raw.description);

  const features = {
    "Métal précieux": classification.metalPrecieux,
    Poids: weight,
    Pureté: purity,
    Producteur: manufacturer,
    État: raw.category === "Monnaie historique" ? "Très bon état (collection)" : "Neuf scellé",
  };

  const productBreadcrumbs = [
    ...classification.breadcrumbs,
    { label: raw.name, href: null },
  ];

  const htmlDescription = formatDescription(raw.description);
  const shortDesc = raw.description
    ? raw.description.slice(0, 190).replace(/\s+[^\s]*$/, "") + "..."
    : null;

  processedProducts.push({
    id,
    slug,
    path: pathRoute,
    name: raw.name,
    reference: raw.sku || `MJ-${id}`,
    manufacturer,
    categorySlug: classification.categorySlug,
    categoryName: classification.categoryName,
    categoryPath: classification.categoryPath,
    price: Number(raw.price),
    priceTaxExcluded: Number(raw.price),
    priceWithoutReduction: raw.old_price ? Number(raw.old_price) : Number(raw.price),
    reduction: raw.old_price && raw.old_price > raw.price ? Number(raw.old_price) - Number(raw.price) : 0,
    currency: "EUR",
    taxRate: 0,
    quantity,
    minimalQuantity: 1,
    availableForOrder: raw.availability === "in_stock" || quantity > 0,
    active: true,
    condition: raw.category === "Monnaie historique" ? "Collection" : "Neuf",
    deliveryInStock: "En stock - Expédié sous 24 à 48h ou retrait sécurisé en bureau",
    deliveryOutStock: "Sur commande - Expédié sous 5 à 10 jours ouvrés",
    weightUnit: "g",
    description: htmlDescription,
    descriptionShort: shortDesc,
    metaTitle: `${raw.name} | ${BRAND_NAME}`,
    metaDescription: shortDesc,
    features,
    reviews: {
      rating: 5,
      count: ((id * 7) % 15) + 3,
    },
    breadcrumbs: productBreadcrumbs,
    images: productImages,
    coverImage,
    sourceUrl: raw.url || null,
  });
}

console.log(`Images copiées: ${imagesCopied}, réutilisées: ${imagesReused}`);

// ------------------------------------------------------------------ Categories Tree
// Calculate exact count for each category
function countForPath(catPath) {
  const norm = catPath.endsWith("/") ? catPath : `${catPath}/`;
  return processedProducts.filter((p) => p.categoryPath === norm || p.categoryPath.startsWith(norm)).length;
}

const categories = [
  {
    path: "/boutique/",
    slug: "boutique",
    title: "Boutique",
    description: "Retrouvez l'ensemble de nos métaux précieux d'investissement : or, argent, platine, palladium et pièces historiques de collection certifiées.",
    breadcrumbs: [{ label: "Boutique", href: "/boutique/" }],
    productCount: processedProducts.length,
    childPaths: [
      "/boutique/achat-or/",
      "/boutique/achat-argent/",
      "/boutique/achat-platine/",
      "/boutique/achat-palladium/",
      "/boutique/monnaie-historique/",
      "/boutique/packs-investissement/",
    ],
  },
  // Or
  {
    path: "/boutique/achat-or/",
    slug: "achat-or",
    title: "Or",
    description: "Achetez de l'or d'investissement certifié LBMA : lingots d'or et pièces d'or d'investissement fiscalement avantageuses.",
    breadcrumbs: [
      { label: "Boutique", href: "/boutique/" },
      { label: "Or", href: "/boutique/achat-or/" },
    ],
    productCount: countForPath("/boutique/achat-or/"),
    childPaths: [
      "/boutique/achat-or/lingots/",
      "/boutique/achat-or/pieces/",
    ],
  },
  {
    path: "/boutique/achat-or/lingots/",
    slug: "lingots",
    title: "Lingots d'or",
    description: "Lingots d'or pur 999,9‰ certifiés LBMA de 1 g à 1 kg, produits par les plus grands affineurs mondiaux (Umicore, Valcambi, Heraeus, C. Hafner).",
    breadcrumbs: [
      { label: "Boutique", href: "/boutique/" },
      { label: "Or", href: "/boutique/achat-or/" },
      { label: "Lingots d'or", href: "/boutique/achat-or/lingots/" },
    ],
    productCount: countForPath("/boutique/achat-or/lingots/"),
    childPaths: [],
  },
  {
    path: "/boutique/achat-or/pieces/",
    slug: "pieces",
    title: "Pièces d'or",
    description: "Pièces d'or d'investissement : Napoléon 20 Francs, Krugerrand, Maple Leaf, Philharmonique, Souverain, Eagle américain.",
    breadcrumbs: [
      { label: "Boutique", href: "/boutique/" },
      { label: "Or", href: "/boutique/achat-or/" },
      { label: "Pièces d'or", href: "/boutique/achat-or/pieces/" },
    ],
    productCount: countForPath("/boutique/achat-or/pieces/"),
    childPaths: [],
  },
  // Argent
  {
    path: "/boutique/achat-argent/",
    slug: "achat-argent",
    title: "Argent",
    description: "Achetez de l'argent d'investissement : lingots d'argent pur 999‰, pièces d'argent d'une once et monnaie d'argent.",
    breadcrumbs: [
      { label: "Boutique", href: "/boutique/" },
      { label: "Argent", href: "/boutique/achat-argent/" },
    ],
    productCount: countForPath("/boutique/achat-argent/"),
    childPaths: [
      "/boutique/achat-argent/lingots/",
      "/boutique/achat-argent/pieces/",
      "/boutique/achat-argent/bijoux/",
    ],
  },
  {
    path: "/boutique/achat-argent/lingots/",
    slug: "lingots",
    title: "Lingots d'argent",
    description: "Lingots et barres d'argent pur 999‰ certifiés, disponibles de 50 g à 5 kg pour sécuriser votre patrimoine.",
    breadcrumbs: [
      { label: "Boutique", href: "/boutique/" },
      { label: "Argent", href: "/boutique/achat-argent/" },
      { label: "Lingots d'argent", href: "/boutique/achat-argent/lingots/" },
    ],
    productCount: countForPath("/boutique/achat-argent/lingots/"),
    childPaths: [],
  },
  {
    path: "/boutique/achat-argent/pieces/",
    slug: "pieces",
    title: "Pièces d'argent",
    description: "Pièces d'argent d'investissement 1 oz (Philharmonique, Maple Leaf, Britannia, Eagle) et pièces en vrac.",
    breadcrumbs: [
      { label: "Boutique", href: "/boutique/" },
      { label: "Argent", href: "/boutique/achat-argent/" },
      { label: "Pièces d'argent", href: "/boutique/achat-argent/pieces/" },
    ],
    productCount: countForPath("/boutique/achat-argent/pieces/"),
    childPaths: [],
  },
  {
    path: "/boutique/achat-argent/bijoux/",
    slug: "bijoux",
    title: "Bijoux en argent",
    description: "Lots au poids de bijoux en argent massif 925‰ pour investissement matière première.",
    breadcrumbs: [
      { label: "Boutique", href: "/boutique/" },
      { label: "Argent", href: "/boutique/achat-argent/" },
      { label: "Bijoux en argent", href: "/boutique/achat-argent/bijoux/" },
    ],
    productCount: countForPath("/boutique/achat-argent/bijoux/"),
    childPaths: [],
  },
  // Platine
  {
    path: "/boutique/achat-platine/",
    slug: "achat-platine",
    title: "Platine",
    description: "Investissez dans le platine physique pur 999,5‰ en lingots et en pièces d'investissement.",
    breadcrumbs: [
      { label: "Boutique", href: "/boutique/" },
      { label: "Platine", href: "/boutique/achat-platine/" },
    ],
    productCount: countForPath("/boutique/achat-platine/"),
    childPaths: [
      "/boutique/achat-platine/lingots/",
      "/boutique/achat-platine/pieces/",
    ],
  },
  {
    path: "/boutique/achat-platine/lingots/",
    slug: "lingots",
    title: "Lingots de platine",
    description: "Lingots de platine pur 999,5‰ certifiés pour la diversification stratégique de votre portefeuille.",
    breadcrumbs: [
      { label: "Boutique", href: "/boutique/" },
      { label: "Platine", href: "/boutique/achat-platine/" },
      { label: "Lingots de platine", href: "/boutique/achat-platine/lingots/" },
    ],
    productCount: countForPath("/boutique/achat-platine/lingots/"),
    childPaths: [],
  },
  {
    path: "/boutique/achat-platine/pieces/",
    slug: "pieces",
    title: "Pièces de platine",
    description: "Pièces en platine pur 1 oz (Philharmonique, Britannia, Maple Leaf).",
    breadcrumbs: [
      { label: "Boutique", href: "/boutique/" },
      { label: "Platine", href: "/boutique/achat-platine/" },
      { label: "Pièces de platine", href: "/boutique/achat-platine/pieces/" },
    ],
    productCount: countForPath("/boutique/achat-platine/pieces/"),
    childPaths: [],
  },
  // Palladium
  {
    path: "/boutique/achat-palladium/",
    slug: "achat-palladium",
    title: "Palladium",
    description: "Achat de métaux rares : pièces d'investissement en palladium pur 999,5‰.",
    breadcrumbs: [
      { label: "Boutique", href: "/boutique/" },
      { label: "Palladium", href: "/boutique/achat-palladium/" },
    ],
    productCount: countForPath("/boutique/achat-palladium/"),
    childPaths: [
      "/boutique/achat-palladium/pieces/",
    ],
  },
  {
    path: "/boutique/achat-palladium/pieces/",
    slug: "pieces",
    title: "Pièces de palladium",
    description: "Pièces d'investissement en palladium pur (Feuille d'Érable 1 oz).",
    breadcrumbs: [
      { label: "Boutique", href: "/boutique/" },
      { label: "Palladium", href: "/boutique/achat-palladium/" },
      { label: "Pièces de palladium", href: "/boutique/achat-palladium/pieces/" },
    ],
    productCount: countForPath("/boutique/achat-palladium/pieces/"),
    childPaths: [],
  },
  // Monnaie historique
  {
    path: "/boutique/monnaie-historique/",
    slug: "monnaie-historique",
    title: "Monnaie historique",
    description: "Monnaies anciennes et historiques de collection : pièces en or, en argent et billets rares.",
    breadcrumbs: [
      { label: "Boutique", href: "/boutique/" },
      { label: "Monnaie historique", href: "/boutique/monnaie-historique/" },
    ],
    productCount: countForPath("/boutique/monnaie-historique/"),
    childPaths: [
      "/boutique/monnaie-historique/pieces-or/",
      "/boutique/monnaie-historique/pieces-argent/",
      "/boutique/monnaie-historique/billets/",
    ],
  },
  {
    path: "/boutique/monnaie-historique/pieces-or/",
    slug: "pieces-or",
    title: "Pièces historiques en or",
    description: "Monnaies royales et commémoratives en or (Léopold I, Léopold II, Albert I, etc.).",
    breadcrumbs: [
      { label: "Boutique", href: "/boutique/" },
      { label: "Monnaie historique", href: "/boutique/monnaie-historique/" },
      { label: "Pièces historiques en or", href: "/boutique/monnaie-historique/pieces-or/" },
    ],
    productCount: countForPath("/boutique/monnaie-historique/pieces-or/"),
    childPaths: [],
  },
  {
    path: "/boutique/monnaie-historique/pieces-argent/",
    slug: "pieces-argent",
    title: "Pièces historiques en argent",
    description: "Monnaies historiques en argent de collection (Francs Léopold, Albert, et émissions royales).",
    breadcrumbs: [
      { label: "Boutique", href: "/boutique/" },
      { label: "Monnaie historique", href: "/boutique/monnaie-historique/" },
      { label: "Pièces historiques en argent", href: "/boutique/monnaie-historique/pieces-argent/" },
    ],
    productCount: countForPath("/boutique/monnaie-historique/pieces-argent/"),
    childPaths: [],
  },
  {
    path: "/boutique/monnaie-historique/billets/",
    slug: "billets",
    title: "Billets historiques",
    description: "Billets de banque historiques de collection rares et recherchés.",
    breadcrumbs: [
      { label: "Boutique", href: "/boutique/" },
      { label: "Monnaie historique", href: "/boutique/monnaie-historique/" },
      { label: "Billets historiques", href: "/boutique/monnaie-historique/billets/" },
    ],
    productCount: countForPath("/boutique/monnaie-historique/billets/"),
    childPaths: [],
  },
  // Packs d'investissement
  {
    path: "/boutique/packs-investissement/",
    slug: "packs-investissement",
    title: "Packs d'investissement",
    description: "Packs et assortiments d'investissement clés en main combinant or et argent physique.",
    breadcrumbs: [
      { label: "Boutique", href: "/boutique/" },
      { label: "Packs d'investissement", href: "/boutique/packs-investissement/" },
    ],
    productCount: countForPath("/boutique/packs-investissement/"),
    childPaths: [],
  },
];

// Write products.json
writeFileSync(
  DATA_PRODUCTS,
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      count: processedProducts.length,
      items: processedProducts,
    },
    null,
    2
  ) + "\n"
);
console.log(`Ecriture de ${processedProducts.length} produits dans ${DATA_PRODUCTS}`);

// Write categories.json
writeFileSync(
  DATA_CATEGORIES,
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      count: categories.length,
      items: categories,
      pages: [],
    },
    null,
    2
  ) + "\n"
);
console.log(`Ecriture de ${categories.length} catégories dans ${DATA_CATEGORIES}`);

// Clean up runtime carts containing fake products (id >= 900000)
if (existsSync(CARTS_JSON)) {
  try {
    const carts = JSON.parse(readFileSync(CARTS_JSON, "utf-8"));
    let modified = false;
    for (const key of Object.keys(carts)) {
      const cart = carts[key];
      if (cart && Array.isArray(cart.items)) {
        const filtered = cart.items.filter((item) => item.productId < 900000);
        if (filtered.length !== cart.items.length) {
          cart.items = filtered;
          modified = true;
        }
      }
    }
    if (modified) {
      writeFileSync(CARTS_JSON, JSON.stringify(carts, null, 2) + "\n");
      console.log("Paniers temporaires nettoyés des anciens produits factices.");
    }
  } catch (err) {
    console.warn("Nettoyage paniers ignoré:", err.message);
  }
}

console.log("Importation terminée avec succès !");
