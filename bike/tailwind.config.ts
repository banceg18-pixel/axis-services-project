import type { Config } from "tailwindcss";

/**
 * Design tokens captured from the CycleZone reference during the audit
 * (see docs/reference-audit/design-system.md).
 *   accent  #FFC300  — primary golden-yellow (buttons, highlights)
 *   paper   #F7F7F7  — default page background
 *   ink     #0A0A0A  — dark sections / text on light
 * Headings use Mona Sans (500), body copy uses Inter.
 */
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./data/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        accent: {
          DEFAULT: "#FFC300",
          dark: "#E6AF00",
        },
        paper: "#F7F7F7",
        ink: {
          DEFAULT: "#0A0A0A",
          800: "#141414",
          700: "#1E1E1E",
          600: "#2A2A2A",
        },
        muted: {
          DEFAULT: "#6B6B6B",
          light: "#9A9A9A",
        },
      },
      fontFamily: {
        heading: ["var(--font-mona)", "Mona Sans", "system-ui", "sans-serif"],
        body: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
      },
      letterSpacing: {
        tightest: "-0.04em",
      },
      borderRadius: {
        btn: "8px",
        card: "20px",
        xl2: "28px",
      },
      maxWidth: {
        container: "1200px",
      },
      transitionTimingFunction: {
        framer: "cubic-bezier(0.44, 0, 0.56, 1)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "marquee": {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.7s cubic-bezier(0.44,0,0.56,1) both",
        marquee: "marquee 28s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
