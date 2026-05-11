import { PREFIX_MS, type Action, type Mode, type State } from "./mode";
import { THEMES, type ThemeId } from "./themes";
import { items as navItems } from "./nav";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/**
 * Subset of `KeyboardEvent` the keymap actually depends on. Decoupling from
 * the DOM event type makes the dispatcher trivial to unit-test.
 */
export type KeyEvent = {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
};

export type Binding = {
  match: (e: KeyEvent, state: State, now: number) => boolean;
  toAction: (
    e: KeyEvent,
    state: State,
    now: number,
  ) => Action | Action[] | null;
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const THEME_ORDER: ThemeId[] = Object.keys(THEMES) as ThemeId[];

function nextTheme(current: ThemeId, dir: 1 | -1): ThemeId {
  const i = THEME_ORDER.indexOf(current);
  const len = THEME_ORDER.length;
  // Fall back to first theme if current is somehow not in the registry.
  const safeI = i === -1 ? 0 : i;
  const nextI = (safeI + dir + len) % len;
  return THEME_ORDER[nextI];
}

function hasModifier(e: KeyEvent): boolean {
  return e.ctrlKey || e.metaKey || e.altKey;
}

function isPrintable(e: KeyEvent): boolean {
  // Single-character keys that aren't combined with Ctrl/Meta/Alt are
  // considered printable input. Shift is fine (shifted letters and symbols).
  return e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey;
}

function prefixFresh(state: State, now: number): boolean {
  return (
    state.pendingPrefix !== "" && now - state.pendingPrefixAt < PREFIX_MS
  );
}

// ---------------------------------------------------------------------------
// NORMAL bindings
// ---------------------------------------------------------------------------

const NORMAL: Binding[] = [
  // Ctrl/Cmd+L → REDRAW (highest priority — also handled at top-level fallthrough)
  {
    match: (e) => (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "l",
    toAction: () => ({ type: "REDRAW" }),
  },

  // gg sequence — must be checked before plain 'g'
  {
    match: (e, s, now) =>
      e.key === "g" &&
      !hasModifier(e) &&
      !e.shiftKey &&
      prefixFresh(s, now) &&
      s.pendingPrefix === "g",
    toAction: () => [
      { type: "CLEAR_PREFIX" },
      { type: "MOVE_CURSOR_TO", index: 0 },
    ],
  },

  // First g — set prefix
  {
    match: (e) => e.key === "g" && !hasModifier(e) && !e.shiftKey,
    toAction: (_e, _s, now) => ({ type: "SET_PREFIX", ch: "g", now }),
  },

  // G — go to bottom
  {
    match: (e) => e.key === "G" && !hasModifier(e),
    toAction: () => ({
      type: "MOVE_CURSOR",
      delta: Number.POSITIVE_INFINITY,
    }),
  },

  // Movement
  {
    match: (e) =>
      !hasModifier(e) && (e.key === "j" || e.key === "ArrowDown"),
    toAction: () => ({ type: "MOVE_CURSOR", delta: 1 }),
  },
  {
    match: (e) => !hasModifier(e) && (e.key === "k" || e.key === "ArrowUp"),
    toAction: () => ({ type: "MOVE_CURSOR", delta: -1 }),
  },
  {
    match: (e) =>
      !hasModifier(e) && (e.key === "h" || e.key === "ArrowLeft"),
    toAction: () => ({ type: "FOCUS", target: "sidebar" }),
  },
  {
    match: (e) =>
      !hasModifier(e) && (e.key === "l" || e.key === "ArrowRight"),
    toAction: () => ({ type: "FOCUS", target: "content" }),
  },
  {
    match: (e) => e.key === "Tab" && !hasModifier(e),
    toAction: (_e, s) => ({
      type: "FOCUS",
      target: s.focus === "sidebar" ? "content" : "sidebar",
    }),
  },

  // Mode entry
  {
    match: (e) => e.key === ":" && !hasModifier(e),
    toAction: () => ({ type: "OPEN_MODE", mode: "COMMAND" }),
  },
  {
    match: (e) => e.key === "/" && !hasModifier(e),
    toAction: () => ({ type: "OPEN_MODE", mode: "SEARCH" }),
  },
  {
    match: (e) => e.key === "?" && !hasModifier(e),
    toAction: () => ({ type: "OPEN_MODE", mode: "HELP" }),
  },

  // Drill / escape
  {
    match: (e) => e.key === "Enter" && !hasModifier(e),
    toAction: (_e, s) => {
      if (s.focus !== "sidebar") return [];
      const item = navItems[s.sidebar.cursor];
      if (!item) return [];
      return { type: "OPEN_SECTION", id: item.id };
    },
  },
  {
    match: (e) => e.key === "Escape",
    toAction: () => ({ type: "DRILL_OUT" }),
  },
  {
    match: (e) => e.key === "q" && !hasModifier(e),
    toAction: () => ({ type: "DRILL_OUT" }),
  },

  // Theme cycling
  {
    match: (e) => e.key === "t" && !hasModifier(e) && !e.shiftKey,
    toAction: (_e, s) => ({ type: "SET_THEME", id: nextTheme(s.theme, 1) }),
  },
  {
    match: (e) => e.key === "T" && !hasModifier(e),
    toAction: (_e, s) => ({ type: "SET_THEME", id: nextTheme(s.theme, -1) }),
  },
];

// ---------------------------------------------------------------------------
// COMMAND / SEARCH bindings (shared shape)
// ---------------------------------------------------------------------------

function bufferBindings(): Binding[] {
  return [
    // Ctrl+L always redraws
    {
      match: (e) => (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "l",
      toAction: () => ({ type: "REDRAW" }),
    },
    {
      match: (e) => e.key === "Escape",
      toAction: () => ({ type: "CLOSE_MODE" }),
    },
    {
      match: (e) => e.key === "Enter" && !hasModifier(e),
      toAction: () => ({ type: "EXEC" }),
    },
    {
      match: (e) => e.key === "Backspace" && !hasModifier(e),
      toAction: () => ({ type: "BUFFER_BACKSPACE" }),
    },
    {
      match: (e) => e.key === "Tab" && !hasModifier(e),
      toAction: () => [],
    },
    {
      match: (e) => isPrintable(e),
      toAction: (e) => ({ type: "BUFFER_INPUT", ch: e.key }),
    },
  ];
}

// ---------------------------------------------------------------------------
// HELP bindings
// ---------------------------------------------------------------------------

const HELP: Binding[] = [
  // Ctrl+L still redraws even from HELP
  {
    match: (e) => (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "l",
    toAction: () => ({ type: "REDRAW" }),
  },
  {
    match: (e) => e.key === "Escape",
    toAction: () => ({ type: "CLOSE_MODE" }),
  },
  {
    match: (e) => e.key === "?" && !hasModifier(e),
    toAction: () => ({ type: "CLOSE_MODE" }),
  },
  {
    match: (e) => e.key === "q" && !hasModifier(e),
    toAction: () => ({ type: "CLOSE_MODE" }),
  },
  // Absorb every other key so it doesn't fall through to NORMAL.
  {
    match: () => true,
    toAction: () => [],
  },
];

// ---------------------------------------------------------------------------
// Bindings table
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// SEARCH bindings — buffer + arrow-key selection
// ---------------------------------------------------------------------------

function searchBindings(): Binding[] {
  const base = bufferBindings();
  const selectArrows: Binding[] = [
    {
      match: (e) => e.key === "ArrowDown" && !hasModifier(e),
      toAction: () => ({ type: "SEARCH_SELECT", delta: 1 }),
    },
    {
      match: (e) => e.key === "ArrowUp" && !hasModifier(e),
      toAction: () => ({ type: "SEARCH_SELECT", delta: -1 }),
    },
  ];
  // Place arrow-key handlers BEFORE the generic printable/buffer handlers
  // so they take precedence. ArrowUp/ArrowDown aren't printable, but be
  // explicit.
  return [...selectArrows, ...base];
}

export const bindings: Record<Mode, Binding[]> = {
  NORMAL,
  COMMAND: bufferBindings(),
  SEARCH: searchBindings(),
  HELP,
};

// ---------------------------------------------------------------------------
// Resolver
// ---------------------------------------------------------------------------

/**
 * Walk the bindings table for `state.mode` and return the first matching
 * binding's actions, or `null` if no binding matched. Returning `null` lets
 * the caller skip `preventDefault` so the browser keeps the keystroke.
 */
export function resolve(
  state: State,
  e: KeyEvent,
  now: number,
): Action[] | null {
  const list = bindings[state.mode];
  for (const b of list) {
    if (!b.match(e, state, now)) continue;
    const out = b.toAction(e, state, now);
    if (out === null) return null;
    return Array.isArray(out) ? out : [out];
  }
  return null;
}
