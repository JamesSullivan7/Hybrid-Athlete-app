import type { Config } from "tailwindcss";

/**
 * Tulsa Training brand palette — locked.
 *
 *   #8C2336  brand-deep   crimson      pressed / heavy accent
 *   #D93B58  brand        signature    primary interaction color
 *   #F29BAB  brand-pink   soft pink    highlights, hover, info
 *   #FFFFFF  white        primary text
 *   #000000  black        primary surface
 */
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "#000000",
          elev: "#0c0c0c",
          card: "#111111",
          surface: "#171717",
          line: "#2a2a2a",
        },
        ink: {
          DEFAULT: "#ffffff",
          muted: "#a3a3a3",
          dim: "#737373",
        },
        brand: {
          DEFAULT: "#D93B58",
          50: "#FDF2F4",
          100: "#FBDDE4",
          200: "#F29BAB",
          300: "#E76A82",
          400: "#D93B58",
          500: "#D93B58",
          600: "#B82E48",
          700: "#8C2336",
          800: "#5E1724",
          deep: "#8C2336",
          pink: "#F29BAB",
        },
        accent: {
          DEFAULT: "#D93B58",
          red: "#D93B58",
          pink: "#F29BAB",
          deep: "#8C2336",
          amber: "#f59e0b",
          green: "#22c55e",
          purple: "#a78bfa",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        display: ["var(--font-display)", "Impact", "Anton", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(217, 59, 88, 0.2), 0 10px 28px -10px rgba(217, 59, 88, 0.55)",
        card: "0 1px 0 rgba(255,255,255,0.02) inset, 0 12px 28px -16px rgba(0,0,0,0.7)",
      },
      letterSpacing: {
        tight: "-0.01em",
        ultra: "0.18em",
      },
      animation: {
        "pulse-brand": "pulseBrand 2.4s ease-in-out infinite",
        "fade-in": "fadeIn 280ms ease-out",
      },
      keyframes: {
        pulseBrand: {
          "0%, 100%": { opacity: "0.55" },
          "50%": { opacity: "1" },
        },
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(4px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
