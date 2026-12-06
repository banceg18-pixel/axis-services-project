// Audit diff: keep only the fields that changed, so the audit log reads as
// "what was modified" rather than two full snapshots.

type Plain = Record<string, unknown>;

function normalize(value: unknown): unknown {
  if (value === undefined) return null;
  if (value instanceof Date) return value.toISOString();
  // Prisma Decimal and other numeric wrappers.
  if (value !== null && typeof value === "object" && "toNumber" in value && typeof value.toNumber === "function") {
    return (value as { toNumber: () => number }).toNumber();
  }
  if (typeof value === "bigint") return Number(value);
  if (Array.isArray(value)) return value.map(normalize);
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, normalize(v)]));
  }
  return value;
}

/** Fields never written to the audit log. */
const IGNORED = new Set(["createdAt", "updatedAt", "password", "passwordEnc", "secret", "backupCodes"]);

export function auditDiff(before: Plain | null, after: Plain | null): { before: Plain | null; after: Plain | null } {
  if (!before || !after) {
    const strip = (o: Plain | null) =>
      o ? Object.fromEntries(Object.entries(o).filter(([k]) => !IGNORED.has(k)).map(([k, v]) => [k, normalize(v)])) : null;
    return { before: strip(before), after: strip(after) };
  }
  const b: Plain = {};
  const a: Plain = {};
  for (const key of new Set([...Object.keys(before), ...Object.keys(after)])) {
    if (IGNORED.has(key)) continue;
    const vb = normalize(before[key]);
    const va = normalize(after[key]);
    if (JSON.stringify(vb) !== JSON.stringify(va)) {
      b[key] = vb;
      a[key] = va;
    }
  }
  return { before: b, after: a };
}
