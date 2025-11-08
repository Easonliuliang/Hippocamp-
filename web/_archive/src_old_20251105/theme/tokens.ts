import rawTokens from "../../assets/design/figma.tokens.json";

const defaultTokens = {
  colors: {
    background: {
      base: "#080B10",
      soft: "#111417",
      glass: "rgba(25,25,25,0.18)",
      panel: "rgba(25,25,25,0.24)",
      glowRed: "rgba(239,68,68,0.12)",
      glowCyan: "rgba(0,217,255,0.14)"
    },
    surface: {
      card: "rgba(25,25,25,0.65)",
      cardStrong: "rgba(25,25,25,0.9)",
      stroke: "rgba(255,255,255,0.08)",
      strokeStrong: "rgba(255,255,255,0.15)"
    },
    text: {
      primary: "rgba(255,255,255,0.92)",
      secondary: "rgba(255,255,255,0.64)",
      muted: "rgba(255,255,255,0.45)",
      brand: "#00D9FF",
      danger: "#FF4D67"
    },
    brand: {
      primary: "#00D9FF",
      strong: "#00B9E0",
      soft: "rgba(0,217,255,0.18)",
      magenta: "#FF5FE5",
      lime: "#7DFFAE"
    }
  },
  typography: {
    sans: ["'Inter'", "system-ui", "sans-serif"],
    display: ["'Space Grotesk'", "'Inter'", "system-ui", "sans-serif"],
    mono: ["'JetBrains Mono'", "ui-monospace", "SFMono-Regular"]
  },
  fontSizes: {
    xs: "0.75rem",
    sm: "0.875rem",
    base: "1rem",
    lg: "1.25rem",
    xl: "1.5rem",
    "2xl": "2rem"
  },
  radii: {
    sm: "0.5rem",
    md: "0.75rem",
    lg: "1rem",
    pill: "999px"
  },
  shadows: {
    panel: "0 24px 48px rgba(0, 0, 0, 0.45)",
    glowBlue: "0 0 40px rgba(0, 217, 255, 0.35)",
    glowMagenta: "0 0 36px rgba(255, 95, 229, 0.32)"
  },
  layout: {
    sidebarWidth: "320px",
    rightPanelWidth: "384px",
    contentMaxWidth: "1024px",
    gutter: "2rem"
  }
};

const mergedTokens = {
  colors: {
    background: {
      base: rawTokens.colors?.background?.base ?? defaultTokens.colors.background.base,
      soft: rawTokens.colors?.background?.soft ?? defaultTokens.colors.background.soft,
      glass: rawTokens.colors?.background?.glass ?? defaultTokens.colors.background.glass,
      panel: rawTokens.colors?.background?.panel ?? defaultTokens.colors.background.panel,
      glowRed: rawTokens.colors?.background?.["glow-red"] ?? defaultTokens.colors.background.glowRed,
      glowCyan: rawTokens.colors?.background?.["glow-cyan"] ?? defaultTokens.colors.background.glowCyan
    },
    surface: {
      card: rawTokens.colors?.surface?.card ?? defaultTokens.colors.surface.card,
      cardStrong: rawTokens.colors?.surface?.["card-strong"] ?? defaultTokens.colors.surface.cardStrong,
      stroke: rawTokens.colors?.surface?.stroke ?? defaultTokens.colors.surface.stroke,
      strokeStrong:
        rawTokens.colors?.surface?.["stroke-strong"] ?? defaultTokens.colors.surface.strokeStrong
    },
    text: {
      primary: rawTokens.colors?.text?.primary ?? defaultTokens.colors.text.primary,
      secondary: rawTokens.colors?.text?.secondary ?? defaultTokens.colors.text.secondary,
      muted: rawTokens.colors?.text?.muted ?? defaultTokens.colors.text.muted,
      brand: rawTokens.colors?.text?.brand ?? defaultTokens.colors.text.brand,
      danger: rawTokens.colors?.text?.danger ?? defaultTokens.colors.text.danger
    },
    brand: {
      primary: rawTokens.colors?.brand?.primary ?? defaultTokens.colors.brand.primary,
      strong: rawTokens.colors?.brand?.["primary-strong"] ?? defaultTokens.colors.brand.strong,
      soft: rawTokens.colors?.brand?.["primary-soft"] ?? defaultTokens.colors.brand.soft,
      magenta: rawTokens.colors?.brand?.["accent-magenta"] ?? defaultTokens.colors.brand.magenta,
      lime: rawTokens.colors?.brand?.["accent-lime"] ?? defaultTokens.colors.brand.lime
    }
  },
  typography: {
    sans: rawTokens.typography?.sans ?? defaultTokens.typography.sans,
    display: rawTokens.typography?.display ?? defaultTokens.typography.display,
    mono: rawTokens.typography?.mono ?? defaultTokens.typography.mono
  },
  fontSizes: {
    xs: rawTokens.fontSizes?.["12"] ?? defaultTokens.fontSizes.xs,
    sm: rawTokens.fontSizes?.["14"] ?? defaultTokens.fontSizes.sm,
    base: rawTokens.fontSizes?.["16"] ?? defaultTokens.fontSizes.base,
    lg: rawTokens.fontSizes?.["20"] ?? defaultTokens.fontSizes.lg,
    xl: rawTokens.fontSizes?.["24"] ?? defaultTokens.fontSizes.xl,
    "2xl": rawTokens.fontSizes?.["32"] ?? defaultTokens.fontSizes["2xl"]
  },
  radii: {
    sm: rawTokens.radii?.sm ?? defaultTokens.radii.sm,
    md: rawTokens.radii?.md ?? defaultTokens.radii.md,
    lg: rawTokens.radii?.lg ?? defaultTokens.radii.lg,
    pill: rawTokens.radii?.pill ?? defaultTokens.radii.pill
  },
  shadows: {
    panel: rawTokens.shadows?.panel ?? defaultTokens.shadows.panel,
    glowBlue: rawTokens.shadows?.["glow-blue"] ?? defaultTokens.shadows.glowBlue,
    glowMagenta: rawTokens.shadows?.["glow-magenta"] ?? defaultTokens.shadows.glowMagenta
  },
  layout: {
    sidebarWidth: rawTokens.spacing?.["64"] ?? defaultTokens.layout.sidebarWidth,
    rightPanelWidth: rawTokens.spacing?.["76"] ?? defaultTokens.layout.rightPanelWidth,
    contentMaxWidth: defaultTokens.layout.contentMaxWidth,
    gutter: rawTokens.spacing?.["32"] ?? defaultTokens.layout.gutter
  }
};

export const colors = mergedTokens.colors;
export const typography = mergedTokens.typography;
export const fontSizes = mergedTokens.fontSizes;
export const radii = mergedTokens.radii;
export const shadows = mergedTokens.shadows;
export const layout = mergedTokens.layout;
