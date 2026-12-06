import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./data/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Direction artistique QuickConso : vert énergique + encre + menthe + corail
        brand: {
          DEFAULT: "#12B886",
          600: "#0CA678",
          700: "#099268",
          100: "#C3FAE8",
          50: "#E6FCF5",
        },
        ink: {
          DEFAULT: "#0B1B17",
          80: "rgba(11,27,23,0.80)",
          70: "rgba(11,27,23,0.68)",
          50: "rgba(11,27,23,0.52)",
        },
        mint: {
          DEFAULT: "#F2FBF7",
          2: "#E1F5EC",
        },
        coral: {
          DEFAULT: "#FF6B4A",
          600: "#F2552F",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      maxWidth: {
        container: "1200px",
      },
      borderRadius: {
        "4xl": "2rem",
      },
      boxShadow: {
        soft: "0 10px 40px -12px rgba(11,27,23,0.18)",
        card: "0 6px 24px -10px rgba(11,27,23,0.15)",
      },
      keyframes: {
        float: {
          "0%,100%": { transform: "translateY(0) scale(1)" },
          "50%": { transform: "translateY(-18px) scale(1.04)" },
        },
        pop: {
          "0%": { opacity: "0", transform: "scale(0.94)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
      },
      animation: {
        float: "float 9s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
