import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#F7F7F5",
        surface: "#FFFFFF",
        primary: {
          DEFAULT: "#171717",
          foreground: "#FFFFFF",
          hover: "#262626",
          active: "#0A0A0A",
        },
        secondary: {
          DEFAULT: "#737373",
          light: "#A3A3A3",
          dark: "#525252",
        },
        border: {
          DEFAULT: "#E5E5E5",
          dark: "#D4D4D4",
        },
        muted: {
          DEFAULT: "#F2F2F0",
          foreground: "#737373",
        },
        status: {
          success: "#15803D",
          warning: "#B45309",
          error: "#B91C1C",
          info: "#1D4ED8",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "Roboto",
          "sans-serif",
        ],
        mono: [
          '"JetBrains Mono"',
          "Menlo",
          "Monaco",
          "Consolas",
          "monospace",
        ],
      },
      borderRadius: {
        DEFAULT: "6px",
        md: "8px",
        lg: "10px",
        xl: "12px",
      },
      boxShadow: {
        subtle: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
        card: "0 1px 3px 0 rgba(0, 0, 0, 0.06), 0 1px 2px -1px rgba(0, 0, 0, 0.06)",
        modal: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)",
      },
    },
  },
  plugins: [],
};
export default config;
