import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        emerald: {
          deep: "#0B3D2E",
          mid: "#1B5E42",
        },
        gold: {
          DEFAULT: "#C9A227",
          light: "#D4AF61",
        },
        cream: "#FBF7EE",
      },
      fontFamily: {
        display: ["'Cormorant Garamond'", "Georgia", "serif"],
        label: ["'Montserrat'", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
