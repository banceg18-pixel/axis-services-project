// Formatage des montants USDT. Le backend transmet les montants en unités de base
// (1 USDT = 1 000 000) sous forme de chaîne ; aucun calcul monétaire n'est fait ici,
// et on ne passe jamais par Number() pour éviter toute perte de précision.

export const USDT_DECIMALS = 6

const UNITS_PATTERN = /^-?\d+$/

function splitUnits(units: string): { negative: boolean; whole: string; fraction: string } {
  if (!UNITS_PATTERN.test(units)) {
    throw new Error(`Montant en unités invalide : « ${units} »`)
  }
  const negative = units.startsWith('-')
  const digits = (negative ? units.slice(1) : units).replace(/^0+(?=\d)/, '')
  const padded = digits.padStart(USDT_DECIMALS + 1, '0')
  return {
    negative: negative && /[1-9]/.test(digits),
    whole: padded.slice(0, -USDT_DECIMALS),
    fraction: padded.slice(-USDT_DECIMALS),
  }
}

function groupThousands(whole: string): string {
  // Espace fine insécable, comme Intl.NumberFormat('fr-FR').
  return whole.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f')
}

/**
 * Affichage courant : « 1 234,56 USDT » (séparateurs insécables).
 * `exact` affiche toutes les décimales significatives (montant exact à envoyer sur la page de paiement),
 * sinon les décimales au-delà du centime sont tronquées, jamais arrondies vers le haut.
 */
export function formatUsdt(units: string, options: { exact?: boolean; withSymbol?: boolean } = {}): string {
  const { exact = false, withSymbol = true } = options
  const { negative, whole, fraction } = splitUnits(units)
  const shown = exact ? fraction.replace(/0+$/, '').padEnd(2, '0') : fraction.slice(0, 2)
  const text = `${negative ? '-' : ''}${groupThousands(whole)},${shown}`
  return withSymbol ? `${text}\u00a0USDT` : text
}
