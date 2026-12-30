import type { Config } from "tailwindcss";

const SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;

// Builds a Tailwind colour scale backed by CSS variables, so classes such as
// `bg-accent-500/20` keep working with opacity modifiers.
function scale(name: string) {
  const out: Record<string, string> = {
    DEFAULT: `rgb(var(--${name}) / <alpha-value>)`,
  };
  for (const shade of SHADES) {
    out[shade] = `rgb(var(--${name}-${shade}) / <alpha-value>)`;
  }
  return out;
}

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  darkMode: "class",
  theme: {
    extend: {
      screens: {
        tall: { raw: "(min-width: 1024px) and (min-height: 740px)" },
      },
      colors: {
        // "Indigo Sky" palette (#2A1FE0 #6A3FD0 #B4A7F5 #A3BEFA #BFD4FA; was teal #264653 #2a9d8f #e9c46a #f4a261 #e76f51, before that Midnight Developer). Values live as RGB triplets in
        // src/app/globals.css so one file controls the whole theme.
        accent: scale("accent"),
        accent2: scale("accent2"),
        gray: scale("gray"),
        midnight: {
          bg: "rgb(var(--color-bg) / <alpha-value>)",
          surface: "rgb(var(--color-surface) / <alpha-value>)",
          text: "rgb(var(--color-text) / <alpha-value>)",
          muted: "rgb(var(--color-text-muted) / <alpha-value>)",
        },
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "monospace"],
      },
      maxWidth: {
        content: "960px",
      },
      animation: {
        "fade-in": "fadeIn 0.6s ease-out forwards",
        "slide-up": "slideUp 0.6s ease-out forwards",
        "marquee": "marquee 25s linear infinite",
        "blink": "blink 1s step-end infinite",
      },
      keyframes: {
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        slideUp: {
          from: { opacity: "0", transform: "translateY(16px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        blink: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
