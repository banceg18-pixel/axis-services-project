import { removeLegacyClaims } from "./legacy-claims";

// Product descriptions were written by the source shop, a chain of some 100
// branches in the Netherlands, Belgium and Germany: its branch network and its
// country's cash rules are not this shop's. They are cleaned when a product
// page renders; the catalogue data itself stays as imported. Mentions of those
// countries that describe a coin ("armoiries de la Belgique") are kept.

/** One sentence of a text node (no tag or sentence end inside). */
const IN_SENTENCE = String.raw`[^.!?<>]*`;

/** "…aux Pays-Bas et en Belgique", "…aux Pays-Bas, en Belgique ou en Allemagne". */
const COUNTRIES = String.raw`(?:\s*(?:,|et|ou)?\s*(?:(?:aux|en)\s+)?(?:Pays[- ]Bas|Belgique|Allemagne))*`;

/** "l'une de nos 100 succursales aux Pays-Bas…", "l'un des plus de 175 points de vente…". */
const BRANCHES = new RegExp(
  String.raw`l[’']une? (?:de nos|des) (?:plus de )?(?:\d+\+? )?` +
    String.raw`(?:succursales?|agences?|établissements?|bureaux?|magasins?|points de (?:vente|service|retrait))` +
    String.raw`(?: répartis)?${COUNTRIES}`,
  "gi"
);

/** Anonymous cash purchases: a statement about Dutch law, dropped whole. */
const ANONYMOUS_CASH = new RegExp(String.raw`${IN_SENTENCE}\banonymes?\b${IN_SENTENCE}[.!?]\s*`, "gi");

/** Sentences that boast about the size of the branch network, dropped whole. */
const NETWORK_CLAIMS = new RegExp(
  IN_SENTENCE +
    String.raw`(?:plus de \d+ d[’']entre elles|toujours une? ${IN_SENTENCE}(?:près de chez vous|à proximité)` +
    String.raw`|dans un Maison Joubert aux Pays[- ]Bas|\b\d+\+? (?:agences|bureaux|succursales|points de vente)\b)` +
    IN_SENTENCE +
    String.raw`[.!?]\s*`,
  "gi"
);

export function cleanProductCopy(html: string): string {
  return removeLegacyClaims(
    html.replace(ANONYMOUS_CASH, "").replace(BRANCHES, "notre boutique").replace(NETWORK_CLAIMS, "")
  );
}
