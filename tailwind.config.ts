import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#172033",
        muted: "#5f6b85",
        line: "#e7ebf3",
        cloud: "#f5f8ff",
        brand: {
          blue: "#2563eb",
          violet: "#7c3aed",
          cyan: "#0ea5e9"
        }
      },
      boxShadow: {
        card: "0 18px 45px rgba(36, 64, 112, 0.10)",
        soft: "0 10px 30px rgba(37, 99, 235, 0.12)"
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(135deg, #2563eb 0%, #7c3aed 52%, #0ea5e9 100%)"
      }
    }
  },
  plugins: []
};

export default config;
