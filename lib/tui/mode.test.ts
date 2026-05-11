import { describe, it, expect } from "vitest";
import {
  modeReducer,
  getInitialState,
  PREFIX_MS,
  FLASH_MS,
  type State,
  type Action,
} from "./mode";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function baseState(overrides: Partial<State> = {}): State {
  return { ...getInitialState(), ...overrides };
}

const ITEM_COUNT = 9; // matches nav.items length

// ---------------------------------------------------------------------------
// Mode transitions
// ---------------------------------------------------------------------------

describe("modeReducer — mode transitions", () => {
  it("OPEN_MODE('COMMAND') from NORMAL → mode=COMMAND, buffer=''", () => {
    const s0 = baseState({ mode: "NORMAL", buffer: "leftover" });
    const s1 = modeReducer(s0, { type: "OPEN_MODE", mode: "COMMAND" });
    expect(s1.mode).toBe("COMMAND");
    expect(s1.buffer).toBe("");
  });

  it("OPEN_MODE('SEARCH') from NORMAL → mode=SEARCH, buffer=''", () => {
    const s0 = baseState({ mode: "NORMAL", buffer: "stale" });
    const s1 = modeReducer(s0, { type: "OPEN_MODE", mode: "SEARCH" });
    expect(s1.mode).toBe("SEARCH");
    expect(s1.buffer).toBe("");
  });

  it("CLOSE_MODE from COMMAND → mode=NORMAL, buffer=''", () => {
    const s0 = baseState({ mode: "COMMAND", buffer: ":theme " });
    const s1 = modeReducer(s0, { type: "CLOSE_MODE" });
    expect(s1.mode).toBe("NORMAL");
    expect(s1.buffer).toBe("");
  });

  it("CLOSE_MODE clears pendingPrefix as well", () => {
    const s0 = baseState({
      mode: "COMMAND",
      pendingPrefix: "g",
      pendingPrefixAt: 1000,
    });
    const s1 = modeReducer(s0, { type: "CLOSE_MODE" });
    expect(s1.pendingPrefix).toBe("");
    expect(s1.pendingPrefixAt).toBe(0);
  });

  it("OPEN_MODE('HELP') is idempotent", () => {
    const s0 = baseState({ mode: "HELP" });
    const s1 = modeReducer(s0, { type: "OPEN_MODE", mode: "HELP" });
    expect(s1.mode).toBe("HELP");
    expect(s1).toEqual(s0);
  });
});

// ---------------------------------------------------------------------------
// Cursor movement
// ---------------------------------------------------------------------------

describe("modeReducer — MOVE_CURSOR / MOVE_CURSOR_TO", () => {
  it("MOVE_CURSOR(+1) advances within bounds", () => {
    const s0 = baseState({ sidebar: { expanded: new Set(), cursor: 0 } });
    const s1 = modeReducer(s0, { type: "MOVE_CURSOR", delta: 1 });
    expect(s1.sidebar.cursor).toBe(1);
  });

  it("MOVE_CURSOR(+1) saturates at last item", () => {
    const s0 = baseState({
      sidebar: { expanded: new Set(), cursor: ITEM_COUNT - 1 },
    });
    const s1 = modeReducer(s0, { type: "MOVE_CURSOR", delta: 1 });
    expect(s1.sidebar.cursor).toBe(ITEM_COUNT - 1);
  });

  it("MOVE_CURSOR(-1) saturates at 0", () => {
    const s0 = baseState({ sidebar: { expanded: new Set(), cursor: 0 } });
    const s1 = modeReducer(s0, { type: "MOVE_CURSOR", delta: -1 });
    expect(s1.sidebar.cursor).toBe(0);
  });

  it("MOVE_CURSOR(+Infinity) reaches last item", () => {
    const s0 = baseState({ sidebar: { expanded: new Set(), cursor: 0 } });
    const s1 = modeReducer(s0, {
      type: "MOVE_CURSOR",
      delta: Number.POSITIVE_INFINITY,
    });
    expect(s1.sidebar.cursor).toBe(ITEM_COUNT - 1);
  });

  it("MOVE_CURSOR(-Infinity) reaches first item", () => {
    const s0 = baseState({
      sidebar: { expanded: new Set(), cursor: ITEM_COUNT - 1 },
    });
    const s1 = modeReducer(s0, {
      type: "MOVE_CURSOR",
      delta: Number.NEGATIVE_INFINITY,
    });
    expect(s1.sidebar.cursor).toBe(0);
  });

  it("MOVE_CURSOR_TO clamps to item bounds", () => {
    const s0 = baseState({ sidebar: { expanded: new Set(), cursor: 3 } });
    expect(
      modeReducer(s0, { type: "MOVE_CURSOR_TO", index: -5 }).sidebar.cursor,
    ).toBe(0);
    expect(
      modeReducer(s0, { type: "MOVE_CURSOR_TO", index: 999 }).sidebar.cursor,
    ).toBe(ITEM_COUNT - 1);
    expect(
      modeReducer(s0, { type: "MOVE_CURSOR_TO", index: 4 }).sidebar.cursor,
    ).toBe(4);
  });
});

// ---------------------------------------------------------------------------
// Drill-down
// ---------------------------------------------------------------------------

describe("modeReducer — DRILL_IN / DRILL_OUT", () => {
  it("DRILL_IN pushes onto navStack", () => {
    const s0 = baseState({ navStack: [] });
    const s1 = modeReducer(s0, { type: "DRILL_IN", id: "experience" });
    expect(s1.navStack).toEqual(["experience"]);
    const s2 = modeReducer(s1, { type: "DRILL_IN", id: "scrum-inc" });
    expect(s2.navStack).toEqual(["experience", "scrum-inc"]);
  });

  it("DRILL_OUT pops navStack", () => {
    const s0 = baseState({ navStack: ["experience", "scrum-inc"] });
    const s1 = modeReducer(s0, { type: "DRILL_OUT" });
    expect(s1.navStack).toEqual(["experience"]);
  });

  it("DRILL_OUT from depth 0 is a no-op", () => {
    const s0 = baseState({ navStack: [] });
    const s1 = modeReducer(s0, { type: "DRILL_OUT" });
    expect(s1.navStack).toEqual([]);
    expect(s1).toEqual(s0);
  });
});

// ---------------------------------------------------------------------------
// OPEN_SECTION
// ---------------------------------------------------------------------------

describe("modeReducer — OPEN_SECTION", () => {
  it("sets navStack=[id], focus=content, cursor to that item's index", () => {
    const s0 = baseState({
      focus: "sidebar",
      navStack: [],
      sidebar: { expanded: new Set(), cursor: 0 },
    });
    const s1 = modeReducer(s0, { type: "OPEN_SECTION", id: "experience" });
    expect(s1.navStack).toEqual(["experience"]);
    expect(s1.focus).toBe("content");
    // experience is the third item (index 2)
    expect(s1.sidebar.cursor).toBe(2);
  });

  it("opening 'whoami' (index 0) snaps cursor to 0", () => {
    const s0 = baseState({
      focus: "sidebar",
      navStack: ["experience"],
      sidebar: { expanded: new Set(), cursor: 5 },
    });
    const s1 = modeReducer(s0, { type: "OPEN_SECTION", id: "whoami" });
    expect(s1.navStack).toEqual(["whoami"]);
    expect(s1.sidebar.cursor).toBe(0);
    expect(s1.focus).toBe("content");
  });

  it("unknown id is a no-op", () => {
    const s0 = baseState({ navStack: ["experience"] });
    const s1 = modeReducer(s0, { type: "OPEN_SECTION", id: "bogus-section" });
    expect(s1).toEqual(s0);
  });
});

// ---------------------------------------------------------------------------
// Focus
// ---------------------------------------------------------------------------

describe("modeReducer — FOCUS", () => {
  it("FOCUS toggles focus target", () => {
    const s0 = baseState({ focus: "sidebar" });
    const s1 = modeReducer(s0, { type: "FOCUS", target: "content" });
    expect(s1.focus).toBe("content");
    const s2 = modeReducer(s1, { type: "FOCUS", target: "sidebar" });
    expect(s2.focus).toBe("sidebar");
  });
});

// ---------------------------------------------------------------------------
// Buffer
// ---------------------------------------------------------------------------

describe("modeReducer — buffer actions", () => {
  it("BUFFER_INPUT only works in COMMAND/SEARCH (no-op in NORMAL)", () => {
    const s0 = baseState({ mode: "NORMAL", buffer: "" });
    const s1 = modeReducer(s0, { type: "BUFFER_INPUT", ch: "a" });
    expect(s1.buffer).toBe("");
    expect(s1).toEqual(s0);
  });

  it("BUFFER_INPUT appends a char in COMMAND", () => {
    const s0 = baseState({ mode: "COMMAND", buffer: "th" });
    const s1 = modeReducer(s0, { type: "BUFFER_INPUT", ch: "e" });
    expect(s1.buffer).toBe("the");
  });

  it("BUFFER_INPUT appends a char in SEARCH", () => {
    const s0 = baseState({ mode: "SEARCH", buffer: "ex" });
    const s1 = modeReducer(s0, { type: "BUFFER_INPUT", ch: "p" });
    expect(s1.buffer).toBe("exp");
  });

  it("BUFFER_BACKSPACE pops a char", () => {
    const s0 = baseState({ mode: "COMMAND", buffer: "abc" });
    const s1 = modeReducer(s0, { type: "BUFFER_BACKSPACE" });
    expect(s1.buffer).toBe("ab");
  });

  it("BUFFER_BACKSPACE on empty buffer is a no-op", () => {
    const s0 = baseState({ mode: "COMMAND", buffer: "" });
    const s1 = modeReducer(s0, { type: "BUFFER_BACKSPACE" });
    expect(s1.buffer).toBe("");
  });

  it("BUFFER_SET overrides buffer text in COMMAND", () => {
    const s0 = baseState({ mode: "COMMAND", buffer: "x" });
    const s1 = modeReducer(s0, { type: "BUFFER_SET", text: "theme " });
    expect(s1.buffer).toBe("theme ");
  });

  it("BUFFER_SET is a no-op in NORMAL", () => {
    const s0 = baseState({ mode: "NORMAL", buffer: "" });
    const s1 = modeReducer(s0, { type: "BUFFER_SET", text: "ignored" });
    expect(s1.buffer).toBe("");
  });
});

// ---------------------------------------------------------------------------
// Theme
// ---------------------------------------------------------------------------

describe("modeReducer — SET_THEME", () => {
  it("accepts a known theme id", () => {
    const s0 = baseState({ theme: "default" });
    const s1 = modeReducer(s0, { type: "SET_THEME", id: "tokyo-night" });
    expect(s1.theme).toBe("tokyo-night");
  });

  it("rejects unknown ids; theme stays", () => {
    const s0 = baseState({ theme: "default" });
    // @ts-expect-error — intentional bad id
    const s1 = modeReducer(s0, { type: "SET_THEME", id: "solarized" });
    expect(s1.theme).toBe("default");
  });
});

// ---------------------------------------------------------------------------
// Flash
// ---------------------------------------------------------------------------

describe("modeReducer — FLASH / TICK_FLASH_EXPIRE", () => {
  it("FLASH overwrites previous flash", () => {
    const s0 = baseState({
      flash: { kind: "info", text: "old", expiresAt: 100 },
    });
    const s1 = modeReducer(s0, {
      type: "FLASH",
      kind: "warn",
      text: "new",
      now: 1000,
    });
    expect(s1.flash).toEqual({
      kind: "warn",
      text: "new",
      expiresAt: 1000 + FLASH_MS,
    });
  });

  it("TICK_FLASH_EXPIRE clears flash after expiry", () => {
    const s0 = baseState({
      flash: { kind: "warn", text: "hi", expiresAt: 1000 },
    });
    const s1 = modeReducer(s0, { type: "TICK_FLASH_EXPIRE", now: 1500 });
    expect(s1.flash).toBeNull();
  });

  it("TICK_FLASH_EXPIRE keeps flash before expiry", () => {
    const s0 = baseState({
      flash: { kind: "warn", text: "hi", expiresAt: 2000 },
    });
    const s1 = modeReducer(s0, { type: "TICK_FLASH_EXPIRE", now: 500 });
    expect(s1.flash).not.toBeNull();
    expect(s1.flash?.text).toBe("hi");
  });

  it("TICK_FLASH_EXPIRE on null flash is a no-op", () => {
    const s0 = baseState({ flash: null });
    const s1 = modeReducer(s0, { type: "TICK_FLASH_EXPIRE", now: 1000 });
    expect(s1.flash).toBeNull();
    expect(s1).toEqual(s0);
  });
});

// ---------------------------------------------------------------------------
// Pending prefix (sequence support)
// ---------------------------------------------------------------------------

describe("modeReducer — SET_PREFIX / CLEAR_PREFIX", () => {
  it("SET_PREFIX records the prefix and timestamp", () => {
    const s0 = baseState();
    const s1 = modeReducer(s0, { type: "SET_PREFIX", ch: "g", now: 5000 });
    expect(s1.pendingPrefix).toBe("g");
    expect(s1.pendingPrefixAt).toBe(5000);
  });

  it("CLEAR_PREFIX clears prefix state", () => {
    const s0 = baseState({ pendingPrefix: "g", pendingPrefixAt: 5000 });
    const s1 = modeReducer(s0, { type: "CLEAR_PREFIX" });
    expect(s1.pendingPrefix).toBe("");
    expect(s1.pendingPrefixAt).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// SEARCH cursor
// ---------------------------------------------------------------------------

describe("modeReducer — SEARCH_SELECT", () => {
  it("SEARCH_SELECT(+1) increments searchCursor", () => {
    const s0 = baseState({ mode: "SEARCH", searchCursor: 0 });
    const s1 = modeReducer(s0, { type: "SEARCH_SELECT", delta: 1 });
    expect(s1.searchCursor).toBe(1);
  });

  it("SEARCH_SELECT(-1) from 0 clamps at 0", () => {
    const s0 = baseState({ mode: "SEARCH", searchCursor: 0 });
    const s1 = modeReducer(s0, { type: "SEARCH_SELECT", delta: -1 });
    expect(s1.searchCursor).toBe(0);
  });

  it("SEARCH_SELECT decrements within bounds", () => {
    const s0 = baseState({ mode: "SEARCH", searchCursor: 3 });
    const s1 = modeReducer(s0, { type: "SEARCH_SELECT", delta: -1 });
    expect(s1.searchCursor).toBe(2);
  });

  it("OPEN_MODE('SEARCH') resets searchCursor to 0", () => {
    const s0 = baseState({
      mode: "NORMAL",
      searchCursor: 5,
      buffer: "stale",
    });
    const s1 = modeReducer(s0, { type: "OPEN_MODE", mode: "SEARCH" });
    expect(s1.mode).toBe("SEARCH");
    expect(s1.searchCursor).toBe(0);
    expect(s1.buffer).toBe("");
  });

  it("CLOSE_MODE resets searchCursor to 0", () => {
    const s0 = baseState({ mode: "SEARCH", searchCursor: 4 });
    const s1 = modeReducer(s0, { type: "CLOSE_MODE" });
    expect(s1.mode).toBe("NORMAL");
    expect(s1.searchCursor).toBe(0);
  });

  it("OPEN_MODE('COMMAND') does not touch searchCursor", () => {
    const s0 = baseState({ mode: "NORMAL", searchCursor: 2 });
    const s1 = modeReducer(s0, { type: "OPEN_MODE", mode: "COMMAND" });
    expect(s1.searchCursor).toBe(2);
  });
});

// ---------------------------------------------------------------------------
// Misc
// ---------------------------------------------------------------------------

describe("modeReducer — misc", () => {
  it("REDRAW returns identical state", () => {
    const s0 = baseState();
    const s1 = modeReducer(s0, { type: "REDRAW" });
    expect(s1).toEqual(s0);
  });

  it("EXEC returns identical state (placeholder)", () => {
    const s0 = baseState({ mode: "COMMAND", buffer: ":theme tokyo-night" });
    const s1 = modeReducer(s0, { type: "EXEC" });
    expect(s1).toEqual(s0);
  });

  it("unknown actions return current state", () => {
    const s0 = baseState();
    const s1 = modeReducer(s0, { type: "NOPE" } as unknown as Action);
    expect(s1).toEqual(s0);
  });

  it("constants are exported with sane values", () => {
    expect(PREFIX_MS).toBe(700);
    expect(FLASH_MS).toBe(3000);
  });
});
