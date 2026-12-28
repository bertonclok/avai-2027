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
        avai: {
          blue: "#0B5ED7",
          bright: "#1D6FE2",
          sky: "#60A5FA",
        },
      },
    },
  },
  plugins: [],
};

export default config;
