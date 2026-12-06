// Masks secrets before anything is written to the provider API log
// (docs/RDPFLEX_SPEC.md §7 and §12): passwords, tokens, keys and first-boot
// scripts (they contain the administrator password).

const SECRET_KEY = /pass(word)?|secret|token|api[-_]?key|authori[sz]ation|credential|user[-_]?data|signature|consumer[-_]?key|^x-ovh-|cookie/i;

export const MASK = "***";

export function maskSecrets(value: unknown, depth = 0): unknown {
  if (depth > 12) return MASK;
  if (Array.isArray(value)) return value.map((v) => maskSecrets(v, depth + 1));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, SECRET_KEY.test(k) && v !== null && v !== undefined && v !== "" ? MASK : maskSecrets(v, depth + 1)]),
    );
  }
  return value;
}

/** Masks query parameters carrying secrets in a URL. */
export function maskUrl(url: string): string {
  try {
    const parsed = new URL(url);
    for (const key of [...parsed.searchParams.keys()]) {
      if (SECRET_KEY.test(key)) parsed.searchParams.set(key, MASK);
    }
    return parsed.toString();
  } catch {
    return url;
  }
}
