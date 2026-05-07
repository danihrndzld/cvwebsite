---
title: "feat: Multi-pane TUI CV redesign"
type: feat
status: active
date: 2026-05-07
origin: docs/brainstorms/tui-cv-redesign-requirements.md
---

# feat: Multi-pane TUI CV redesign

## Summary

Replace the current single-pane CRT shell with a multi-pane TUI in the spirit of lazygit / k9s / helix: persistent sidebar, content pane with k9s-style drill-down, status line, modal commands (`:` / `/` / `?`), four switchable themes, minimap, ASCII charts, boot motd, and mobile graceful degradation. Stack stays Next 16 + React 19 + Tailwind v4. The shell prompt and its REPL are removed; modal `:` ex-commands replace it.

---

## Problem Frame

Today's CV is a CRT terminal **shell** that is striking visually but functionally a single-pane REPL behind a blinking cursor. For the audience the site is meant to court (senior IC technical visitors), the shell stops one step short of a real TUI — sections live only in scrollback, navigation is typed instead of modal, the visual language doesn't match the tools the audience actually uses. The redesign turns the page into an actual TUI app, on the same stack, without xterm.js or any TUI-in-browser framework.

For the full pain narrative, audience definition, and success criteria, see origin: `docs/brainstorms/tui-cv-redesign-requirements.md`.

---

## Requirements

- R1. TUI fidelity: a lazygit/k9s-fluent visitor recognizes the patterns without instructions (sidebar nav, modal `:`/`/`/`?`, drill-down, status line).
- R2. Information access: top-level sections reachable in ≤2 keystrokes from any state; drill-downs in ≤3.
- R3. Mode clarity: status line always reflects current mode; `ESC` always pops back.
- R4. Theme switching feels native: ≥4 themes (`default`, `gruvbox-dark`, `tokyo-night`, `catppuccin-mocha`), `t` and `:theme <name>`, persisted in `localStorage`.
- R5. Mobile graceful degradation: viewports `<720px` collapse the sidebar to a drawer; every section is still reachable.
- R6. Motion respect: `prefers-reduced-motion` disables transitions, CRT effects, and the boot animation.
- R7. Accessibility: visible focus ring per pane, `aria-live` polite mode announcements, every theme passes WCAG AA for body-text contrast.
- R8. The legacy single-pane REPL is removed. `:` ex-commands and modal nav replace it.

---

## Scope Boundaries

- Persistent free-form REPL prompt — removed.
- Mouse-first interactions beyond click-to-focus — out.
- TUI fidelity on `<720px` — out (graceful degradation only).
- I18N / Spanish version — out.
- Analytics or visitor tracking — out.
- Server-side rendering of TUI state — out (client-side from first paint).
- Generation of `cv.pdf` from the app — out (static asset only).
- E2E browser tests (Playwright) — out of v1.
- Automated full a11y audit (axe in CI) — out of v1; manual + WCAG AA contrast audit only.

---

## Context & Research

### Relevant Code and Patterns

- `app/layout.tsx`, `app/globals.css` — current Tailwind v4 `@theme` token block, CRT effect classes (`.crt-scanlines`, `.crt-vignette`, `.crt-glow*`, `.crt-turn-on`, `.crt-flicker`, `.cursor-blink`). Themes will move from a single `@theme` block to `[data-theme]` attribute selectors driving the same CSS custom properties.
- `app/page.tsx` — currently mounts `<Terminal />`. Will mount `<Tui />` instead.
- `app/opengraph-image.tsx` — keeps route signature. Visual is updated to depict the new TUI.
- `components/Terminal.tsx` — being retired. Useful reference for the autocomplete cycle pattern (case-insensitive longest-common-prefix + cycle), the localStorage persistence pattern, the `aria-live` announcement pattern, and the click-to-focus pattern. The new ex-command bar should mirror the autocomplete cycle.
- `lib/cv-data.ts` — single source of truth for content. **Unchanged.** All section components consume it directly.
- `lib/commands.tsx` — being retired. The `tour` command's step list is preserved as `:tour`; section commands map 1:1 to TUI navigation.
- `components/MatrixRain.tsx` — being retired (not part of the v1 TUI surface).

### Institutional Learnings

- `docs/solutions/` does not exist in this repo. No prior learnings to apply.

### External References

- Visual + interaction reference: lazygit (sidebar list + content pane + status line), k9s (drill-down stack with `ESC` pop), helix (modal `:` / `/`, `?` overlay, `gg` / `G`), btop (palette and bar charts).
- Theme palettes (hex sourced at implementation time):
  - gruvbox: https://github.com/morhetz/gruvbox
  - tokyo-night: https://github.com/folke/tokyonight.nvim
  - catppuccin: https://github.com/catppuccin/catppuccin
- Tailwind v4 multi-theme via CSS custom properties on `[data-theme]`: https://tailwindcss.com/docs/theme

---

## Key Technical Decisions

- **Replace the shell, do not extend it.** Build a new `components/tui/` tree; remove `components/Terminal.tsx`, `components/MatrixRain.tsx`, `lib/commands.tsx` in the final unit. Avoids carrying dead branches in the modal engine.
- **Themes via `[data-theme]` + CSS custom properties.** Keep Tailwind v4 utilities driven by `@theme` tokens; tokens reference `var(--…)` whose values are set per `[data-theme]` selector. CRT scanline/vignette/glow visibility becomes a per-theme CSS property (`--crt: 0|1`).
- **Modal engine is a pure reducer.** `lib/tui/mode.ts` exports a `(state, action) => state` reducer with `NORMAL`/`COMMAND`/`SEARCH`/`HELP` modes and a navigation stack for drill-down. No state-machine library.
- **Keymap is a declarative table.** `lib/tui/keymap.ts` exports `Map<Mode, Binding[]>` with sequence support (`gg`, `G`, double-tap escape). One global `keydown` listener dispatches into the reducer.
- **Drill-down is a path stack inside the content pane.** `["experience"]` shows the list; `["experience", "scrum-inc"]` shows the detail; `ESC` pops; `q` from depth>0 pops, from depth==0 is a no-op.
- **Fuzzy search is substring-with-position-scoring.** Hand-rolled in `lib/tui/search.ts`. Swap to `fuzzysort` only if it feels weak in v1.
- **ASCII charts are hand-rolled.** Unicode bars (`█▓▒░`) and box-drawing chars; no charting lib.
- **Errors from `:cmd` flash the status line** (amber, 3s) and keep the failed command in the `:` buffer for correction. No inline error rendering.
- **Tests** target the pure logic that benefits most: mode reducer, keymap dispatcher, search ranker, theme contrast helper. Visual components rely on manual verification per unit. Vitest + RTL infra is added inside U3 (the first unit with non-trivial pure logic).

---

## Open Questions

### Resolved During Planning

- **Theme palette tokens:** documented in U1 (hex per theme, contrast notes).
- **ASCII chart approach:** hand-rolled.
- **Fuzzy search algorithm:** substring + position score; lib swap deferred.
- **Drill-down transition:** instant + 100ms opacity; respects `prefers-reduced-motion`.
- **Boot motd:** 4 prose lines + compact ASCII banner.
- **Error UX for `:cmd`:** status-line warning, not inline.
- **Easter-egg fate:** `tour` survives as `:tour`. `matrix`, `sudo`, `coffee` archive.
- **Refactor strategy:** new `components/tui/` tree + cleanup unit at the end.

### Deferred to Implementation

- Exact transition timings on theme switch (likely zero, but worth checking after the first theme swap visually).
- Whether sidebar counters (`(n)`) need to update reactively when filters/search are applied (likely yes; concrete shape revealed when search is wired).
- Whether the minimap is per-section or global (single content pane scroll suggests per-section; revisit when wiring U7).
- Whether the boot motd should auto-dismiss on first key or stay until ESC.

---

## Output Structure

```
app/
  globals.css                  modified — multi-theme tokens, CRT-as-per-theme
  page.tsx                     modified — mounts <Tui />
  opengraph-image.tsx          modified — new TUI visual
  layout.tsx                   modified — metadata polish
components/
  tui/
    Tui.tsx                    new — root client component, owns mode + dispatch
    Frame.tsx                  new — three-region layout shell
    Sidebar.tsx                new — section list with collapsible groups
    ContentPane.tsx            new — drill-down stack renderer + minimap
    StatusLine.tsx             new — mode · path · keys · theme · clock
    CommandBar.tsx             new — `:` ex-command input
    SearchOverlay.tsx          new — `/` fuzzy search overlay
    HelpOverlay.tsx            new — `?` keymap help
    Boot.tsx                   new — motd panel + ASCII banner
    Box.tsx                    new — reusable box-drawing border primitive
    sections/
      Whoami.tsx               new
      About.tsx                new
      Experience.tsx           new (list + detail render dispatch)
      Skills.tsx               new (list + detail)
      Certifications.tsx       new (list + detail)
      Education.tsx            new
      Contact.tsx              new
      Social.tsx               new
      Cv.tsx                   new (download stub)
    charts/
      TenureBar.tsx            new
      DensityBar.tsx           new
      Timeline.tsx             new
lib/
  tui/
    mode.ts                    new — reducer + types
    keymap.ts                  new — declarative bindings per mode
    nav.ts                     new — sidebar items, paths, drill metadata
    search.ts                  new — substring + position-score ranker
    themes.ts                  new — theme registry, hex tokens, contrast helper
    storage.ts                 new — localStorage persistence
  cv-data.ts                   unchanged
components/Terminal.tsx        deleted (U8)
components/MatrixRain.tsx      deleted (U8)
lib/commands.tsx               deleted (U8)
docs/plans/2026-05-07-001-feat-multi-pane-tui-redesign-plan.md
```

The tree is a scope declaration, not a constraint. The implementer may consolidate (e.g., fold `Box.tsx` into `Frame.tsx` if the abstraction is thin) but should not silently skip files the plan asks for.

---

## High-Level Technical Design

> *This illustrates the intended approach and is directional guidance for review, not implementation specification. The implementing agent should treat it as context, not code to reproduce.*

### Mode state machine

```
                   ┌──── ESC / done ───┐
                   ▼                    │
   ┌──────────────────────────┐         │
   │          NORMAL          │         │
   │  (sidebar/content focus, │         │
   │   keymap drives nav)     │         │
   └─────┬──────────┬─────────┘         │
         │ :        │ /                  │
         ▼          ▼                    │
   ┌─────────┐ ┌─────────┐               │
   │ COMMAND │ │ SEARCH  │ ──────────────┤
   └─────────┘ └─────────┘               │
                   ?                     │
                   ▼                     │
              ┌─────────┐                │
              │  HELP   │ ───────────────┘
              └─────────┘
```

Reducer state shape (illustrative):

```
TuiState = {
  mode: "NORMAL" | "COMMAND" | "SEARCH" | "HELP";
  buffer: string;                       // for COMMAND/SEARCH
  focus: "sidebar" | "content";
  navStack: string[];                   // ["experience", "scrum-inc"]
  sidebar: { expanded: Set<string>; cursor: number };
  theme: ThemeId;
  flash?: { kind: "warn" | "info"; text: string; at: number };
  prefersReducedMotion: boolean;
}
```

### Layout (rendered)

```
┌───────────────┬───────────────────────────────────────┐ ┃M
│   Sidebar     │   Content Pane                        │ ┃i
│   (~22ch)     │   (drill-down stack)                  │ ┃n
│               │                                       │ ┃i
│               │                                       │ ┃m
└───────────────┴───────────────────────────────────────┘ ┃a
[NORMAL] · /experience/scrum-inc · jklh : / ? · default · 12:34 ↘
```

### Keymap excerpt (declarative)

```
NORMAL:
  j / ↓                  cursor +1 in active pane
  k / ↑                  cursor -1
  h / ←                  focus sidebar
  l / →                  focus content
  Tab / Shift+Tab        cycle focus
  1-9                    jump to nth top-level section
  Enter                  open / drill in
  ESC / q                pop drill-down (q is no-op at depth 0)
  /                      → SEARCH
  :                      → COMMAND
  ?                      → HELP
  t / T                  next/prev theme
  gg / G                 top / bottom in active pane
  Ctrl+L                 redraw
COMMAND/SEARCH:
  printable              append to buffer
  Backspace              pop char
  Tab / Shift+Tab        autocomplete (case-insensitive cycle)
  Enter                  execute and exit
  ESC                    cancel and exit
```

---

## Implementation Units

- U1. **Theme system**

**Goal:** Define four switchable themes whose tokens drive every visual surface, replacing the single Tailwind `@theme` block. CRT effects (scanlines, vignette, glow) become per-theme.

**Requirements:** R4, R6, R7

**Dependencies:** none

**Files:**
- Create: `lib/tui/themes.ts`
- Create: `lib/tui/storage.ts`
- Modify: `app/globals.css`
- Modify: `app/layout.tsx` (apply `data-theme` from storage on the `<html>` element via a small inline script before paint to avoid theme flash)
- Test: `lib/tui/themes.test.ts`

**Approach:**
- Define a `Theme` type with all required tokens (`bg`, `bg-elev`, `fg`, `prompt`, `accent`, `accent-2`, `warn`, `danger`, `muted`, `grid`, `selection`, `cursor`, plus `crt` 0/1 flag and `crt-scanline-opacity`, `crt-glow-strength`).
- Provide registry: `default` (current emerald + crt:1), `gruvbox-dark` (crt:0), `tokyo-night` (crt:0), `catppuccin-mocha` (crt:1 with softer scanlines).
- In `app/globals.css`, declare token CSS custom properties under `:root` and override under `[data-theme="<id>"]`. Tailwind `@theme` references the same `var(--…)` so utilities (`bg-bg`, `text-prompt`, …) keep working.
- CRT effect classes consult `var(--crt)` to gate visibility and `var(--crt-scanline-opacity)` for intensity. Replace any hard-coded `display:none` with `visibility:visible` + opacity-from-token.
- `lib/tui/storage.ts`: tiny typed wrapper over `localStorage` (`get`/`set`/`watch`), namespace `daniel-cv`.
- Pre-paint script in `app/layout.tsx` reads the persisted theme and sets `document.documentElement.dataset.theme`. SSR uses `default`.
- Add a `contrastRatio(bg, fg): number` helper exported from `themes.ts` for the test below.

**Patterns to follow:**
- Tailwind v4 `@theme` syntax already used in `app/globals.css`.
- localStorage persistence pattern in `components/Terminal.tsx`.

**Test scenarios:**
- Happy path: every theme exposes the full token set (no missing keys).
- Happy path: `contrastRatio(theme.bg, theme.fg) >= 4.5` for every theme (WCAG AA body text).
- Happy path: `contrastRatio(theme.bg, theme.muted) >= 3` (WCAG AA large/UI).
- Edge case: `storage.get("theme")` returns `default` when localStorage is empty or contains an unknown id.
- Edge case: setting an unknown theme falls back to `default` and emits no exception.

**Verification:**
- `npm run lint && npx tsc --noEmit` clean.
- Manually open each theme via temporary `data-theme` attr in devtools; CRT visibility matches the per-theme flag; no token resolves to `unset`.

---

- U2. **TUI layout primitives**

**Goal:** Build the static three-region shell (sidebar + content pane + status line) plus the box-drawing primitive, with hard-coded placeholder content. No interactivity yet.

**Requirements:** R1, R3

**Dependencies:** U1

**Files:**
- Create: `components/tui/Tui.tsx`
- Create: `components/tui/Frame.tsx`
- Create: `components/tui/Sidebar.tsx`
- Create: `components/tui/ContentPane.tsx`
- Create: `components/tui/StatusLine.tsx`
- Create: `components/tui/Box.tsx`
- Modify: `app/page.tsx` (mount `<Tui />` instead of `<Terminal />`)

**Approach:**
- `Frame` owns the grid: `grid-cols-[22ch_1fr] grid-rows-[1fr_auto]` filling viewport.
- `Sidebar` renders a vertical list of placeholder items (`whoami`, `about`, `experience (5)`, …) with one item visually highlighted as the cursor; counters come from `lib/cv-data.ts`.
- `ContentPane` renders a static placeholder block surrounded by a `Box`; reserves a 1ch right gutter for the future minimap.
- `StatusLine` renders `[NORMAL] · / · — · default · 12:34` with monospace separators; clock starts as a static placeholder (no setInterval yet).
- `Box` accepts a `title?: string` and renders top/bottom rules + side borders using `─ │ ┌ ┐ └ ┘ ├ ┤`. Width-aware via CSS, not by counting chars.
- `Tui` is the client root component (`"use client"`), composes `Frame` + `Sidebar` + `ContentPane` + `StatusLine`, accepts no props yet.
- `Terminal` and its dependencies stay in tree; `app/page.tsx` switches to `<Tui />`. Cleanup of legacy files is deferred to U8.

**Patterns to follow:**
- The current `Terminal.tsx` Tailwind class composition style for max-width and spacing.

**Test scenarios:**
- Test expectation: none — pure visual scaffolding, no behavior. Manual verification covers it.

**Verification:**
- `npm run dev` shows the new layout filling the viewport with sidebar, content placeholder, and status line.
- Responsive at desktop widths; mobile is intentionally broken until U8.
- `npm run lint && npx tsc --noEmit` clean.

---

- U3. **Modal engine + keymap dispatcher**

**Goal:** Implement the pure-logic core of the TUI: mode reducer, declarative keymap, global key listener, mode transitions, sequence support (`gg`, `G`), and `aria-live` announcements. Includes vitest infra setup.

**Requirements:** R1, R2, R3, R7

**Dependencies:** U1, U2

**Files:**
- Create: `lib/tui/mode.ts`
- Create: `lib/tui/keymap.ts`
- Create: `lib/tui/nav.ts`
- Modify: `components/tui/Tui.tsx` (use `useReducer`, attach key listener)
- Modify: `components/tui/StatusLine.tsx` (read mode + path)
- Modify: `components/tui/Sidebar.tsx` (read cursor + focus)
- Modify: `package.json` (add `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`, `@vitejs/plugin-react`; add `test` and `test:watch` scripts)
- Create: `vitest.config.ts`
- Create: `lib/tui/mode.test.ts`
- Create: `lib/tui/keymap.test.ts`

**Approach:**
- Reducer in `mode.ts`: actions `MOVE_CURSOR`, `FOCUS`, `OPEN_MODE`, `CLOSE_MODE`, `BUFFER_INPUT`, `BUFFER_BACKSPACE`, `EXEC`, `DRILL_IN`, `DRILL_OUT`, `SET_THEME`, `FLASH`, `TICK_FLASH_EXPIRE`. Pure; no I/O.
- `keymap.ts`: `bindings: Record<Mode, Binding[]>` where `Binding = { keys: string[]; sequence?: string[]; when?: (s) => boolean; toAction: (s) => Action }`. Exports `resolve(state, event): Action | null`.
- Sequence support: in NORMAL, when state.pendingPrefix is non-empty, prepend it; clear after timeout (~700ms) or on non-matching key.
- `nav.ts`: declarative top-level item list with id, label, counter source, and `drillable: boolean`. Cursor index is bounded.
- `Tui.tsx` adds `useReducer(modeReducer, initialState)` and a `useEffect` that attaches/cleans up `keydown`.
- Mode change triggers an `aria-live="polite"` region update inside `StatusLine` ("entered command mode", "back to normal").
- `prefers-reduced-motion` detection lives in initialState.
- vitest config uses `jsdom`, `globals: true`, glob `lib/**/*.test.ts`.

**Execution note:** Implement the reducer test-first. The reducer is small and pure; failing tests are the cleanest spec for what every action means.

**Patterns to follow:**
- The cycle-autocomplete state pattern from `components/Terminal.tsx` (case-insensitive longest-common-prefix + cycle) — reused later in U5/U6, but the immutability discipline starts here.

**Test scenarios (reducer):**
- Happy path: `OPEN_MODE("COMMAND")` from NORMAL transitions mode to COMMAND with empty buffer.
- Happy path: `CLOSE_MODE` from COMMAND returns to NORMAL and clears buffer.
- Happy path: `MOVE_CURSOR(+1)` advances within bounds; saturates at the last item.
- Happy path: `DRILL_IN("scrum-inc")` pushes to navStack; `DRILL_OUT` pops; `DRILL_OUT` from depth 0 is a no-op.
- Edge case: `OPEN_MODE("HELP")` is idempotent (already in HELP yields same state).
- Edge case: `SET_THEME(unknownId)` is rejected; theme stays.
- Edge case: `FLASH` overwrites previous flash; `TICK_FLASH_EXPIRE` clears it after timeout.

**Test scenarios (keymap):**
- Happy path: `j` in NORMAL resolves to `MOVE_CURSOR(+1)`.
- Happy path: `:` in NORMAL resolves to `OPEN_MODE("COMMAND")`.
- Happy path: `gg` resolves to "go top" only after both `g` keys land within the prefix window; a single `g` is a no-op.
- Happy path: in SEARCH, printable keys append; `Backspace` pops; `Enter` resolves to `EXEC`.
- Edge case: `Ctrl+L` always resolves to `REDRAW` regardless of mode.
- Error path: in HELP, all printable keys are absorbed (no nav happens behind the overlay).

**Verification:**
- `npm test` green.
- Manually: pressing `:` shows COMMAND mode in the status line and an empty buffer indicator; pressing `j`/`k` moves the sidebar cursor; pressing `gg` jumps to first item; pressing `?` toggles HELP placeholder; ESC always returns to NORMAL.
- `npm run lint && npx tsc --noEmit` clean.

---

- U4. **Section IA, sidebar wiring, drill-down rendering**

**Goal:** Connect the modal engine to actual content. Render every section in the content pane, with k9s-style drill-down for `experience`, `skills`, `certifications`. Includes the ASCII charts.

**Requirements:** R1, R2

**Dependencies:** U2, U3

**Files:**
- Create: `components/tui/sections/Whoami.tsx`
- Create: `components/tui/sections/About.tsx`
- Create: `components/tui/sections/Experience.tsx`
- Create: `components/tui/sections/Skills.tsx`
- Create: `components/tui/sections/Certifications.tsx`
- Create: `components/tui/sections/Education.tsx`
- Create: `components/tui/sections/Contact.tsx`
- Create: `components/tui/sections/Social.tsx`
- Create: `components/tui/sections/Cv.tsx`
- Create: `components/tui/charts/TenureBar.tsx`
- Create: `components/tui/charts/DensityBar.tsx`
- Create: `components/tui/charts/Timeline.tsx`
- Modify: `components/tui/Sidebar.tsx` (collapsible groups, counters, focus visuals)
- Modify: `components/tui/ContentPane.tsx` (route by `state.navStack`)
- Modify: `lib/tui/nav.ts` (per-section drill metadata)

**Approach:**
- `nav.ts` exports a `route(navStack: string[]): RouteResolution` helper that maps the stack to either a top-level section component or a list/detail combination.
- `ContentPane` reads `navStack` from state and renders the resolved component. Every section component is a pure function of `cv-data.ts` and `state` — no local state.
- `Experience.tsx` exports `<ExperienceList />` and `<ExperienceDetail jobId>`; `ContentPane` picks one based on stack depth. Same shape for `Skills` (`group`) and `Certifications` (cert id).
- Drill-down opacity transition via a CSS variable on `ContentPane` driven by `prefers-reduced-motion`.
- `TenureBar` computes tenure in months between `start` and `end` (handling `Present`) and renders Unicode bar at that ratio. Cap at the longest job.
- `DensityBar` renders a length proportional to skill-group item count.
- `Timeline` renders a horizontal year axis with dots for `education` periods.
- `Sidebar` shows expand/collapse state for `experience`/`skills`/`certs`; counters come from `cv-data.ts`. Cursor is rendered as `▶` (or theme-supplied icon).

**Patterns to follow:**
- Content shape rendering style from `lib/commands.tsx` (the section render functions). Port semantics, drop the prompt frame.

**Test scenarios:**
- Test expectation: visual + integration verification only. Section components are pure renderers of `cv-data.ts`; drill-down logic was tested at the reducer level in U3.
- Edge case (manual): drilling into a missing job id (e.g., via stale state) renders a "no record" inline state, not a crash.

**Verification:**
- `npm run dev`: every section reachable via sidebar; drill-down shows job/cert detail; ESC pops; counters match `cv-data.ts`; no flash of unstyled content on theme switch.
- `npm run lint && npx tsc --noEmit` clean.

---

- U5. **Ex-command bar (`:`)**

**Goal:** Implement the COMMAND mode bar — autocomplete cycle, command parser, error UX, and the full command surface (sections, theme, tour, help, clear, redraw).

**Requirements:** R1, R3, R4, R8

**Dependencies:** U3, U4

**Files:**
- Create: `components/tui/CommandBar.tsx`
- Modify: `components/tui/Frame.tsx` (mount CommandBar conditionally on `mode === "COMMAND"`)
- Modify: `components/tui/StatusLine.tsx` (render flash warnings)
- Modify: `lib/tui/keymap.ts` (COMMAND-mode bindings)
- Modify: `lib/tui/mode.ts` (handle `EXEC` semantics for parsed commands)
- Modify: `lib/tui/nav.ts` (command registry: name, args, action factory)

**Approach:**
- Command registry is a flat array of `{ name, aliases, args: ArgSpec[], run(state, args): Action[] }`.
- Commands: `:whoami`, `:about`, `:experience [n|id]`, `:skills [group]`, `:certs`, `:education`, `:contact`, `:social`, `:cv`, `:theme [name]`, `:tour`, `:help`, `:clear`, `:redraw`.
- Tab autocomplete inside `:` mirrors the case-insensitive longest-common-prefix + cycle pattern from `components/Terminal.tsx`. Second-level autocomplete completes args (job ids for `:experience`, theme names for `:theme`, group names for `:skills`).
- Errors: invalid command or arg dispatches `FLASH({ kind: "warn", text })` and keeps the command in the buffer. The flash auto-expires after 3s via a timer in `Tui.tsx`.
- `:tour` plays the sequence `whoami → about → experience → skills → certifications → education → contact` by dispatching `EXEC` actions on a timer; any keypress dispatches `FLASH` (`tour aborted`) and stops the timer.
- The bar is rendered as a fixed line above the status line when COMMAND mode is active. Buffer is shown with a blinking cursor.

**Patterns to follow:**
- `components/Terminal.tsx` autocomplete cycle (lines that compute longest common prefix, the cycle index, the Tab vs Shift+Tab direction).

**Test scenarios (command parser):**
- Happy path: `:experience` → `OPEN_SECTION("experience")`.
- Happy path: `:experience 1` → `OPEN_SECTION("experience"), DRILL_IN("scrum-inc")` (mapped by index).
- Happy path: `:theme tokyo-night` → `SET_THEME("tokyo-night")`.
- Happy path: `:theme` (no arg) → cycles to next theme.
- Edge case: `:experience 99` → `FLASH({ kind: "warn", text: "no record" })`; buffer preserved.
- Edge case: `:bogus` → `FLASH({ kind: "warn", text: "unknown command" })`; buffer preserved.
- Edge case: empty buffer + Enter → `CLOSE_MODE` (no flash).

**Test scenarios (autocomplete):**
- Happy path: `:e` Tab cycles among `experience`, `education` (and aliases) case-insensitively; `:E` behaves identically.
- Happy path: `:experience ` Tab lists job ids (`scrum-inc`, `ufm`, …); cycle works.
- Edge case: no matches → no buffer change, no crash.

**Verification:**
- Manual: `:`, type `theme `, Tab cycles theme names, `Enter` applies. `:experience 99` flashes amber for 3s then clears. `:tour` runs through and is interruptible.
- `npm test && npm run lint && npx tsc --noEmit` clean.

---

- U6. **Search overlay (`/`) + help overlay (`?`)**

**Goal:** Add global fuzzy search across commands and section content, plus a help overlay listing keymap and `:` commands.

**Requirements:** R1, R2

**Dependencies:** U3, U4, U5

**Files:**
- Create: `lib/tui/search.ts`
- Create: `components/tui/SearchOverlay.tsx`
- Create: `components/tui/HelpOverlay.tsx`
- Modify: `components/tui/Frame.tsx` (mount overlays conditional on mode)
- Modify: `lib/tui/keymap.ts` (SEARCH and HELP bindings)
- Create: `lib/tui/search.test.ts`

**Approach:**
- Build a one-time content index from `lib/cv-data.ts` and the command registry: array of `{ kind: "command" | "section" | "job" | "skill" | "cert", path: string[], title: string, body: string }`.
- `search.ts` exposes `rank(query, index): RankedHit[]` using substring-with-position-score (earlier match position wins; longer match boosts; case-insensitive).
- `SearchOverlay` renders a floating box (centered, ~70ch wide) with the query, top 8 hits, kind badge + path. `↑/↓` selects; `Enter` dispatches the hit's action (jump to section + drill if applicable); `ESC` closes.
- `HelpOverlay` renders a static keymap and `:` command reference, scrollable. `?` toggles; `ESC` closes; all printable keys absorbed.
- Both overlays trap focus; the underlying TUI continues to render but is not interactive.

**Patterns to follow:**
- The cycle-list visual style from the autocomplete UI in `components/Terminal.tsx`.

**Test scenarios (search ranker):**
- Happy path: query "exp" returns `experience` command before any job hit.
- Happy path: query "scrum" returns the `scrum-inc` job (earlier match position wins).
- Happy path: query "DORA" matches inside the Scrum Inc bullet body and surfaces it.
- Edge case: empty query returns no hits, not all hits.
- Edge case: query with no matches returns an empty array.
- Edge case: case-insensitive — `EXP` and `exp` rank identically.

**Verification:**
- Manual: `/` opens overlay, type "exp", `Enter` opens experience; `?` shows the keymap; `ESC` closes either.
- `npm test && npm run lint && npx tsc --noEmit` clean.

---

- U7. **Boot motd, minimap, transitions**

**Goal:** Final polish layer — boot animation, scroll-position minimap on the right edge of the content pane, drill-down opacity transition with motion-reduction respect.

**Requirements:** R1, R6

**Dependencies:** U2, U4

**Files:**
- Create: `components/tui/Boot.tsx`
- Modify: `components/tui/Tui.tsx` (mount Boot for ~1.2s before normal flow)
- Modify: `components/tui/ContentPane.tsx` (minimap rail + transition class)
- Modify: `app/globals.css` (transition keyframes; motd timing)

**Approach:**
- `Boot.tsx` renders a 4-line motd: hostname/uptime/mode/keymap-hint, plus a compact ASCII banner. It's mounted by `Tui` for ~1.2s on first paint (`useEffect` flips a `booted` flag). `prefers-reduced-motion` makes it instant.
- Minimap is a 1ch-wide column on the right of `ContentPane` rendered with thin block characters; reflects the scroll fraction of the content pane via a `ResizeObserver` + `scroll` listener on the pane element.
- Drill-down transition: opacity 0 → 1 over 100ms when `navStack` length changes, gated by `prefers-reduced-motion`.

**Patterns to follow:**
- The current CRT turn-on animation pattern in `app/globals.css` (cubic-bezier, scaleY/scaleX) — reuse the discipline of single-paint, no-interaction-jank.

**Test scenarios:**
- Test expectation: visual + manual. Reduced-motion behavior is verified with the OS setting flipped.

**Verification:**
- Manual: hard refresh shows the motd briefly then transitions to NORMAL; minimap moves as I scroll; with `prefers-reduced-motion` enabled, no animations fire.
- `npm run lint && npx tsc --noEmit` clean.

---

- U8. **Mobile graceful degradation, legacy cleanup, OG refresh**

**Goal:** Make the TUI survive mobile viewports without losing access; remove the deprecated shell and its dependencies; refresh the OG image to depict the TUI.

**Requirements:** R5, R8

**Dependencies:** U2, U3, U4, U5, U6, U7

**Files:**
- Modify: `app/globals.css` (responsive sidebar drawer, status-line collapse rules)
- Modify: `components/tui/Frame.tsx` (drawer toggle wiring)
- Modify: `app/opengraph-image.tsx` (new visual)
- Modify: `app/layout.tsx` (metadata polish if needed)
- Modify: `README.md` (drop shell-era language, document keymap and themes)
- Delete: `components/Terminal.tsx`
- Delete: `components/MatrixRain.tsx`
- Delete: `lib/commands.tsx`

**Approach:**
- `<720px`: sidebar collapses to a left-edge drawer. `Tab` (or single tap on a left-edge handle) opens it; tapping outside closes it. Content pane fills the viewport. Status line drops everything except `[mode] · theme`.
- `:` and `/` modal bars work on mobile; the OS soft keyboard appears when COMMAND/SEARCH mode is active.
- OG image: same `next/og` route, redrawn to show sidebar + content + status with the new typography. Use the `default` theme palette baked into the image.
- Deletes happen last to avoid breaking imports during the implementation of earlier units.

**Patterns to follow:**
- Existing `app/opengraph-image.tsx` for `next/og` div-with-explicit-display constraints.

**Test scenarios:**
- Test expectation: manual viewport verification; deletions verified by absence of imports.
- Edge case (manual): in `<720px`, sidebar drawer can be opened, an item selected, drawer closes, content pane shows the section.

**Verification:**
- Manual responsive check at 375×667, 768×1024, 1440×900.
- `npm run build` succeeds with the legacy files removed (no dangling imports).
- `npm run lint && npx tsc --noEmit` clean.
- `GET /opengraph-image` returns a 1200×630 PNG depicting the new TUI.

---

## System-Wide Impact

- **Interaction graph:** Single global `keydown` listener feeds the reducer; overlays absorb keys when active. CRT effects move from CSS-class-driven to per-theme CSS-variable-driven.
- **Error propagation:** All user-visible errors flow through `FLASH({ kind: "warn", … })` rendered in the status line. No try/catch in the reducer; pure functions return current state on unknown actions.
- **State lifecycle risks:** Theme persistence happens client-side only; SSR uses `default`. Pre-paint script avoids theme flash.
- **API surface parity:** The OG route signature (`app/opengraph-image.tsx` returning `ImageResponse`) is preserved.
- **Integration coverage:** Reducer tests cover state mutations; ranker tests cover search; keymap tests cover key→action; visual coherence is manual.
- **Unchanged invariants:** `lib/cv-data.ts` shape, OG image dimensions, the `default` color palette. These are not silently restructured.

---

## Risks & Dependencies

| Risk | Mitigation |
|------|------------|
| Theme switch flashes default colors on hard refresh | Pre-paint script in `app/layout.tsx` reads localStorage and sets `data-theme` before first paint. |
| Keymap conflicts (e.g., browser intercepts `Ctrl+L`) | Mark global handler `preventDefault` for owned keys; document the override. Acceptable trade-off. |
| Sequence support (`gg`, `G`) interferes with regular nav | Prefix is cleared after 700ms; only `g` opens the prefix. Test covers single-`g` no-op. |
| Mobile soft keyboard breaks `:` UX | Manual verification at U8; if input is hidden under the keyboard, scroll input into view on focus. |
| Tailwind v4 multi-theme via custom-properties not generating utilities for swapped tokens | Verified at U1 via tsc + manual devtools inspection; if `@theme` references don't follow `[data-theme]` overrides, fall back to defining utilities per-theme using `@layer utilities`. |
| Vitest setup conflicts with Turbopack | Vitest runs node-side, isolated from Turbopack. Vite plugin only used for the test runner. |
| Cleanup unit (U8) breaks build because something still imports the legacy shell | Pre-delete grep across `app/` and `components/` for imports of removed paths; remove imports in U2-U7 as units land. |

---

## Documentation / Operational Notes

- README updated in U8 with the new keymap, theme list, and a screenshot/GIF reference (capture deferred).
- No analytics, no monitoring; the page is a static client render.
- Deployment unchanged: `vercel --prod` from the project directory (Vercel CLI install recommended; not on the critical path).

---

## Sources & References

- **Origin document:** `docs/brainstorms/tui-cv-redesign-requirements.md`
- Current implementation files (mostly being replaced): `app/page.tsx`, `app/layout.tsx`, `app/globals.css`, `app/opengraph-image.tsx`, `components/Terminal.tsx`, `components/MatrixRain.tsx`, `lib/cv-data.ts`, `lib/commands.tsx`
- Visual references: lazygit, k9s, helix, btop
- Theme palettes: gruvbox, tokyo-night, catppuccin
- Tailwind v4 multi-theme docs: https://tailwindcss.com/docs/theme
