import rawTokens from "../../assets/design/figma.tokens.json";

const defaultTokens = {
  colors: {
    background: {
      base: "oklch(0.145 0 0)",
      soft: "oklch(0.205 0 0)",
      glass: "color-mix(in oklab, oklch(0.145 0 0) 65%, transparent)",
      panel: "color-mix(in oklab, oklch(0.205 0 0) 72%, transparent)",
      glowRed: "color-mix(in oklab, oklch(0.396 0.141 25.723) 38%, transparent)",
      glowCyan: "color-mix(in oklab, oklch(0.488 0.243 264.376) 42%, transparent)"
    },
    surface: {
      card: "oklch(0.145 0 0)",
      cardStrong: "oklch(0.205 0 0)",
      stroke: "oklch(0.269 0 0)",
      strokeStrong: "oklch(0.439 0 0)"
    },
    text: {
      primary: "oklch(0.985 0 0)",
      secondary: "oklch(0.708 0 0)",
      muted: "oklch(0.556 0 0)",
      brand: "oklch(0.488 0.243 264.376)",
      danger: "oklch(0.637 0.237 25.331)"
    },
    brand: {
      primary: "oklch(0.488 0.243 264.376)",
      strong: "color-mix(in oklab, oklch(0.488 0.243 264.376) 70%, oklch(0.985 0 0) 30%)",
      soft: "color-mix(in oklab, oklch(0.488 0.243 264.376) 20%, transparent)",
      magenta: "oklch(0.627 0.265 303.9)",
      lime: "oklch(0.645 0.246 16.439)"
    },
    sidebar: {
      background: "oklch(0.205 0 0)",
      foreground: "oklch(0.985 0 0)",
      primary: "oklch(0.488 0.243 264.376)",
      primaryForeground: "oklch(0.985 0 0)",
      accent: "oklch(0.269 0 0)",
      accentForeground: "oklch(0.985 0 0)",
      border: "oklch(0.269 0 0)",
      ring: "oklch(0.439 0 0)"
    },
    charts: {
      one: "oklch(0.488 0.243 264.376)",
      two: "oklch(0.696 0.17 162.48)",
      three: "oklch(0.769 0.188 70.08)",
      four: "oklch(0.627 0.265 303.9)",
      five: "oklch(0.645 0.246 16.439)"
    },
    theme: {
      light: {
        background: "oklch(1 0 0)",
        foreground: "oklch(0.145 0 0)",
        card: "oklch(1 0 0)",
        cardForeground: "oklch(0.145 0 0)",
        popover: "oklch(1 0 0)",
        popoverForeground: "oklch(0.145 0 0)",
        primary: "oklch(0.205 0 0)",
        primaryForeground: "oklch(0.985 0 0)",
        secondary: "oklch(0.97 0 0)",
        secondaryForeground: "oklch(0.205 0 0)",
        muted: "oklch(0.97 0 0)",
        mutedForeground: "oklch(0.556 0 0)",
        accent: "oklch(0.97 0 0)",
        accentForeground: "oklch(0.205 0 0)",
        destructive: "oklch(0.577 0.245 27.325)",
        destructiveForeground: "oklch(0.577 0.245 27.325)",
        border: "oklch(0.922 0 0)",
        input: "oklch(0.922 0 0)",
        ring: "oklch(0.708 0 0)"
      },
      dark: {
        background: "oklch(0.145 0 0)",
        foreground: "oklch(0.985 0 0)",
        card: "oklch(0.145 0 0)",
        cardForeground: "oklch(0.985 0 0)",
        popover: "oklch(0.145 0 0)",
        popoverForeground: "oklch(0.985 0 0)",
        primary: "oklch(0.985 0 0)",
        primaryForeground: "oklch(0.205 0 0)",
        secondary: "oklch(0.269 0 0)",
        secondaryForeground: "oklch(0.985 0 0)",
        muted: "oklch(0.269 0 0)",
        mutedForeground: "oklch(0.708 0 0)",
        accent: "oklch(0.269 0 0)",
        accentForeground: "oklch(0.985 0 0)",
        destructive: "oklch(0.396 0.141 25.723)",
        destructiveForeground: "oklch(0.637 0.237 25.331)",
        border: "oklch(0.269 0 0)",
        input: "oklch(0.269 0 0)",
        ring: "oklch(0.439 0 0)"
      }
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

const rawBackground = (rawTokens.colors as Record<string, unknown> | undefined)?.background as
  | Record<string, string>
  | undefined;

const mergedTokens = {
  colors: {
    background: {
      base: rawBackground?.base ?? defaultTokens.colors.background.base,
      soft: rawBackground?.soft ?? defaultTokens.colors.background.soft,
      glass: rawBackground?.glass ?? defaultTokens.colors.background.glass,
      panel: rawBackground?.panel ?? defaultTokens.colors.background.panel,
      glowRed: rawBackground?.["glow-red"] ?? defaultTokens.colors.background.glowRed,
      glowCyan: rawBackground?.["glow-cyan"] ?? defaultTokens.colors.background.glowCyan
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
    },
    sidebar: {
      background: rawTokens.colors?.sidebar?.background ?? defaultTokens.colors.sidebar.background,
      foreground: rawTokens.colors?.sidebar?.foreground ?? defaultTokens.colors.sidebar.foreground,
      primary: rawTokens.colors?.sidebar?.primary ?? defaultTokens.colors.sidebar.primary,
      primaryForeground:
        rawTokens.colors?.sidebar?.["primary-foreground"] ??
        defaultTokens.colors.sidebar.primaryForeground,
      accent: rawTokens.colors?.sidebar?.accent ?? defaultTokens.colors.sidebar.accent,
      accentForeground:
        rawTokens.colors?.sidebar?.["accent-foreground"] ??
        defaultTokens.colors.sidebar.accentForeground,
      border: rawTokens.colors?.sidebar?.border ?? defaultTokens.colors.sidebar.border,
      ring: rawTokens.colors?.sidebar?.ring ?? defaultTokens.colors.sidebar.ring
    },
    charts: {
      one: rawTokens.colors?.charts?.["1"] ?? defaultTokens.colors.charts.one,
      two: rawTokens.colors?.charts?.["2"] ?? defaultTokens.colors.charts.two,
      three: rawTokens.colors?.charts?.["3"] ?? defaultTokens.colors.charts.three,
      four: rawTokens.colors?.charts?.["4"] ?? defaultTokens.colors.charts.four,
      five: rawTokens.colors?.charts?.["5"] ?? defaultTokens.colors.charts.five
    },
    theme: defaultTokens.colors.theme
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
    sidebarWidth:
      (rawTokens.spacing as Record<string, string> | undefined)?.["64"] ??
      defaultTokens.layout.sidebarWidth,
    rightPanelWidth:
      (rawTokens.spacing as Record<string, string> | undefined)?.["76"] ??
      defaultTokens.layout.rightPanelWidth,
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
