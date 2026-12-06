// Claims the crawled copy inherited from the source business, which do not
// hold for this shop: its years in business ("plus de 40 ans d'expérience"),
// its branch network and reviews ("150 agences", Trustpilot), its opening
// hours (this shop's are in content/appointments.ts) and its name where the
// crawl left it in the text. Used by the /vendre/ pages and the product
// descriptions (server/product-copy.ts); the source files stay as imported.
// Historical facts ("le ducat existe depuis plus de 400 ans") are kept.

import { BRAND_NAME } from "@/content/brand";

/** A list item that carries nothing but such a claim. */
const CLAIM_ITEM =
  /Trustpilot|clients satisfaits|plus de \d+ (?:agences|établissements|bureaux|succursales)|plus de \d+ (?:années|ans) d[’']expérience/i;

const YEARS = String.raw`plus de \d+\s+(?:années|ans)`;
/** "possède / jouit de / dispose de / fort de plus de 40 ans (d'expérience)…" */
const EXPERIENCE = new RegExp(`${YEARS}[^.!?]*?expérience|expérience de plus de \\d+|(?:possède|jouit|dispose|forts?) (?:de |d[’']une expérience de )?${YEARS}`, "i");

/** One sentence of a text node, the business's claim removed or the sentence dropped. */
function cleanSentence(sentence: string): string {
  if (/\[années_d|lundi au samedi/i.test(sentence) || EXPERIENCE.test(sentence)) return "";
  return sentence
    .replace(/est depuis plus de \d+ ans le spécialiste/gi, "est votre spécialiste")
    .replace(/(^|\s)Depuis plus de \d+ ans,\s*/g, "$1")
    .replace(/(?<!existe)\s+depuis plus de \d+ ans/gi, "")
    .replace(/\s+et plus de \d+ (?:établissements|agences|bureaux|succursales)(?: aux? [^,.]+)?(?:,\s*en [^,.]+)*/gi, "")
    .replace(/(?:dans|au) (?:un|le) Goudwisselkantoor près de chez vous/gi, "dans notre boutique")
    .replace(/dans un Goudwisselkantoor/gi, "dans notre boutique")
    .replace(/au bureau de la Bourse de l[’']or le plus proche/gi, "dans notre boutique")
    .replace(/Goudwisselkantoor/g, BRAND_NAME);
}

/** Text between two tags: cut into sentences, each cleaned. */
function cleanText(text: string): string {
  const sentences = text.split(/(?<=[.!?])(?=\s)/);
  return sentences
    .map((sentence, index) => {
      const cleaned = cleanSentence(sentence);
      // "…obligatoire. chez Maison Joubert, vous…": a sentence starts with a capital.
      return index > 0 ? cleaned.replace(/^(\s*)(\p{Ll})/u, (_m, space: string, letter: string) => space + letter.toUpperCase()) : cleaned;
    })
    .join("");
}

export function removeLegacyClaims(html: string): string {
  return (
    html
      .replace(/<li\b[^>]*>(?:(?!<\/li>)[\s\S])*?<\/li>/gi, (item) =>
        CLAIM_ITEM.test(item.replace(/<[^>]+>/g, " ")) ? "" : item
      )
      .replace(
        /(<h[1-6]\b[^>]*>\s*[^<]*:\s*<strong>)\s*plus de \d+ ans d[’']expérience\s*(<\/strong>)/gi,
        "$1l’expertise des bijoux en or$2"
      )
      .replace(/Gouden Britse Sovereign verkopen/g, "Souverain britannique en or")
      // Sentence edits in text only: image paths also carry the former name.
      .replace(/>([^<]+)</g, (_match, text: string) => `>${cleanText(text)}<`)
      .replace(/<p>\s*<\/p>/gi, "")
  );
}
