import { get, set } from "./storage";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ThemeId =
  | "default"
  | "gruvbox-dark"
  | "tokyo-night"
  | "catppuccin-mocha";

export type Theme = {
  id: ThemeId;
  tokens: {
    bg: string;
    bgElev: string;
    fg: string;
    prompt: string;
    promptDim: string;
    accent: string;
    accent2: string;
    warn: string;
    danger: string;
    muted: string;
    grid: string;
    selection: string;
    cursor: string;
  };
  crt: {
    enabled: 0 | 1;
    scanlineOpacity: number;
    glowStrength: number;
  };
};

// ---------------------------------------------------------------------------
// Theme registry
// ---------------------------------------------------------------------------

export const THEMES: Record<ThemeId, Theme> = {
  default: {
    id: "default",
    tokens: {
      bg: "#0d1117",
      bgElev: "#0a0e14",
      fg: "#d1d5db",
      prompt: "#34d399",
      promptDim: "#10b981",
      accent: "#f472b6",
      accent2: "#22d3ee",
      warn: "#fbbf24",
      danger: "#f87171",
      muted: "#6b7280",
      grid: "#1f2937",
      selection: "#f472b6",
      cursor: "#34d399",
    },
    crt: {
      enabled: 1,
      scanlineOpacity: 0.18,
      glowStrength: 1,
    },
  },

  "gruvbox-dark": {
    id: "gruvbox-dark",
    tokens: {
      bg: "#282828",
      bgElev: "#1d2021",
      fg: "#ebdbb2",
      prompt: "#b8bb26",
      promptDim: "#98971a",
      accent: "#fb4934",
      accent2: "#83a598",
      warn: "#fabd2f",
      danger: "#cc241d",
      muted: "#928374",
      grid: "#3c3836",
      selection: "#fb4934",
      cursor: "#b8bb26",
    },
    crt: {
      enabled: 0,
      scanlineOpacity: 0,
      glowStrength: 0,
    },
  },

  "tokyo-night": {
    id: "tokyo-night",
    tokens: {
      bg: "#1a1b26",
      bgElev: "#16161e",
      fg: "#c0caf5",
      prompt: "#9ece6a",
      promptDim: "#73daca",
      accent: "#bb9af7",
      accent2: "#7aa2f7",
      warn: "#e0af68",
      danger: "#f7768e",
      muted: "#6272a4", // bumped from #565f89 (2.76) to pass WCAG AA large/UI (3.0); 3.63 against bg
      grid: "#292e42",
      selection: "#bb9af7",
      cursor: "#9ece6a",
    },
    crt: {
      enabled: 0,
      scanlineOpacity: 0,
      glowStrength: 0,
    },
  },

  "catppuccin-mocha": {
    id: "catppuccin-mocha",
    tokens: {
      bg: "#1e1e2e",
      bgElev: "#181825",
      fg: "#cdd6f4",
      prompt: "#a6e3a1",
      promptDim: "#94e2d5",
      accent: "#f5c2e7",
      accent2: "#89dceb",
      warn: "#f9e2af",
      danger: "#f38ba8",
      muted: "#9399b2",
      grid: "#313244",
      selection: "#f5c2e7",
      cursor: "#a6e3a1",
    },
    crt: {
      enabled: 1,
      scanlineOpacity: 0.08,
      glowStrength: 0.6,
    },
  },
};

export const DEFAULT_THEME: ThemeId = "default";

// ---------------------------------------------------------------------------
// Guards & storage helpers
// ---------------------------------------------------------------------------

export function isThemeId(s: unknown): s is ThemeId {
  return (
    s === "default" ||
    s === "gruvbox-dark" ||
    s === "tokyo-night" ||
    s === "catppuccin-mocha"
  );
}

export function getStoredTheme(): ThemeId {
  const stored = get<unknown>("theme", DEFAULT_THEME);
  return isThemeId(stored) ? stored : DEFAULT_THEME;
}

export function setStoredTheme(id: ThemeId): void {
  set("theme", id);
}

// ---------------------------------------------------------------------------
// WCAG 2.x contrast ratio helper
// ---------------------------------------------------------------------------

/** Parse a 3- or 6-digit hex colour string into [r, g, b] in the 0-255 range. */
function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace(/^#/, "");
  if (h.length === 3) {
    return [
      parseInt(h[0] + h[0], 16),
      parseInt(h[1] + h[1], 16),
      parseInt(h[2] + h[2], 16),
    ];
  }
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

/** WCAG 2.x relative luminance for a single 8-bit channel value (0-255). */
function channelLuminance(c: number): number {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

/** WCAG 2.x relative luminance for an #rrggbb / #rgb colour string. */
function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return (
    0.2126 * channelLuminance(r) +
    0.7152 * channelLuminance(g) +
    0.0722 * channelLuminance(b)
  );
}

/**
 * WCAG 2.x contrast ratio between two hex colours.
 * Returns a value in the range [1, 21].
 * AA body text requires >= 4.5; AA large/UI requires >= 3.
 */
export function contrastRatio(hexA: string, hexB: string): number {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}
