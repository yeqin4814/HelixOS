import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "var(--primary)",
        secondary: "var(--secondary)",
        cta: "var(--success)", // Using success as CTA for consistency with Green indicators
        background: "var(--background)",
        foreground: "var(--foreground)",
        text: "var(--foreground)",
        "text-muted": "var(--muted-foreground)",
        border: "var(--border)",
        accent: "var(--accent)",
        destructive: "var(--destructive)",
        success: "var(--success)",
        warning: "var(--warning)",
        discovery: "var(--discovery)",
      },
      fontFamily: {
        h1: ["Fira Code", "monospace"],
        h2: ["Fira Code", "monospace"],
        "body-md": ["Fira Sans", "sans-serif"],
        "data-label": ["Fira Code", "monospace"],
      },
      fontSize: {
        h1: ["32px", { fontWeight: "700", lineHeight: "1.2" }],
        h2: ["24px", { fontWeight: "600", lineHeight: "1.3" }],
        "body-md": ["16px", { fontWeight: "400", lineHeight: "1.6" }],
        "data-label": ["14px", { fontWeight: "500", lineHeight: "1" }],
      },
      borderRadius: {
        sm: "4px",
        md: "8px",
        lg: "12px",
        xl: "16px",
      },
      spacing: {
        xs: "4px",
        sm: "8px",
        md: "16px",
        lg: "24px",
        xl: "32px",
        xl2: "48px",
        xl3: "64px",
      },
    },
  },
  plugins: [],
};

export default config;
