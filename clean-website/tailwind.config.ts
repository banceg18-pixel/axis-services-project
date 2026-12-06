import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        cream: "#FDF8F1",
        beige: "#F2ECE5",
        light: "#FDFCFB",
        ink: {
          DEFAULT: "#0D1526",
          soft: "#243047",
        },
        periwinkle: "#B6CBF9",
        lilac: "#DCC9F9",
        sunny: "#FFCD32",
      },
      fontFamily: {
        display: ["var(--font-decalotype)", "Arial", "sans-serif"],
        sans: ["var(--font-bricolage)", "Arial", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
        raveo: ["var(--font-raveo)", "Georgia", "serif"],
      },
      borderRadius: {
        pill: "32px",
        card: "24px",
        xl2: "40px",
      },
      maxWidth: {
        site: "1800px",
        content: "1280px",
      },
      letterSpacing: {
        tightest: "-0.02em",
        label: "0.06em",
      },
      transitionTimingFunction: {
        smooth: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
