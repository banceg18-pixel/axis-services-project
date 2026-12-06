import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { getPage, manifest } from "@/lib/pages";
import { removeLegacyClaims } from "@/server/legacy-claims";
import { parseVendreDetail } from "@/server/vendre-template";
import VendreDetail from "@/components/vendre/VendreDetail";

export const dynamicParams = true;

export function generateStaticParams() {
  return manifest.pages.map((p) => ({ slug: p.key.split("__").slice(1) }));
}

const VOID_TAGS = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr",
]);
const TAG_RE = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9-]*)\b(?:[^>"']|"[^"]*"|'[^']*')*?(\/?)>/g;

/**
 * Removes every <tag> whose class matches `classPattern`, with all its
 * content: the matching closing tag is found by counting nested <tag>s (a
 * lazy regex would stop at the first inner closing tag and leave the rest).
 */
function removeElements(html: string, tag: string, classPattern: RegExp): string {
  const open = new RegExp(`<${tag}\\b[^>]*class=["']([^"']*)["'][^>]*>`, "gi");
  let out = html;
  let from = 0;
  for (;;) {
    open.lastIndex = from;
    const start = open.exec(out);
    if (!start) return out;
    if (!classPattern.test(start[1])) {
      from = start.index + start[0].length;
      continue;
    }
    const tokens = new RegExp(`<(/?)${tag}\\b[^>]*>`, "gi");
    tokens.lastIndex = start.index + start[0].length;
    let depth = 1;
    let end = out.length;
    for (let t = tokens.exec(out); t; t = tokens.exec(out)) {
      depth += t[1] ? -1 : 1;
      if (depth === 0) {
        end = t.index + t[0].length;
        break;
      }
    }
    out = out.slice(0, start.index) + out.slice(end);
    from = start.index;
  }
}

/**
 * The crawled markup is injected as-is; a stray closing tag in it would make
 * the browser close the page wrapper early and break hydration. Drops closing
 * tags that close nothing and closes what was left open.
 */
function balanceHtml(html: string): string {
  const stack: string[] = [];
  const out = html.replace(TAG_RE, (token, closing: string, rawName: string, selfClosing: string) => {
    if (!rawName) return token; // comment
    const name = rawName.toLowerCase();
    if (VOID_TAGS.has(name) || selfClosing) return token;
    if (!closing) {
      stack.push(name);
      return token;
    }
    const at = stack.lastIndexOf(name);
    if (at === -1) return "";
    const implicit = stack.splice(at).slice(1).reverse();
    return implicit.map((n) => `</${n}>`).join("") + token;
  });
  return out + stack.reverse().map((n) => `</${n}>`).join("");
}

// Source-site links to pages that live elsewhere here (content/manifest.json).
const MOVED = new Map<string, string>();
for (const r of manifest.redirects) {
  const withSlash = r.source.endsWith("/") ? r.source : r.source + "/";
  const withoutSlash = r.source.replace(/\/+$/, "");
  MOVED.set(withSlash, r.destination);
  MOVED.set(withoutSlash, r.destination);
}
MOVED.set("/vendre/bijoux-en-or", "/vendre/or/bijoux/");
MOVED.set("/vendre/bijoux-en-or/", "/vendre/or/bijoux/");
MOVED.set("/vendre/pieces-d-or", "/vendre/or/pieces/");
MOVED.set("/vendre/pieces-d-or/", "/vendre/or/pieces/");
MOVED.set("/vendre/lingots-d-or", "/vendre/or/lingots/");
MOVED.set("/vendre/lingots-d-or/", "/vendre/or/lingots/");
MOVED.set("/vendre/or-dentaire", "/vendre/or/or-dentaire/");
MOVED.set("/vendre/or-dentaire/", "/vendre/or/or-dentaire/");

/** The "how does it work" steps of /vendre/: come to the shop. */
const VENDRE_STEPS =
  "<p><strong>Étape 1</strong> : Passez à notre boutique, avec ou sans rendez-vous. Vous préférez " +
  "être reçu à une heure précise ? Prenez rendez-vous en ligne en quelques secondes, ou " +
  "appelez-nous pour convenir d’un créneau.<br>" +
  "<strong>Étape 2</strong> : L’un de nos experts évalue la valeur de votre or, argent, platine " +
  "ou palladium et vous fait une offre. Vous souhaitez en savoir plus sur nos estimations " +
  "gratuites ? Consultez nos informations détaillées.<br>" +
  "<strong>Étape 3</strong> : Donnez votre accord et recevez votre paiement par virement " +
  "bancaire.<br>" +
  "<strong>Étape 4</strong> : Repartez avec le sourire et l’assurance de revenir une prochaine " +
  "fois.</p>";

/** Step 1 of the other sell pages sent visitors to "one of our sites": our shop. */
const SHOP_WORDING: [RegExp, string][] = [
  [/Étape 1\s*:\s*(?:Visitez|Visiter) l[’']une? de nos (?:sites|établissements)/g, "Étape 1 : Passez à notre boutique"],
  [/Étape 1\s*:\s*Rendez-vous dans l[’']un de nos bureaux Maison Joubert/g, "Étape 1 : Passez à notre boutique Maison Joubert"],
  [/Visitez l[’']une de nos succursales sans rendez-vous/g, "Passez à notre boutique sans rendez-vous"],
  [/Passez sans rendez-vous dans l[’']un de nos établissements/g, "Passez sans rendez-vous à notre boutique"],
  [/Passez sans rendez-vous dans l[’']un de nos bureaux Maison Joubert/g, "Passez sans rendez-vous à notre boutique Maison Joubert"],
  [/Nos emplacements sont discrets et sécurisés/g, "Notre boutique est discrète et sécurisée"],
  [/Nos lieux sont discrets et sécurisés/g, "Notre boutique est discrète et sécurisée"],
  [/Nos locaux sont discrets et bien sécurisés/g, "Notre boutique est discrète et bien sécurisée"],
  [/Nos (?:sites|emplacements) offrent un environnement/g, "Notre boutique offre un environnement"],
  [
    /Trouvez facilement l[’']agence la plus proche de chez vous en utilisant le localisateur ci-dessous\./g,
    "Passez à notre boutique sans rendez-vous ou prenez rendez-vous en ligne à l’heure qui vous convient.",
  ],
  // The same "one of our (175) offices near you" in the body text.
  [/\s*Maison Joubert possède assurément un bureau près de chez vous\./g, ""],
  [/l[’']un de nos (?:175 )?bureaux près de chez vous/g, "notre boutique"],
  [/l[’']un de nos (?:175 )?bureaux/g, "notre boutique"],
  [/l[’']un de nos sites/g, "notre boutique"],
  [/l[’']une de nos succursales/g, "notre boutique"],
];

/** Paragraphs the crawl left in Dutch, in French (whitespace-tolerant match). */
const DUTCH_COPY: [string, string][] = [
  [
    "Wil je een zilveren munt verkopen? Bij ons krijg je een mooie prijs op basis van de huidige zilverprijs. We zorgen voor een snelle en duidelijke afhandeling. Of je nu een kleine munt van 1 troy ounce hebt of een grotere, wij taxeren je munt professioneel en betalen je meteen uit.",
    "Vous souhaitez vendre une pièce en argent ? Nous vous proposons un prix juste, fondé sur le cours actuel de l’argent, et une transaction simple et claire. Qu’il s’agisse d’une petite pièce d’une once troy ou d’une pièce plus grande, nous l’estimons avec soin.",
  ],
  [
    "Wanneer je besluit je goudbaren te verkopen, is het belangrijk dat het proces helder, transparant en snel verloopt.",
    "Lorsque vous décidez de vendre vos lingots d’or, il est important que la démarche soit claire, transparente et rapide.",
  ],
  [
    "Bij ons zorgen we ervoor dat je met vertrouwen je goudbaar kunt verkopen, ongeacht het formaat of merk. Hieronder leggen we stap voor stap uit hoe het werkt.",
    "Chez nous, vous vendez votre lingot d’or en toute confiance, quels que soient son format ou sa marque. Voici, étape par étape, comment cela se passe.",
  ],
];

function translateDutch(html: string): string {
  let out = html;
  for (const [dutch, french] of DUTCH_COPY) {
    const pattern = new RegExp(dutch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+"), "g");
    out = out.replace(pattern, french);
  }
  return out;
}

function extractVendreContent(rawHtml: string): string {
  let html = rawHtml
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, "")
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, "");

  html = removeElements(html, "section", /maps?|location/i);
  html = removeElements(html, "div", /maps?|location/i);
  // The source site's branch finder ("Plus de 175 emplacements", "Dans plus de
  // 175 lieux", "Trouvez un bureau près de chez vous"…) and the buttons that
  // led to it: this shop has no branch network to list.
  html = removeElements(html, "section", /glb-locaties/i);
  // The source page's own copy of the payment logos: the layout already shows
  // them (PaymentLogos) under every page, and this copy rendered broken.
  html = removeElements(html, "section", /payment-logobalk/i);
  html = html
    .replace(
      /<a\b[^>]*>\s*(?:Trouvez votre|Trouvez un bureau|Trouver un (?:bureau|emplacement)|Voir nos emplacements)[^<]*<\/a>/gi,
      ""
    )
    .replace(/<li\b[^>]*>(?:(?!<\/li>)[\s\S])*?175 bureaux[\s\S]*?<\/li>/gi, "");
  html = html
    .replace(/<p>\s*<strong>Étape 1<\/strong>\s*:\s*Trouvez un point de vente[\s\S]*?<\/p>/i, VENDRE_STEPS)
    // An average rating the source business was given: not this shop's.
    .replace(/(?:<br>\s*)*Saviez-vous que nous sommes notés[\s\S]*?(?=<\/p>)/gi, "");
  for (const [pattern, replacement] of SHOP_WORDING) html = html.replace(pattern, replacement);
  // The source business's years, network, reviews, hours and name (server/legacy-claims.ts).
  html = translateDutch(html)
    // Image files and alt texts named after the source business (copies under
    // neutral names sit next to the originals in public/wp-content/uploads).
    .replace(/Zilver-verkopen-bij-Goudwisselkantoor/g, "vendre-argent-maison-joubert")
    .replace(/GWK-2024-1151_ret-HQ/g, "bijoux-or-2024-1151-HQ")
    .replace(/\balt=(["'])[^"']*Goudwisselkantoor[^"']*\1/gi, 'alt=""');
  html = removeLegacyClaims(html);
  html = html
    // "Tu es là: Home » …": the source's breadcrumb label (the page draws its own).
    .replace(/<span\b[^>]*>\s*Tu es là\s*:?\s*<\/span>/gi, "")
    // A promise of a nearby branch, in the familiar form: neither applies here.
    .replace(/(<div\b[^>]*usp-bar__item[^>]*>)\s*Toujours proche de toi\s*(<\/div>)/gi, "$1Estimation gratuite$2");
  html = html
    .replace(/<img\b[^>]*alt=["'][^"']*(google|map)[^"']*["'][^>]*>/gi, "")
    .replace(/href\s*=\s*(['"])#\1/gi, "href=$1/planifiez-votre-rendez-vous/$1")
    .replace(/href=(["'])(\/vendre\/[^"'#?]*)\1/g, (link, quote: string, target: string) => {
      const normalized = target.endsWith("/") ? target : target + "/";
      const dest = MOVED.get(target) || MOVED.get(normalized);
      return dest ? `href=${quote}${dest}${quote}` : link;
    });

  const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  const content = mainMatch ? mainMatch[1] : html;

  return balanceHtml(
    content
      .replace(/<header\b[^>]*>[\s\S]*?<\/header>/gi, "")
      .replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi, "")
      .replace(/<nav\b[^>]*>[\s\S]*?<\/nav>/gi, "")
      .replace(/<aside\b[^>]*>[\s\S]*?<\/aside>/gi, "")
      .trim()
  );
}

type Props = { params: Promise<{ slug?: string[] }> };

/**
 * Search-result texts the crawl brought in machine-translated and promising
 * the source business's branches ("l'un de nos 70 sites aux Pays-Bas…").
 */
const META: Record<string, { title?: string; description: string }> = {
  "/vendre/billets-de-banque/": { description: "Vendez vos billets de banque anciens ou de collection : estimation gratuite et offre claire, en boutique." },
  "/vendre/or/bijoux/": { description: "Vendez vos bijoux en or : estimation gratuite devant vous et offre claire au cours du jour, avec ou sans rendez-vous." },
  "/vendre/or/bijoux/bagues-en-or/": { description: "Vendez vos bagues en or : estimation gratuite et sans engagement, en boutique." },
  "/vendre/or/bijoux/bijoux-anciens-en-or/": { description: "Vendez vos bijoux anciens en or : estimation gratuite et sans engagement, en boutique." },
  "/vendre/or/bijoux/bijoux-en-or-locaux/": { description: "Vendez vos bijoux régionaux en or : estimation gratuite et sans engagement, en boutique." },
  "/vendre/or/bijoux/boucles-d-oreilles-en-or/": { description: "Vendez vos boucles d’oreilles en or : estimation gratuite et sans engagement, en boutique." },
  "/vendre/or/bijoux/bracelets-en-or/": { description: "Vendez vos bracelets en or : estimation gratuite et sans engagement, en boutique." },
  "/vendre/or/bijoux/broches-en-or/": { description: "Vendez vos broches en or : estimation gratuite et sans engagement, en boutique." },
  "/vendre/or/bijoux/chaines-en-or/": { description: "Vendez vos chaînes et colliers en or : estimation gratuite et sans engagement, en boutique." },
  "/vendre/or/pieces/american-eagle-en-or/": { description: "Vendez vos American Eagle en or : estimation gratuite au cours du jour, en boutique." },
  "/vendre/or/pieces/autres-pieces-d-or/": { description: "Vendez vos pièces d’or : estimation gratuite au cours du jour et offre claire, en boutique." },
  "/vendre/or/pieces/cinq-florins-neerlandais-en-or/": {
    title: "Vendre des cinq florins néerlandais en or | Maison Joubert",
    description: "Vendez vos pièces de cinq florins néerlandais en or : estimation gratuite au cours du jour, en boutique.",
  },
  "/vendre/or/pieces/ducat-neerlandais-en-or/": { description: "Vendez vos ducats néerlandais en or : estimation gratuite au cours du jour, en boutique." },
  "/vendre/or/pieces/napoleon-francais-en-or/": { description: "Vendez vos Napoléon en or : estimation gratuite au cours du jour et offre claire, en boutique." },
  "/vendre/or/pieces/vreneli-suisse-en-or/": { description: "Vendez vos Vreneli suisses en or : estimation gratuite au cours du jour, en boutique." },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const resolved = await params;
    const page = getPage(resolved.slug);
    if (!page) return { title: "Vente d'or et métaux précieux | Maison Joubert" };
    const fixed = META[page.route];
    return { title: fixed?.title ?? page.title, description: fixed?.description ?? page.description };
  } catch {
    return { title: "Vente d'or et métaux précieux | Maison Joubert" };
  }
}

export default async function VendrePage({ params }: Props) {
  const resolved = await params;
  const slug = resolved.slug ?? [];
  const reqPath = "/" + ["vendre", ...slug.map((s) => decodeURIComponent(s).trim())].filter(Boolean).join("/") + "/";
  const reqPathNoSlash = reqPath.replace(/\/+$/, "");

  const redirectDest = MOVED.get(reqPath) || MOVED.get(reqPathNoSlash);
  if (redirectDest && redirectDest !== reqPath) {
    permanentRedirect(redirectDest);
  }

  const page = getPage(slug);
  if (!page) {
    permanentRedirect("/vendre/");
  }

  const html = extractVendreContent(page.bodyHtml);
  // The older layout (36 pages) is redrawn from its content; the newer one
  // keeps its own sections.
  const detail = parseVendreDetail(html);
  if (detail) return <VendreDetail data={detail} />;

  return <div className="vendre-page-content" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />;
}
