import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        forest: {
          DEFAULT: "#102B20",
          950: "#091711",
          900: "#102B20",
          800: "#183D2E",
          700: "#21533F",
        },
        sports: {
          primary: "#126B42",
          hover: "#0E5635",
          accent: "#A3E635",
          surface: "#F5F7F5",
          darkSurface: "#0F1612",
          cardDark: "#141D18",
          borderDark: "#23332A",
          textDark: "#17211B",
        },
      },
      fontFamily: {
        sans: ["'Plus Jakarta Sans'", "Manrope", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
