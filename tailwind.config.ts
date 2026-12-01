import type { Config } from "tailwindcss";

// Brand tokens follow the True News logo: red ground, white type, charcoal ink.
// Brand red is locked at #D40000 (white text passes WCAG 4.5:1; pure #FF0000 does not).
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: "#D40000", ink: "#B00000", deep: "#8E0000", soft: "#FCEBEB" },
        ink: { DEFAULT: "#1E1818", soft: "#3A3232" },
        primary: { DEFAULT: "#2563EB", ink: "#1D4ED8", soft: "#DBEAFE" },
        mint: { DEFAULT: "#16A34A", soft: "#DCFCE7" },
        canvas: "#F5F7FB",
        muted: "#615757",
        wash: "#F7F2F2",
        line: "#E6DCDC",
      },
      fontFamily: {
        display: ["Outfit", "Hind Siliguri", "system-ui", "sans-serif"],
        sans: ["Inter", "Hind Siliguri", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        bn: ["Hind Siliguri", "Noto Sans Bengali", "system-ui", "sans-serif"],
        mono: ["IBM Plex Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      maxWidth: { site: "76rem" },
    },
  },
  plugins: [],
} satisfies Config;
