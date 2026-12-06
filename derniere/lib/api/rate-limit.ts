/**
 * Limitation de débit simple en mémoire (MISSION §31, §35.3).
 * Suffisant pour le développement local / anti-spam basique. En production,
 * remplacer par un store partagé (Redis, etc.).
 */
const buckets = new Map<string, { count: number; reset: number }>();

export function rateLimit(key: string, limit = 5, windowMs = 60_000): boolean {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || now > b.reset) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  if (b.count >= limit) return false;
  b.count++;
  return true;
}

export function clientKey(req: Request, scope: string): string {
  const fwd = req.headers.get('x-forwarded-for') || '';
  const ip = fwd.split(',')[0]?.trim() || 'local';
  return `${scope}:${ip}`;
}
