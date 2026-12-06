/**
 * Génère une référence de démonstration. Préfixe `DEMO-` pour ne JAMAIS laisser
 * croire à une transaction/soumission réelle (MISSION §32.5).
 */
export function demoReference(prefix = 'DEMO'): string {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `${prefix}-${ymd}-${rand}`;
}
