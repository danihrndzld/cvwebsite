# TUI CV Redesign — Requirements

**Date**: 2026-05-07
**Owner**: Daniel Hernández
**Status**: Approved for planning
**Scope**: Standard (single-page UI/UX refundation, in-place stack)
**Predecessor**: current implementation in `app/`, `components/Terminal.tsx`, `components/MatrixRain.tsx`, `lib/cv-data.ts`, `lib/commands.tsx`.

## Problem

The CV today is a CRT-styled terminal **shell** — visually striking, but functionally a single-pane REPL behind a blinking cursor. For the audience the site is meant to court (senior IC technical visitors fluent with lazygit / k9s / helix / btop), the shell aesthetic stops one step short of a real TUI:

- Sections only exist in scrollback. There is no persistent map of the content.
- Navigation requires typing command names, which is slower than the modal keybinds the audience uses every day in their actual tools.
- The visual language (window-chrome dots, line prompt, hint footer) reads as "fake terminal in a webpage", not as "a TUI app I'd install".

The redesign turns the page into an actual TUI app: persistent sidebar, content pane that reacts, status line, modal commands, themes — without leaving the existing Next/React/Tailwind stack.

## Audience

- **Primary**: senior IC technical visitors. Examples: engineering managers evaluating Daniel for DevOps consulting, peer engineers, hiring tech leads. Mental model: lazygit, k9s, helix, btop, vim.
- Out of audience: recruiters with low CLI literacy, mobile-first browsers (graceful degradation only).

There is no design effort spent on discoverability rampas for non-technical visitors. If a visitor doesn't recognize `:` and `/`, they are not the visitor this site is built for.

## Success Criteria

1. **TUI fidelity**: a visitor familiar with lazygit / k9s should land and recognize the patterns without instructions — sidebar nav, modal `:` / `/` / `?`, drill-down panes, status line.
2. **Information access**: every top-level section is reachable via keyboard within ≤2 keystrokes from any state. Drill-downs (per-job, per-cert) within ≤3.
3. **Mode clarity**: at all times the status line shows the current mode (`[NORMAL]` / `[CMD]` / `[SEARCH]` / `[HELP]`). `ESC` always pops back.
4. **Theme switching feels native**: at minimum 4 themes (default emerald/pink/cyan, gruvbox-dark, tokyo-night, catppuccin-mocha), selectable via `t` and `:theme <name>`, persisted across visits.
5. **Mobile graceful degradation**: viewports `<720px` collapse the sidebar to a drawer; every section is still reachable.
6. **Motion respect**: `prefers-reduced-motion` disables transitions, CRT scanlines/glow, and the boot animation.

## Scope

### In scope

#### Layout

- Three-region layout filling the viewport:
  - **Sidebar** (left, ~22ch fixed): list of top-level sections with collapsible groups, item counters `(n)`, focus indicator, scroll if overflow.
  - **Content pane** (right, fills): the active section's render. Independent vertical scroll. Optional minimap on the right edge showing scroll position.
  - **Status line** (full-width, bottom, fixed): `[MODE] · /path/to/section · key-hints · theme · clock`.
- Boot **motd** panel on first paint: hostname, uptime, mode hint, compact ASCII banner. Animates into NORMAL mode.
- The current "window chrome" header (red/yellow/green dots + 80×40 caption) is removed; the TUI fills the viewport.

#### Modal discipline

- Four modes: `NORMAL` (default), `COMMAND` (entered with `:`), `SEARCH` (entered with `/`), `HELP` (`?` toggle).
- `ESC` always returns to NORMAL.
- `q` from a drill-down pops back; `q` from top-level NORMAL is a no-op (or a small wink).
- The status line is the source of truth for what mode is active.

#### Keymap

- **Movement**: `h j k l`, `↑ ↓ ← →`, `gg`, `G`, `Ctrl+D` / `Ctrl+U`.
- **Pane control**: `Tab` / `Shift+Tab` cycle panes; `1`–`9` jump to nth top-level section.
- **Open / back**: `Enter` opens or drills in; `ESC` / `q` pops back.
- **Modal entry**: `:` (command), `/` (search), `?` (help).
- **Theme**: `t` next theme, `T` previous theme.
- **Reflow**: `Ctrl+L` redraws / clears any sticky overlay state.

#### Information architecture

- Sidebar groups (top-level): `whoami`, `about`, `experience (5)`, `skills (8)`, `certifications (6)`, `education (2)`, `contact`, `social`, `cv`.
- Drill-down sections: `experience`, `skills`, `certifications`. Selecting a group opens a list pane in the content area; selecting an item opens a detail pane that replaces the list (k9s-style). `ESC` pops back.
- **Global search** (`/`): matches across command names, section titles, and section content (job titles, companies, skills, cert names). Results pane shows hits with section/path; `Enter` jumps.

#### Ex commands (`:`)

- Section commands: `:whoami`, `:about`, `:experience`, `:experience <n|id>`, `:skills [group]`, `:certs`, `:education`, `:contact`, `:social`, `:cv`.
- Meta: `:theme [name]` (no arg cycles), `:help`, `:clear` / `:redraw`.
- **Tab autocomplete inside `:`** — names first, then sub-args (job ids, theme names, skill groups). Case-insensitive. Common-prefix expansion + cycle, same UX as the current top-level autocomplete.

#### Visual language

- Box-drawing borders (`─ │ ┌ ┐ └ ┘ ├ ┤ ╭ ╮ ╰ ╯`) around panes and groups.
- Unicode bars (`█ ▓ ▒ ░`) for:
  - tenure inside `experience`,
  - density inside `skills`.
- Horizontal timeline inside `education`.
- Status line is a single visual line with separators.

#### Theming

- Required themes: `default` (current emerald / pink / cyan), `gruvbox-dark`, `tokyo-night`, `catppuccin-mocha`.
- Each theme exposes the same token set: `bg`, `bg-elev`, `fg`, `prompt`, `accent`, `accent-2`, `warn`, `danger`, `muted`, `grid`, `selection`, `cursor`.
- CRT effects (scanlines, vignette, glow) become a **per-theme toggle**, not a global one. `default` ships with CRT on; `gruvbox-dark` ships with CRT off.
- Persistence in `localStorage` under a single namespaced key.

#### Accessibility

- `aria-live` polite announcements on mode change.
- Visible focus ring on the active pane.
- `prefers-reduced-motion` disables transitions, CRT animations, and the boot motd animation.
- Every theme passes WCAG AA for body-text contrast on `bg`.

#### Mobile (`<720px`)

- Sidebar collapses to a drawer, openable with `Tab` or a single tap.
- Content pane fills the viewport.
- Modal commands still function; the OS soft keyboard appears when entering `:` / `/`.
- Status line collapses to `mode · theme`.

### Out of scope (v1)

- Persistent free-form REPL prompt. The shell prompt is **deprecated** in favor of `:` ex-commands.
- Mouse-first interactions beyond click-to-focus.
- TUI fidelity on `<720px` viewports — graceful degradation only.
- I18N / Spanish version.
- Analytics or visitor tracking.
- Server-side rendering of TUI state. The whole app stays client-side from first paint.
- PDF generation from the app. `public/cv.pdf` stays a static asset.
- Easter-egg commands (`matrix`, `sudo`, `coffee`). Kept only if porting is trivial; not a goal.

## Key Decisions

- **Multi-pane TUI replaces the shell.** Single-pane REPL is removed; sidebar / content / status layout is the new default.
- **Modal discipline.** Four modes, `ESC` always exits, status line always reflects mode.
- **k9s-style drill-down for collection sections.** `experience`, `skills`, `certifications` collapse into list panes that drill into detail panes inside the content pane.
- **Themes are first-class.** At least four; CRT effects are a per-theme property, not a global toggle.
- **Stack stays.** No xterm.js, no React-TUI lib. Box-drawing chars + Unicode bars on top of the existing Next 16 / React 19 / Tailwind v4 setup. Optional `fuzzysort` only if global `/` clearly needs it.

## Assumptions

- The audience composition (senior IC technical) is correct. If site analytics later contradict this, the REPL may need to come back as an opt-in `:repl` command.
- The current `lib/cv-data.ts` shape is rich enough to drive list and detail panes without restructure. Validated at planning time.
- The OG image route (`app/opengraph-image.tsx`) stays. Its visual is updated to match the new TUI look but the route signature does not change.
- Tailwind v4 theme tokens can host multiple swappable palettes via CSS custom properties on `:root` / `[data-theme]`, without breaking the build.

## Open Questions (resolved by `ce-plan`)

- Exact hex values per theme and the contrast audit table.
- ASCII charts: hand-rolled vs a tiny lib. Default lean: hand-rolled.
- Fuzzy search algorithm: substring vs `fuzzysort`. Default lean: substring first, swap if it feels weak.
- Drill-down transition style: instant / slide / fade. Default lean: instant + 100 ms opacity.
- Boot motd content and length. Default lean: 4 lines + banner.
- Error UX for `:` arg failures (`:experience 99` → "no record", `:theme bogus` → "unknown theme"). Inline in the content pane vs status-line warning.
- Fate of the existing `tour`, `matrix`, `sudo`, `coffee` commands. Default lean: `tour` survives as `:tour`; the others archive.

## References

- **Inspirations**: lazygit, k9s, helix, btop. Theme palettes: gruvbox, tokyo-night, catppuccin.
- **Current implementation**: `app/page.tsx`, `app/layout.tsx`, `app/globals.css`, `app/opengraph-image.tsx`, `components/Terminal.tsx`, `components/MatrixRain.tsx`, `lib/cv-data.ts`, `lib/commands.tsx`.
- **Original aesthetic reference**: https://axjns.dev (the shell ancestor — explicitly being moved past).
