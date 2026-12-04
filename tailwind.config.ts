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
        brand: {
          50: "#FAF7F2",
          100: "#F3ECE0",
          200: "#E5D5BF",
          300: "#D2B795",
          400: "#BC9467",
          500: "#9E7449",
          600: "#855E37",
          700: "#6B4A2B",
          800: "#543A23",
          900: "#2B1E12",
        },
        surface: {
          canvas: "#FCFBF9",
          cream: "#F5EFE6",
          card: "#FFFFFF",
        },
      },
      fontFamily: {
        bn: ["var(--font-hind-siliguri)", "sans-serif"],
        en: ["var(--font-jakarta)", "sans-serif"],
        ar: ["var(--font-noto-arabic)", "var(--font-amiri)", "serif"],
        arDisplay: ["var(--font-amiri)", "serif"],
      },
    },
  },
  plugins: [],
};

export default config;
