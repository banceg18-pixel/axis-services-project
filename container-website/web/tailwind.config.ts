import type { Config } from "tailwindcss";

// Simon Transit — "Container" design system.
// Semantic tokens are declared as CSS variables in app/globals.css (light theme
// on :root, dark theme under .dark). Tailwind utilities below point at those
// variables so every colour used in the UI is a semantic role, never a raw hex.
// Primitive scales (cobalt-*, lime-*, steel-*, …) live only in globals.css to
// define the tokens — components never reference them directly.
const config: Config = {
  darkMode: ["class"],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: "var(--c-surface)",
          raised: "var(--c-surface-raised)",
          sunken: "var(--c-surface-sunken)",
          brand: "var(--c-surface-brand)",
          inverse: "var(--c-surface-inverse)",
        },
        line: {
          DEFAULT: "var(--c-line)",
          strong: "var(--c-line-strong)",
        },
        ink: {
          DEFAULT: "var(--c-ink)",
          muted: "var(--c-ink-muted)",
          inverse: "var(--c-ink-inverse)",
          "inverse-muted": "var(--c-ink-inverse-muted)",
        },
        "on-brand": "var(--c-on-brand)",
        primary: {
          DEFAULT: "var(--c-primary)",
          hover: "var(--c-primary-hover)",
          soft: "var(--c-primary-soft)",
        },
        "on-primary": "var(--c-on-primary)",
        link: "var(--c-link)",
        accent: {
          DEFAULT: "var(--c-accent)",
          hover: "var(--c-accent-hover)",
          soft: "var(--c-accent-soft)",
          ink: "var(--c-accent-ink)",
        },
        "on-accent": "var(--c-on-accent)",
        hazard: {
          DEFAULT: "var(--c-hazard)",
          soft: "var(--c-hazard-soft)",
          ink: "var(--c-hazard-ink)",
        },
        "on-hazard": "var(--c-on-hazard)",
        danger: {
          DEFAULT: "var(--c-danger)",
          soft: "var(--c-danger-soft)",
          ink: "var(--c-danger-ink)",
        },
        "on-danger": "var(--c-on-danger)",
        "info-soft": "var(--c-info-soft)",
        "info-ink": "var(--c-info-ink)",
        focus: "var(--c-focus)",
      },
      fontFamily: {
        display: ["var(--font-display)", "Barlow Condensed", "Arial Narrow", "sans-serif"],
        sans: ["var(--font-sans)", "Barlow", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "IBM Plex Mono", "ui-monospace", "monospace"],
      },
      maxWidth: {
        content: "1240px",
        prose: "680px",
      },
      borderRadius: {
        none: "0px",
        xs: "2px",
        sm: "4px",
        DEFAULT: "4px",
        md: "8px",
        full: "9999px",
      },
      boxShadow: {
        sm: "var(--shadow-sm)",
        md: "var(--shadow-md)",
        lg: "var(--shadow-lg)",
      },
      spacing: {
        header: "72px",
        "header-sm": "64px",
      },
      zIndex: {
        sticky: "100",
        dropdown: "200",
        overlay: "300",
        modal: "400",
        toast: "500",
      },
      keyframes: {
        "fade-up": { from: { opacity: "0", transform: "translateY(16px)" }, to: { opacity: "1", transform: "none" } },
      },
      animation: { "fade-up": "fade-up 0.6s ease-out both" },
    },
  },
  plugins: [],
};

export default config;
