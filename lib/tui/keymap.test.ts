import { describe, it, expect } from "vitest";
import { resolve, type KeyEvent } from "./keymap";
import { getInitialState, PREFIX_MS, type State } from "./mode";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeKey(
  key: string,
  mods: Partial<Pick<KeyEvent, "ctrlKey" | "metaKey" | "shiftKey" | "altKey">> = {},
): KeyEvent {
  return {
    key,
    ctrlKey: mods.ctrlKey ?? false,
    metaKey: mods.metaKey ?? false,
    shiftKey: mods.shiftKey ?? false,
    altKey: mods.altKey ?? false,
  };
}

function s(overrides: Partial<State> = {}): State {
  return { ...getInitialState(), ...overrides };
}

// ---------------------------------------------------------------------------
// NORMAL — movement and focus
// ---------------------------------------------------------------------------

describe("resolve — NORMAL movement", () => {
  it("'j' resolves to MOVE_CURSOR(+1)", () => {
    const actions = resolve(s(), makeKey("j"), 0);
    expect(actions).toEqual([{ type: "MOVE_CURSOR", delta: 1 }]);
  });

  it("'ArrowDown' resolves to MOVE_CURSOR(+1)", () => {
    const actions = resolve(s(), makeKey("ArrowDown"), 0);
    expect(actions).toEqual([{ type: "MOVE_CURSOR", delta: 1 }]);
  });

  it("'k' resolves to MOVE_CURSOR(-1)", () => {
    const actions = resolve(s(), makeKey("k"), 0);
    expect(actions).toEqual([{ type: "MOVE_CURSOR", delta: -1 }]);
  });

  it("'ArrowUp' resolves to MOVE_CURSOR(-1)", () => {
    const actions = resolve(s(), makeKey("ArrowUp"), 0);
    expect(actions).toEqual([{ type: "MOVE_CURSOR", delta: -1 }]);
  });

  it("'h' focuses sidebar", () => {
    const actions = resolve(
      s({ focus: "content" }),
      makeKey("h"),
      0,
    );
    expect(actions).toEqual([{ type: "FOCUS", target: "sidebar" }]);
  });

  it("'l' focuses content", () => {
    const actions = resolve(s({ focus: "sidebar" }), makeKey("l"), 0);
    expect(actions).toEqual([{ type: "FOCUS", target: "content" }]);
  });

  it("'Tab' toggles focus from sidebar to content", () => {
    const actions = resolve(s({ focus: "sidebar" }), makeKey("Tab"), 0);
    expect(actions).toEqual([{ type: "FOCUS", target: "content" }]);
  });

  it("'Tab' toggles focus from content to sidebar", () => {
    const actions = resolve(s({ focus: "content" }), makeKey("Tab"), 0);
    expect(actions).toEqual([{ type: "FOCUS", target: "sidebar" }]);
  });
});

// ---------------------------------------------------------------------------
// NORMAL — modes
// ---------------------------------------------------------------------------

describe("resolve — NORMAL mode entry", () => {
  it("':' opens COMMAND mode", () => {
    const actions = resolve(s(), makeKey(":"), 0);
    expect(actions).toEqual([{ type: "OPEN_MODE", mode: "COMMAND" }]);
  });

  it("'/' opens SEARCH mode", () => {
    const actions = resolve(s(), makeKey("/"), 0);
    expect(actions).toEqual([{ type: "OPEN_MODE", mode: "SEARCH" }]);
  });

  it("'?' opens HELP mode", () => {
    const actions = resolve(s(), makeKey("?"), 0);
    expect(actions).toEqual([{ type: "OPEN_MODE", mode: "HELP" }]);
  });
});

// ---------------------------------------------------------------------------
// NORMAL — drill / escape
// ---------------------------------------------------------------------------

describe("resolve — NORMAL drill", () => {
  it("'Enter' with focus===sidebar opens the section under the cursor", () => {
    // cursor 0 = whoami (first nav item)
    const actions = resolve(s({ focus: "sidebar" }), makeKey("Enter"), 0);
    expect(actions).toEqual([{ type: "OPEN_SECTION", id: "whoami" }]);
  });

  it("'Enter' with focus===content is a no-op (returns [])", () => {
    const actions = resolve(s({ focus: "content" }), makeKey("Enter"), 0);
    expect(actions).toEqual([]);
  });

  it("'Enter' with focus===sidebar and cursor===2 opens experience", () => {
    // cursor 2 = experience (third nav item)
    const actions = resolve(
      s({ focus: "sidebar", sidebar: { expanded: new Set(), cursor: 2 } }),
      makeKey("Enter"),
      0,
    );
    expect(actions).toEqual([{ type: "OPEN_SECTION", id: "experience" }]);
  });

  it("'Escape' dispatches DRILL_OUT", () => {
    const actions = resolve(
      s({ navStack: ["experience"] }),
      makeKey("Escape"),
      0,
    );
    expect(actions).toEqual([{ type: "DRILL_OUT" }]);
  });

  it("'q' dispatches DRILL_OUT", () => {
    const actions = resolve(
      s({ navStack: ["experience"] }),
      makeKey("q"),
      0,
    );
    expect(actions).toEqual([{ type: "DRILL_OUT" }]);
  });
});

// ---------------------------------------------------------------------------
// NORMAL — sequences (gg / G)
// ---------------------------------------------------------------------------

describe("resolve — sequence support (gg / G)", () => {
  it("first 'g' sets a prefix; does not move cursor", () => {
    const actions = resolve(s(), makeKey("g"), 1000);
    expect(actions).toEqual([{ type: "SET_PREFIX", ch: "g", now: 1000 }]);
  });

  it("a single 'g' followed by something else is a no-op", () => {
    // A single g sets the prefix but does not move; this verifies the
    // first-press behaviour does not also dispatch MOVE_CURSOR.
    const actions = resolve(s(), makeKey("g"), 1000);
    expect(actions).not.toContainEqual(
      expect.objectContaining({ type: "MOVE_CURSOR" }),
    );
    expect(actions).not.toContainEqual(
      expect.objectContaining({ type: "MOVE_CURSOR_TO" }),
    );
  });

  it("'gg' within PREFIX_MS reaches index 0 (CLEAR_PREFIX + go-top)", () => {
    const state = s({
      pendingPrefix: "g",
      pendingPrefixAt: 1000,
      sidebar: { expanded: new Set(), cursor: 5 },
    });
    const actions = resolve(state, makeKey("g"), 1000 + PREFIX_MS - 1);
    expect(actions).not.toBeNull();
    expect(actions).toContainEqual({ type: "CLEAR_PREFIX" });
    // Either MOVE_CURSOR_TO 0 or MOVE_CURSOR -Infinity is acceptable.
    const goesTop =
      actions!.some(
        (a) => a.type === "MOVE_CURSOR_TO" && a.index === 0,
      ) ||
      actions!.some(
        (a) =>
          a.type === "MOVE_CURSOR" && a.delta === Number.NEGATIVE_INFINITY,
      );
    expect(goesTop).toBe(true);
  });

  it("'gg' AFTER PREFIX_MS does not jump to top — prefix expired", () => {
    const state = s({
      pendingPrefix: "g",
      pendingPrefixAt: 1000,
      sidebar: { expanded: new Set(), cursor: 5 },
    });
    const actions = resolve(state, makeKey("g"), 1000 + PREFIX_MS + 50);
    // Expired: should treat this as a fresh first 'g' (set prefix again).
    expect(actions).toEqual([
      { type: "SET_PREFIX", ch: "g", now: 1000 + PREFIX_MS + 50 },
    ]);
  });

  it("'G' (shift+g) reaches the last item", () => {
    const actions = resolve(s(), makeKey("G", { shiftKey: true }), 0);
    expect(actions).not.toBeNull();
    const goesBottom =
      actions!.some(
        (a) => a.type === "MOVE_CURSOR" && a.delta === Number.POSITIVE_INFINITY,
      ) ||
      actions!.some((a) => a.type === "MOVE_CURSOR_TO" && a.index >= 100);
    expect(goesBottom).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// NORMAL — themes
// ---------------------------------------------------------------------------

describe("resolve — theme cycling", () => {
  it("'t' cycles forward (default → next theme)", () => {
    const actions = resolve(s({ theme: "default" }), makeKey("t"), 0);
    expect(actions).not.toBeNull();
    const setThemeAction = actions!.find((a) => a.type === "SET_THEME");
    expect(setThemeAction).toBeDefined();
    expect(setThemeAction).toMatchObject({ type: "SET_THEME" });
    if (setThemeAction && setThemeAction.type === "SET_THEME") {
      expect(setThemeAction.id).not.toBe("default");
    }
  });

  it("'T' cycles backward", () => {
    const fwd = resolve(s({ theme: "default" }), makeKey("t"), 0);
    const back = resolve(
      s({ theme: "default" }),
      makeKey("T", { shiftKey: true }),
      0,
    );
    const fwdId =
      fwd!.find((a) => a.type === "SET_THEME")?.type === "SET_THEME"
        ? (fwd!.find((a) => a.type === "SET_THEME") as {
            type: "SET_THEME";
            id: string;
          }).id
        : undefined;
    const backId =
      back!.find((a) => a.type === "SET_THEME")?.type === "SET_THEME"
        ? (back!.find((a) => a.type === "SET_THEME") as {
            type: "SET_THEME";
            id: string;
          }).id
        : undefined;
    expect(fwdId).toBeDefined();
    expect(backId).toBeDefined();
    expect(backId).not.toBe(fwdId);
  });
});

// ---------------------------------------------------------------------------
// Ctrl+L → REDRAW (regardless of mode)
// ---------------------------------------------------------------------------

describe("resolve — Ctrl+L redraw", () => {
  it("Ctrl+L resolves to REDRAW in NORMAL", () => {
    const actions = resolve(s(), makeKey("l", { ctrlKey: true }), 0);
    expect(actions).toEqual([{ type: "REDRAW" }]);
  });

  it("Ctrl+L resolves to REDRAW in COMMAND", () => {
    const actions = resolve(
      s({ mode: "COMMAND" }),
      makeKey("l", { ctrlKey: true }),
      0,
    );
    expect(actions).toEqual([{ type: "REDRAW" }]);
  });

  it("Cmd+L (metaKey) resolves to REDRAW", () => {
    const actions = resolve(s(), makeKey("l", { metaKey: true }), 0);
    expect(actions).toEqual([{ type: "REDRAW" }]);
  });
});

// ---------------------------------------------------------------------------
// COMMAND / SEARCH bindings
// ---------------------------------------------------------------------------

describe("resolve — SEARCH mode", () => {
  it("printable key appends to buffer", () => {
    const actions = resolve(s({ mode: "SEARCH" }), makeKey("a"), 0);
    expect(actions).toEqual([{ type: "BUFFER_INPUT", ch: "a" }]);
  });

  it("'Backspace' pops a char", () => {
    const actions = resolve(
      s({ mode: "SEARCH", buffer: "abc" }),
      makeKey("Backspace"),
      0,
    );
    expect(actions).toEqual([{ type: "BUFFER_BACKSPACE" }]);
  });

  it("'Enter' resolves to EXEC", () => {
    const actions = resolve(
      s({ mode: "SEARCH", buffer: "exp" }),
      makeKey("Enter"),
      0,
    );
    expect(actions).toEqual([{ type: "EXEC" }]);
  });

  it("'Escape' closes the mode", () => {
    const actions = resolve(s({ mode: "SEARCH" }), makeKey("Escape"), 0);
    expect(actions).toEqual([{ type: "CLOSE_MODE" }]);
  });

  it("'Tab' is absorbed (no-op for now)", () => {
    const actions = resolve(s({ mode: "SEARCH" }), makeKey("Tab"), 0);
    expect(actions).toEqual([]);
  });

  it("'ArrowDown' resolves to SEARCH_SELECT(+1)", () => {
    const actions = resolve(s({ mode: "SEARCH" }), makeKey("ArrowDown"), 0);
    expect(actions).toEqual([{ type: "SEARCH_SELECT", delta: 1 }]);
  });

  it("'ArrowUp' resolves to SEARCH_SELECT(-1)", () => {
    const actions = resolve(s({ mode: "SEARCH" }), makeKey("ArrowUp"), 0);
    expect(actions).toEqual([{ type: "SEARCH_SELECT", delta: -1 }]);
  });
});

describe("resolve — COMMAND mode", () => {
  it("printable key appends to buffer", () => {
    const actions = resolve(s({ mode: "COMMAND" }), makeKey("t"), 0);
    expect(actions).toEqual([{ type: "BUFFER_INPUT", ch: "t" }]);
  });

  it("'Backspace' pops", () => {
    const actions = resolve(
      s({ mode: "COMMAND", buffer: "th" }),
      makeKey("Backspace"),
      0,
    );
    expect(actions).toEqual([{ type: "BUFFER_BACKSPACE" }]);
  });

  it("'Enter' resolves to EXEC", () => {
    const actions = resolve(s({ mode: "COMMAND" }), makeKey("Enter"), 0);
    expect(actions).toEqual([{ type: "EXEC" }]);
  });

  it("'Escape' closes the mode", () => {
    const actions = resolve(s({ mode: "COMMAND" }), makeKey("Escape"), 0);
    expect(actions).toEqual([{ type: "CLOSE_MODE" }]);
  });

  it("printable keys with Ctrl modifier are NOT buffered", () => {
    // Ctrl+L is REDRAW; ensure modifier keys don't slip through as input.
    const actions = resolve(
      s({ mode: "COMMAND" }),
      makeKey("a", { ctrlKey: true }),
      0,
    );
    if (actions !== null) {
      expect(actions).not.toContainEqual({ type: "BUFFER_INPUT", ch: "a" });
    }
  });
});

// ---------------------------------------------------------------------------
// HELP — absorbs everything except close keys
// ---------------------------------------------------------------------------

describe("resolve — HELP mode", () => {
  it("'Escape' closes", () => {
    const actions = resolve(s({ mode: "HELP" }), makeKey("Escape"), 0);
    expect(actions).toEqual([{ type: "CLOSE_MODE" }]);
  });

  it("'?' closes", () => {
    const actions = resolve(s({ mode: "HELP" }), makeKey("?"), 0);
    expect(actions).toEqual([{ type: "CLOSE_MODE" }]);
  });

  it("'q' closes", () => {
    const actions = resolve(s({ mode: "HELP" }), makeKey("q"), 0);
    expect(actions).toEqual([{ type: "CLOSE_MODE" }]);
  });

  it("printable keys are absorbed (no nav action)", () => {
    const actions = resolve(s({ mode: "HELP" }), makeKey("j"), 0);
    // Either [] or null with no MOVE_CURSOR — ensure no nav happens.
    if (actions !== null) {
      expect(actions).not.toContainEqual(
        expect.objectContaining({ type: "MOVE_CURSOR" }),
      );
      expect(actions).not.toContainEqual(
        expect.objectContaining({ type: "OPEN_MODE" }),
      );
    }
  });

  it("colon does not open COMMAND from HELP", () => {
    const actions = resolve(s({ mode: "HELP" }), makeKey(":"), 0);
    if (actions !== null) {
      expect(actions).not.toContainEqual(
        expect.objectContaining({ type: "OPEN_MODE", mode: "COMMAND" }),
      );
    }
  });
});
