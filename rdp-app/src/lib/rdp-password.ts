import { randomInt } from "node:crypto";

// Administrator passwords of the delivered servers: 20 characters drawn with
// a cryptographic generator, always with the four Windows complexity
// categories. Symbols avoid characters that break command lines, JSON or
// the provider APIs (quotes, backslash, ^, %, &, <, >, |, spaces).

const UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const LOWER = "abcdefghijkmnopqrstuvwxyz";
const DIGITS = "23456789";
const SYMBOLS = "!#$*+-=?@_";
const ALL = UPPER + LOWER + DIGITS + SYMBOLS;

const pick = (set: string) => set[randomInt(set.length)];

export function generateRdpPassword(length = 20): string {
  if (length < 12) throw new Error("RDP passwords are at least 12 characters long");
  const chars = [pick(UPPER), pick(LOWER), pick(DIGITS), pick(SYMBOLS)];
  while (chars.length < length) chars.push(pick(ALL));
  // Fisher–Yates shuffle so the guaranteed characters are not at the start.
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}
