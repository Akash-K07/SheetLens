/** @type {import('tailwindcss').Config} */
import tailwindcssAnimate from 'tailwindcss-animate'

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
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
        "surface-dim": "#d9dadb",
        "on-surface": "#191c1d",
        "error-container": "#ffdad6",
        "surface-container-low": "#f3f4f5",
        "surface-tint": "#0053db",
        "surface-container-lowest": "#ffffff",
        "surface-bright": "#f8f9fa",
        "secondary-container": "#d5e0f8",
        "surface-container-highest": "#e1e3e4",
        "outline": "#737686",
        "surface-container": "#edeeef",
        "on-background": "#191c1d",
        "surface-variant": "#e1e3e4",
        "surface": "#f8f9fa",
        "outline-variant": "#c3c6d7",
        "surface-container-high": "#e7e8e9",
        "tertiary": "#46566c",
        "on-surface-variant": "#434655"
      },
      borderRadius: {
        "DEFAULT": "0.25rem",
        "lg": "var(--radius)",
        "md": "calc(var(--radius) - 2px)",
        "sm": "calc(var(--radius) - 4px)",
        "xl": "0.75rem",
        "2xl": "1rem",
        "full": "9999px"
      },
      spacing: {
        "margin-mobile": "16px",
        "stack-sm": "8px",
        "stack-md": "16px",
        "gutter": "24px",
        "container-max": "1440px",
        "margin-desktop": "40px",
        "unit": "4px",
        "stack-lg": "32px"
      },
      fontFamily: {
        "geomini": ["Geomini", "sans-serif"],
        "lato": ["Lato", "sans-serif"],
        "ptsans": ["PT Sans", "sans-serif"],
        "inter": ["Inter", "sans-serif"],
        "headline-md": ["Geomini", "Inter", "sans-serif"],
        "headline-lg": ["Geomini", "Inter", "sans-serif"],
        "display-lg": ["Geomini", "Inter", "sans-serif"],
        "label-md": ["Lato", "PT Sans", "sans-serif"],
        "body-lg": ["Lato", "PT Sans", "sans-serif"],
        "body-md": ["Lato", "PT Sans", "sans-serif"],
        "mono-data": ["PT Sans", "monospace"]
      },
      fontSize: {
        "headline-md": ["24px", { "lineHeight": "1.3", "fontWeight": "600" }],
        "headline-lg": ["32px", { "lineHeight": "1.2", "letterSpacing": "-0.01em", "fontWeight": "600" }],
        "label-md": ["12px", { "lineHeight": "1", "letterSpacing": "0.05em", "fontWeight": "500" }],
        "display-lg": ["48px", { "lineHeight": "1.1", "letterSpacing": "-0.02em", "fontWeight": "700" }],
        "body-lg": ["16px", { "lineHeight": "1.6", "fontWeight": "400" }],
        "headline-lg-mobile": ["24px", { "lineHeight": "1.2", "fontWeight": "600" }],
        "body-md": ["14px", { "lineHeight": "1.5", "fontWeight": "400" }],
        "mono-data": ["13px", { "lineHeight": "1.4", "fontWeight": "400" }]
      }
    },
  },
  plugins: [tailwindcssAnimate],
}
