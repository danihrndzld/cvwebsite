import {
  DEFAULT_THEME,
  getStoredTheme,
  isThemeId,
  type ThemeId,
} from "./themes";
import { items as navItems, findItemIndex } from "./nav";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Sequence prefix expires after this many ms (e.g. `gg`). */
export const PREFIX_MS = 700;

/** Flash messages auto-dismiss after this many ms. */
export const FLASH_MS = 3000;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type Mode = "NORMAL" | "COMMAND" | "SEARCH" | "HELP";

export type Focus = "sidebar" | "content";

export type Flash = {
  kind: "warn" | "info";
  text: string;
  expiresAt: number;
};

export type State = {
  mode: Mode;
  buffer: string;
  focus: Focus;
  navStack: string[];
  sidebar: { expanded: Set<string>; cursor: number };
  theme: ThemeId;
  flash: Flash | null;
  prefersReducedMotion: boolean;
  pendingPrefix: string;
  pendingPrefixAt: number;
  /** Selected hit index for the SEARCH overlay. Clamped at render time. */
  searchCursor: number;
};

export type Action =
  | { type: "MOVE_CURSOR"; delta: number }
  | { type: "MOVE_CURSOR_TO"; index: number }
  | { type: "FOCUS"; target: Focus }
  | { type: "OPEN_MODE"; mode: Exclude<Mode, "NORMAL"> }
  | { type: "CLOSE_MODE" }
  | { type: "BUFFER_INPUT"; ch: string }
  | { type: "BUFFER_BACKSPACE" }
  | { type: "BUFFER_SET"; text: string }
  | { type: "EXEC" }
  | { type: "DRILL_IN"; id: string }
  | { type: "DRILL_OUT" }
  | { type: "OPEN_SECTION"; id: string }
  | { type: "SET_THEME"; id: ThemeId }
  | { type: "FLASH"; kind: "warn" | "info"; text: string; now: number }
  | { type: "TICK_FLASH_EXPIRE"; now: number }
  | { type: "REDRAW" }
  | { type: "SET_PREFIX"; ch: string; now: number }
  | { type: "CLEAR_PREFIX" }
  | { type: "SET_REDUCED_MOTION"; value: boolean }
  | { type: "SEARCH_SELECT"; delta: number };

// ---------------------------------------------------------------------------
// Initial state
// ---------------------------------------------------------------------------

/**
 * Returns a fresh initial state. Safe to call from a `useReducer` lazy
 * initialiser. SSR-safe: `getStoredTheme` returns `default` outside the
 * browser, and `prefersReducedMotion` defaults to `false` (overridden client-
 * side at mount).
 */
export function getInitialState(): State {
  return {
    mode: "NORMAL",
    buffer: "",
    focus: "sidebar",
    navStack: [],
    sidebar: { expanded: new Set<string>(), cursor: 0 },
    theme: getStoredTheme(),
    flash: null,
    prefersReducedMotion: false,
    pendingPrefix: "",
    pendingPrefixAt: 0,
    searchCursor: 0,
  };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Number of selectable sidebar items the cursor is bounded by. */
function sidebarItemCount(): number {
  return navItems.length;
}

function clamp(n: number, lo: number, hi: number): number {
  if (n < lo) return lo;
  if (n > hi) return hi;
  return n;
}

// ---------------------------------------------------------------------------
// Reducer (pure: no I/O, no Date.now)
// ---------------------------------------------------------------------------

export function modeReducer(state: State, action: Action): State {
  switch (action.type) {
    case "MOVE_CURSOR": {
      const max = Math.max(0, sidebarItemCount() - 1);
      const cur = state.sidebar.cursor;
      const next =
        action.delta === Number.POSITIVE_INFINITY
          ? max
          : action.delta === Number.NEGATIVE_INFINITY
            ? 0
            : clamp(cur + action.delta, 0, max);
      if (next === cur) return state;
      return {
        ...state,
        sidebar: { ...state.sidebar, cursor: next },
      };
    }

    case "MOVE_CURSOR_TO": {
      const max = Math.max(0, sidebarItemCount() - 1);
      const next = clamp(action.index, 0, max);
      if (next === state.sidebar.cursor) return state;
      return {
        ...state,
        sidebar: { ...state.sidebar, cursor: next },
      };
    }

    case "FOCUS": {
      if (state.focus === action.target) return state;
      return { ...state, focus: action.target };
    }

    case "OPEN_MODE": {
      // Idempotent for HELP; clears buffer when opening COMMAND/SEARCH.
      if (state.mode === action.mode) return state;
      return {
        ...state,
        mode: action.mode,
        buffer: action.mode === "HELP" ? state.buffer : "",
        searchCursor: action.mode === "SEARCH" ? 0 : state.searchCursor,
      };
    }

    case "CLOSE_MODE": {
      return {
        ...state,
        mode: "NORMAL",
        buffer: "",
        pendingPrefix: "",
        pendingPrefixAt: 0,
        searchCursor: 0,
      };
    }

    case "BUFFER_INPUT": {
      if (state.mode !== "COMMAND" && state.mode !== "SEARCH") return state;
      return { ...state, buffer: state.buffer + action.ch };
    }

    case "BUFFER_BACKSPACE": {
      if (state.mode !== "COMMAND" && state.mode !== "SEARCH") return state;
      if (state.buffer.length === 0) return state;
      return { ...state, buffer: state.buffer.slice(0, -1) };
    }

    case "BUFFER_SET": {
      if (state.mode !== "COMMAND" && state.mode !== "SEARCH") return state;
      if (state.buffer === action.text) return state;
      return { ...state, buffer: action.text };
    }

    case "EXEC": {
      // Placeholder. The actual command execution is composed by
      // higher-level dispatch in U5/U6 (FLASH, OPEN_SECTION, SET_THEME, …).
      return state;
    }

    case "DRILL_IN": {
      return { ...state, navStack: [...state.navStack, action.id] };
    }

    case "DRILL_OUT": {
      if (state.navStack.length === 0) return state;
      return { ...state, navStack: state.navStack.slice(0, -1) };
    }

    case "OPEN_SECTION": {
      const idx = findItemIndex(action.id);
      if (idx === -1) return state;
      const navStackUnchanged =
        state.navStack.length === 1 && state.navStack[0] === action.id;
      const cursorUnchanged = state.sidebar.cursor === idx;
      const focusUnchanged = state.focus === "content";
      if (navStackUnchanged && cursorUnchanged && focusUnchanged) return state;
      return {
        ...state,
        navStack: [action.id],
        focus: "content",
        sidebar: { ...state.sidebar, cursor: idx },
      };
    }

    case "SET_THEME": {
      if (!isThemeId(action.id)) return state;
      if (state.theme === action.id) return state;
      return { ...state, theme: action.id };
    }

    case "FLASH": {
      return {
        ...state,
        flash: {
          kind: action.kind,
          text: action.text,
          expiresAt: action.now + FLASH_MS,
        },
      };
    }

    case "TICK_FLASH_EXPIRE": {
      if (state.flash === null) return state;
      if (action.now < state.flash.expiresAt) return state;
      return { ...state, flash: null };
    }

    case "REDRAW": {
      return state;
    }

    case "SET_PREFIX": {
      return {
        ...state,
        pendingPrefix: action.ch,
        pendingPrefixAt: action.now,
      };
    }

    case "CLEAR_PREFIX": {
      if (state.pendingPrefix === "" && state.pendingPrefixAt === 0)
        return state;
      return { ...state, pendingPrefix: "", pendingPrefixAt: 0 };
    }

    case "SET_REDUCED_MOTION": {
      if (state.prefersReducedMotion === action.value) return state;
      return { ...state, prefersReducedMotion: action.value };
    }

    case "SEARCH_SELECT": {
      // Clamp at 0 (min). Renderer wraps/clamps at max based on hit count.
      const next = Math.max(0, state.searchCursor + action.delta);
      if (next === state.searchCursor) return state;
      return { ...state, searchCursor: next };
    }

    default: {
      return state;
    }
  }
}

// Re-export DEFAULT_THEME so callers don't need a separate import for
// the common case of resetting theme.
export { DEFAULT_THEME };
