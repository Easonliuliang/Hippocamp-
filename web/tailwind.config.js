const tokens = require("./assets/design/figma.tokens.json");

const palette = tokens.colors ?? {};
const typography = tokens.typography ?? {};
const fontSizes = tokens.fontSizes ?? {};
const radii = tokens.radii ?? {};
const shadows = tokens.shadows ?? {};
const spacing = tokens.spacing ?? {};
const themeDark = (tokens.colors ?? {}).theme?.dark ?? {};

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: typography.sans ?? ["'Inter'", "system-ui", "sans-serif"],
        display: typography.display ?? ["'Space Grotesk'", "Inter", "system-ui", "sans-serif"],
        mono: typography.mono ?? ["'JetBrains Mono'", "monospace"]
      },
      fontSize: {
        xs: fontSizes["12"] ?? "0.75rem",
        sm: fontSizes["14"] ?? "0.875rem",
        base: fontSizes["16"] ?? "1rem",
        lg: fontSizes["20"] ?? "1.25rem",
        xl: fontSizes["24"] ?? "1.5rem",
        "2xl": fontSizes["32"] ?? "2rem"
      },
      colors: {
        bg: {
          base: palette.background?.base ?? themeDark.background ?? "#05080C",
          soft: palette.background?.soft ?? "#0C1423",
          glass: palette.background?.glass ?? "color-mix(in oklab, oklch(0.145 0 0) 65%, transparent)",
          panel: palette.background?.panel ?? "color-mix(in oklab, oklch(0.205 0 0) 72%, transparent)",
          glowRed:
            palette.background?.["glow-red"] ??
            "color-mix(in oklab, oklch(0.396 0.141 25.723) 38%, transparent)",
          glowCyan:
            palette.background?.["glow-cyan"] ??
            "color-mix(in oklab, oklch(0.488 0.243 264.376) 42%, transparent)"
        },
        surface: {
          card: palette.surface?.card ?? "oklch(0.145 0 0)",
          cardStrong: palette.surface?.["card-strong"] ?? "oklch(0.205 0 0)",
          stroke: palette.surface?.stroke ?? "oklch(0.269 0 0)",
          strokeStrong: palette.surface?.["stroke-strong"] ?? "oklch(0.439 0 0)"
        },
        text: {
          primary: palette.text?.primary ?? themeDark.foreground ?? "#EDF4FF",
          secondary:
            palette.text?.secondary ?? themeDark.secondaryForeground ?? "#A9BBD7",
          muted: palette.text?.muted ?? themeDark.mutedForeground ?? "#7588A7",
          brand: palette.text?.brand ?? (palette.brand ?? {}).primary ?? "#3E8BFF",
          danger: palette.text?.danger ?? themeDark.destructive ?? "#FF4D5E"
        },
        brand: {
          primary: palette.brand?.primary ?? themeDark.primary ?? "#3E8BFF",
          strong:
            palette.brand?.["primary-strong"] ??
            tokens.colors?.brand?.["primary-strong"] ??
            "#2F6BE9",
          soft:
            palette.brand?.["primary-soft"] ??
            tokens.colors?.brand?.["primary-soft"] ??
            "color-mix(in oklab, #3E8BFF 20%, transparent)",
          magenta: palette.brand?.["accent-magenta"] ?? "#EA3E83",
          lime: palette.brand?.["accent-lime"] ?? "#A5FF78"
        },
        night: {
          base: themeDark.background ?? "#05080C",
          card: themeDark.card ?? "#070B13",
          elevated: palette.background?.soft ?? "#0C1423",
          border: themeDark.border ?? "#1B2432"
        },
        accent: {
          primary: themeDark.primary ?? "#3E8BFF",
          strong:
            palette.brand?.["primary-strong"] ??
            tokens.colors?.brand?.["primary-strong"] ??
            "#2F6BE9",
          soft:
            palette.brand?.["primary-soft"] ??
            tokens.colors?.brand?.["primary-soft"] ??
            "#112440",
          glow:
            palette.theme?.dark?.secondaryForeground ??
            tokens.colors?.sidebar?.["accent-foreground"] ??
            "#54A7FF"
        },
        neutral: {
          800: "#0C1423",
          700: "#101826",
          600: "#162132"
        }
      },
      spacing: {
        ...spacing,
        4: spacing["4"] ?? "0.25rem",
        8: spacing["8"] ?? "0.5rem",
        12: spacing["12"] ?? "0.75rem",
        16: spacing["16"] ?? "1rem",
        24: spacing["24"] ?? "1.5rem",
        32: spacing["32"] ?? "2rem",
        40: spacing["40"] ?? "2.5rem",
        48: spacing["48"] ?? "3rem"
      },
      borderRadius: {
        ...radii,
        sm: radii.sm ?? "0.5rem",
        md: radii.md ?? "0.75rem",
        lg: radii.lg ?? "1rem",
        pill: radii.pill ?? "999px"
      },
      boxShadow: {
        ...shadows,
        panel: shadows.panel ?? "0 24px 48px rgba(0, 0, 0, 0.45)",
        glowBlue: shadows["glow-blue"] ?? "0 0 40px rgba(0, 217, 255, 0.35)",
        glowMagenta: shadows["glow-magenta"] ?? "0 0 36px rgba(255, 95, 229, 0.32)"
      },
      backgroundImage: {
        "grid-glow":
          "radial-gradient(circle at 20% 20%, rgba(75,210,255,0.12), transparent 45%), radial-gradient(circle at 80% 10%, rgba(255,118,225,0.12), transparent 40%), radial-gradient(circle at 50% 80%, rgba(157,255,106,0.08), transparent 55%)"
      }
    }
  },
  plugins: []
};
