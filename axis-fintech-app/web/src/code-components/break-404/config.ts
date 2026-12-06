// "Break the 404" (Viyako, 404 page code component). Every value is read from
// reference/framer-code/extracted/404-page.pretty.mjs (line numbers in comments).
// No imports: tests/functional/break-404.test.mjs loads this file directly with Node type stripping.

/** Props passed by the 404 page (l.2988-3018). homeLink = Framer link to webPageId augiA20Il (home), published as "./". */
export const PROPS = {
  homeLink: "./",
  homeLabel: "Back to home",
  startLabel: "Start game",
  winTitle: "You cleared the 404.",
  overTitle: "So close.",
  accent: "var(--token-e74bb192-828a-4c9f-acc8-19214660ae49)",
  ink: "var(--token-466e4a58-6ec1-449a-bca9-bc6fd3683eeb)",
  inkMuted: "var(--token-41aea45d-2894-4d03-acf2-e27640811581)",
  panel: "var(--token-508d8289-25ef-4942-8ace-93b0f73882a7)",
  surface: "var(--token-3e5e4f46-604f-47d9-b943-35de2c6526b5)",
  surfaceHover: "var(--token-7375a4fa-b705-412a-a3a1-96c5be517e9d)",
  text: "var(--token-50b965f8-3dd0-4b5b-954b-00ae647dc9a4)",
  textSecondary: "var(--token-c7ef41f1-c7e2-4a37-bfcb-9740cdd2a18c)",
  textTertiary: "var(--token-d3b2eb0a-828d-4d53-bafa-97f01011ac9d)",
  border: "var(--token-bdcd5add-4d55-4d64-bedd-a5b4a92cf17a)",
  lime: "var(--token-f2f8e273-19b0-4022-9fee-aa2a143a1702)",
  green: "var(--token-8a9a24be-cd43-4522-b4a2-6d2f0181d3a4)",
  orange: "var(--token-ac298f79-332f-4a85-b019-f71987006725)",
  onAccent: "var(--token-fe071916-0f2a-4756-9664-46195872684d)",
  radius: 32,
};
/** Breakpoint overrides (l.2981-2987): only the Phone variant changes a value (radius 22). */
export const PHONE_QUERY = "(max-width: 809.98px)"; // l.2472
export const PHONE_RADIUS = 22;

export const FONT_SANS = `"Switzer", "Switzer Placeholder", "Inter", system-ui, sans-serif`; // l.2313
export const FONT_MONO = `"Geist Mono", "Geist Mono Placeholder", ui-monospace, SFMono-Regular, Menlo, monospace`; // l.2314

/** 3×5 glyphs of the bricks wall (l.2315-2322). */
export const DIGITS: Record<string, string[]> = {
  4: ["101", "101", "111", "001", "001"],
  0: ["111", "101", "101", "101", "111"],
};
export const WORD = "404";
export const COLS = 11;
export const ROWS = 5;
/** "digitIndex-row-col" → power-up tile (others: "armor" in the 0, "base" in the 4s). */
export const POWER_TILES: Record<string, "wide" | "life" | "slow" | undefined> = { "0-2-1": "wide", "1-0-1": "life", "2-2-1": "slow" };
export const MAX_LIVES = 5;
export const BEST_KEY = "saro404.best";
export const BADGES_KEY = "saro404.badges";
export const BADGES = [
  { id: "first", label: "First hit", icon: "spark" },
  { id: "combo", label: "Combo ×5", icon: "bolt" },
  { id: "power", label: "Power up", icon: "pill" },
  { id: "flawless", label: "Flawless", icon: "shield" },
  { id: "speed", label: "Under 60s", icon: "clock" },
] as const;

/** Inline gameplay values of the original (line numbers of the source). */
export const TUNING = {
  startLives: 3, // l.389, l.967
  initialBaseSpeed: 420, // l.396 (replaced at first layout)
  minBaseSpeed: 340, // l.426: baseSpeed = max(340, fieldHeight * 0.95)
  baseSpeedPerHeight: 0.95,
  maxSpeedFactor: 1.45, // l.1143
  paddleSpeedup: 1.025, // l.1143
  maxBounceAngle: 1, // rad, l.1142
  launchSpread: 0.7, // rad, l.951
  minVyRatio: 0.28, // l.1179
  substepRadius: 0.75, // l.1125: substep length = r * 0.75
  launchDelay: 0.6, // s, l.987
  relaunchDelay: 1.4, // s, l.1093
  wideDuration: 10, // s, l.1098
  wideFactor: 1.5, // l.1201
  slowDuration: 8, // s, l.1099
  slowFactor: 0.6, // l.1220
  dropSpeed: 170, // px/s, l.1228
  keySpeedMin: 520, // px/s, l.1195: max(520, fw * 0.95)
  keySpeedPerWidth: 0.95,
  paddleFollow: 18, // l.1203
  paddleWidthEase: 10, // l.1201
  maxDt: 0.033, // s, l.1432
  maxDpr: 2, // l.1407
  compactWidth: 560, // l.406
  trailLength: 10, // l.1222
  maxParticles: 420, // l.937
  gravity: 900, // l.1241
  pointsBase: 10, // l.1049 (× combo)
  pointsArmor: 20,
  timeBonusSeconds: 90, // l.1002: max(0, round(90 - elapsed)) * 10 + lives * 250
  timeBonusPerSecond: 10,
  lifeBonus: 250,
  speedBadgeSeconds: 60, // l.1000
  comboBadge: 5, // l.1062
  toastMs: 2400, // l.916
  winConfetti: 140, // l.1006
};
