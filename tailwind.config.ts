import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['var(--font-inter)', 'sans-serif'],
                display: ['var(--font-outfit)', 'sans-serif'],
                headline: ['var(--font-jakarta)', 'sans-serif'],
                body: ['var(--font-inter)', 'sans-serif'],
            },
            colors: {
                border: "hsl(var(--border))",
                input: "hsl(var(--input))",
                ring: "hsl(var(--ring))",
                background: "hsl(var(--background))",
                foreground: "hsl(var(--foreground))",
                primary: {
                    DEFAULT: "hsl(var(--primary))",
                    foreground: "hsl(var(--primary-foreground))",
                },
                secondary: {
                    DEFAULT: "hsl(var(--secondary))",
                    foreground: "hsl(var(--secondary-foreground))",
                },
                destructive: {
                    DEFAULT: "hsl(var(--destructive))",
                    foreground: "hsl(var(--destructive-foreground))",
                },
                muted: {
                    DEFAULT: "hsl(var(--muted))",
                    foreground: "hsl(var(--muted-foreground))",
                },
                accent: {
                    DEFAULT: "hsl(var(--accent))",
                    foreground: "hsl(var(--accent-foreground))",
                },
                popover: {
                    DEFAULT: "hsl(var(--popover))",
                    foreground: "hsl(var(--popover-foreground))",
                },
                card: {
                    DEFAULT: "hsl(var(--card))",
                    foreground: "hsl(var(--card-foreground))",
                },
                landing: {
                    "surface-container-low": "#f2f3ff",
                    "error": "#ba1a1a",
                    "on-primary-container": "#fefcff",
                    "tertiary-container": "#b75b00",
                    "surface-bright": "#faf8ff",
                    "on-primary-fixed": "#001a42",
                    "on-surface-variant": "#424754",
                    "on-primary": "#ffffff",
                    "tertiary-fixed-dim": "#ffb786",
                    "inverse-on-surface": "#eef0ff",
                    "surface": "#faf8ff",
                    "secondary-fixed": "#d8e2ff",
                    "on-error": "#ffffff",
                    "on-secondary-fixed-variant": "#304671",
                    "on-secondary-fixed": "#001a42",
                    "error-container": "#ffdad6",
                    "on-primary-fixed-variant": "#004395",
                    "on-tertiary-fixed-variant": "#723600",
                    "surface-variant": "#dae2fd",
                    "secondary-container": "#b6ccff",
                    "surface-dim": "#d2d9f4",
                    "primary": "#0058be",
                    "outline": "#727785",
                    "tertiary": "#924700",
                    "on-tertiary": "#ffffff",
                    "inverse-surface": "#283044",
                    "surface-container": "#eaedff",
                    "on-background": "#131b2e",
                    "on-tertiary-container": "#fffbff",
                    "inverse-primary": "#adc6ff",
                    "primary-container": "#2170e4",
                    "surface-container-high": "#e2e7ff",
                    "outline-variant": "#c2c6d6",
                    "primary-fixed": "#d8e2ff",
                    "on-tertiary-fixed": "#311400",
                    "primary-fixed-dim": "#adc6ff",
                    "surface-tint": "#005ac2",
                    "on-error-container": "#93000a",
                    "on-secondary": "#ffffff",
                    "tertiary-fixed": "#ffdcc6",
                    "background": "#faf8ff",
                    "surface-container-lowest": "#ffffff",
                    "on-surface": "#131b2e",
                    "surface-container-highest": "#dae2fd",
                    "on-secondary-container": "#405682",
                    "secondary-fixed-dim": "#b1c6f9",
                    "secondary": "#495e8a"
                }
            },
            borderRadius: {
              lg: "var(--radius)",
              md: "calc(var(--radius) - 2px)",
              sm: "calc(var(--radius) - 4px)",
            },
        },
    },
    plugins: [
        require("tailwindcss-animate"),
        require("@tailwindcss/typography"),
    ],
};
export default config;
