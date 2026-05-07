import { describe, it, expect, beforeEach, afterEach } from "vitest";
import {
  THEMES,
  DEFAULT_THEME,
  contrastRatio,
  getStoredTheme,
  setStoredTheme,
  isThemeId,
  type ThemeId,
} from "./themes";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const THEME_IDS = Object.keys(THEMES) as ThemeId[];

const REQUIRED_TOKENS: Array<keyof (typeof THEMES)[typeof DEFAULT_THEME]["tokens"]> =
  [
    "bg",
    "bgElev",
    "fg",
    "prompt",
    "promptDim",
    "accent",
    "accent2",
    "warn",
    "danger",
    "muted",
    "grid",
    "selection",
    "cursor",
  ];

// ---------------------------------------------------------------------------
// localStorage mock
// ---------------------------------------------------------------------------

function makeMockStorage(): Storage {
  const store: Record<string, string> = {};
  return {
    getItem: (k: string) => store[k] ?? null,
    setItem: (k: string, v: string) => { store[k] = v; },
    removeItem: (k: string) => { delete store[k]; },
    clear: () => { for (const k in store) delete store[k]; },
    get length() { return Object.keys(store).length; },
    key: (i: number) => Object.keys(store)[i] ?? null,
  };
}

let mockStorage: Storage;

beforeEach(() => {
  mockStorage = makeMockStorage();
  // Stub globalThis.localStorage in test environment.
  (globalThis as unknown as { localStorage: Storage }).localStorage =
    mockStorage;
});

afterEach(() => {
  delete (globalThis as unknown as { localStorage?: Storage }).localStorage;
});

// ---------------------------------------------------------------------------
// Happy path: token completeness
// ---------------------------------------------------------------------------

describe("THEMES registry", () => {
  it("has all four themes", () => {
    expect(THEME_IDS).toHaveLength(4);
    expect(THEME_IDS).toContain("default");
    expect(THEME_IDS).toContain("gruvbox-dark");
    expect(THEME_IDS).toContain("tokyo-night");
    expect(THEME_IDS).toContain("catppuccin-mocha");
  });

  it.each(THEME_IDS)("theme '%s' has all required token keys", (id) => {
    const theme = THEMES[id];
    for (const key of REQUIRED_TOKENS) {
      expect(theme.tokens[key], `${id}.tokens.${key}`).toBeDefined();
      expect(theme.tokens[key], `${id}.tokens.${key} is non-empty`).not.toBe(
        ""
      );
    }
  });

  it.each(THEME_IDS)("theme '%s' has a crt block", (id) => {
    const { crt } = THEMES[id];
    expect(crt.enabled === 0 || crt.enabled === 1).toBe(true);
    expect(typeof crt.scanlineOpacity).toBe("number");
    expect(typeof crt.glowStrength).toBe("number");
  });
});

// ---------------------------------------------------------------------------
// Happy path: contrast ratios (WCAG AA)
// ---------------------------------------------------------------------------

describe("contrastRatio", () => {
  it.each(THEME_IDS)(
    "theme '%s': bg-fg contrast >= 4.5 (WCAG AA body text)",
    (id) => {
      const { bg, fg } = THEMES[id].tokens;
      const ratio = contrastRatio(bg, fg);
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    }
  );

  it.each(THEME_IDS)(
    "theme '%s': bg-muted contrast >= 3 (WCAG AA large/UI)",
    (id) => {
      const { bg, muted } = THEMES[id].tokens;
      const ratio = contrastRatio(bg, muted);
      expect(ratio).toBeGreaterThanOrEqual(3);
    }
  );

  it("returns 1 for identical colours", () => {
    expect(contrastRatio("#ffffff", "#ffffff")).toBeCloseTo(1, 5);
  });

  it("returns 21 for black vs white", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 0);
  });

  it("handles shorthand #rgb notation", () => {
    // #fff === #ffffff, #000 === #000000
    expect(contrastRatio("#000", "#fff")).toBeCloseTo(21, 0);
  });

  it("is symmetric (order of arguments does not matter)", () => {
    const a = contrastRatio("#0d1117", "#d1d5db");
    const b = contrastRatio("#d1d5db", "#0d1117");
    expect(a).toBeCloseTo(b, 10);
  });
});

// ---------------------------------------------------------------------------
// Edge cases: storage
// ---------------------------------------------------------------------------

describe("getStoredTheme / setStoredTheme", () => {
  it("returns 'default' when localStorage is empty", () => {
    expect(getStoredTheme()).toBe("default");
  });

  it("returns 'default' when localStorage contains an unknown id", () => {
    mockStorage.setItem("daniel-cv:theme", JSON.stringify("totally-unknown"));
    expect(getStoredTheme()).toBe("default");
  });

  it("returns 'default' for a malformed JSON value", () => {
    mockStorage.setItem("daniel-cv:theme", "not-json{{{");
    expect(getStoredTheme()).toBe("default");
  });

  it("round-trips: setStoredTheme then getStoredTheme", () => {
    setStoredTheme("gruvbox-dark");
    expect(getStoredTheme()).toBe("gruvbox-dark");
  });

  it("round-trips 'default' explicitly", () => {
    setStoredTheme("default");
    expect(getStoredTheme()).toBe("default");
  });

  it.each(["gruvbox-dark", "tokyo-night", "catppuccin-mocha"] as ThemeId[])(
    "round-trips theme '%s'",
    (id) => {
      setStoredTheme(id);
      expect(getStoredTheme()).toBe(id);
    }
  );
});

// ---------------------------------------------------------------------------
// isThemeId guard
// ---------------------------------------------------------------------------

describe("isThemeId", () => {
  it("accepts all valid theme ids", () => {
    for (const id of THEME_IDS) {
      expect(isThemeId(id)).toBe(true);
    }
  });

  it("rejects unknown strings", () => {
    expect(isThemeId("solarized")).toBe(false);
    expect(isThemeId("")).toBe(false);
  });

  it("rejects non-strings", () => {
    expect(isThemeId(null)).toBe(false);
    expect(isThemeId(undefined)).toBe(false);
    expect(isThemeId(42)).toBe(false);
  });
});
