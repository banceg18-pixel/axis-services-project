// Price helpers. Product prices are stored as French-formatted strings
// ("1 450,00 €"); these convert to/from integer cents for cart totals and the
// payment provider.

export function parsePriceToCents(price: string): number {
  const n = parseFloat(price.replace(/[^\d,]/g, "").replace(",", "."));
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
}

export function formatEUR(cents: number): string {
  return (cents / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
}
