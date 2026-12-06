// Design tokens shared outside Tailwind: React Email templates and Remotion
// videos. The source of truth for the site is the @theme block of
// src/app/globals.css; tokens.test.ts fails if the two drift apart.

export const colors = {
  ink: "#19191b",
  "ink-90": "#19191be6",
  "ink-80": "#19191bcc",
  "ink-50": "#19191b80",
  muted: "#38383d",
  subtle: "#66666b",
  line: "#e1e1e1",
  "line-soft": "#e5e5e8",
  canvas: "#fafafa",
  surface: "#f7f7f7",
  "surface-2": "#f8f9fa",
  "surface-3": "#f5f5f5",
  night: "#070a11",
  "night-2": "#0f0f0f",
  "white-70": "#ffffffb3",
  badge: "#131386",
  navy: "#0d0d59",
  periwinkle: "#7a7aeb",
  lilac: "#d2d2f9",
  "lilac-soft": "#f1f1fd",
  "success-bg": "#eef7f1",
  "success-fg": "#1d6b3c",
  "warning-bg": "#fff4e5",
  "warning-fg": "#8a4b00",
  "danger-bg": "#fdecec",
  "danger-fg": "#b42318",
  "info-bg": "#f1f1fd",
  "info-fg": "#2b2b9e",
} as const;

export type ColorToken = keyof typeof colors;

export const fonts = {
  sans: '"Geist", -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  mono: '"Geist Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace',
  wordmark: '"Satoshi", "Geist", sans-serif',
} as const;

/** Motion constants (see docs/DESIGN_SYSTEM.md §3.5). */
export const motion = {
  /** Signature curve: expo out. */
  easeOutExpo: [0.16, 1, 0.3, 1] as const,
  easeInOut: [0.44, 0, 0.56, 1] as const,
  /** Seconds. */
  durations: { quick: 0.4, standard: 1, slow: 1.75 },
  /** Seconds between text lines / between cards. */
  stagger: { line: 0.075, card: 0.1 },
} as const;
