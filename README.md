# daniel.hernandez — interactive TUI CV

An interactive terminal-UI CV inspired by lazygit, k9s, helix, and btop.
Built with Next.js 16 + React 19 + Tailwind v4 + TypeScript.

## Try it

<!-- Live URL — deploy to Vercel and paste here -->

## Local dev

```bash
npm install
npm run dev   # http://localhost:3000
```

## Keymap

### NORMAL

| Key | Action |
|-----|--------|
| `j` / `k` / `↓` / `↑` | Move cursor down / up |
| `h` / `l` / `←` / `→` | Focus sidebar / content |
| `Tab` | Cycle focus (mobile: toggle sidebar drawer) |
| `gg` / `G` | Jump to top / bottom |
| `Enter` | Open section / drill in |
| `ESC` / `q` | Pop drill-down (or close overlay) |
| `:` | Command mode |
| `/` | Search mode |
| `?` | Help overlay |
| `t` / `T` | Next / previous theme |
| `Ctrl+L` / `Cmd+L` | Redraw |

### COMMAND (`:`)

| Key | Action |
|-----|--------|
| `Enter` | Run command |
| `Tab` / `Shift+Tab` | Autocomplete (case-insensitive, cycles) |
| `ESC` | Cancel |

### SEARCH (`/`)

| Key | Action |
|-----|--------|
| `↓` / `↑` | Select result |
| `Enter` | Open selected |
| `ESC` | Cancel |

## :commands

| Command | Description |
|---------|-------------|
| `:whoami` | One-line identity |
| `:about` | Short bio |
| `:experience [n\|id]` | Work history or detail for role n/id |
| `:skills [group]` | Skills by group |
| `:certs [id]` / `:certifications [id]` | Certifications |
| `:education` | Education |
| `:contact` | Contact info |
| `:social` | Social links |
| `:cv` | Link to PDF CV |
| `:theme [name]` | Switch theme (cycles when no arg) |
| `:tour` | Guided 7-step replay |
| `:help` | Show help overlay |
| `:clear` | Clear state |
| `:redraw` | Redraw screen |

## Themes

| Name | Style |
|------|-------|
| `default` | Emerald CRT — scanlines + glow |
| `gruvbox-dark` | Warm retro earth tones |
| `tokyo-night` | Cool blue-purple night |
| `catppuccin-mocha` | Soft pastel dark — light CRT |

Switch with `t` / `T` or `:theme <name>`. Theme persists in `localStorage`.

## Stack

- **Next.js 16** — App Router, Turbopack
- **React 19** — client-side TUI state
- **Tailwind v4** — CSS custom properties for per-theme tokens
- **TypeScript** — strict mode throughout
- **vitest + RTL + jsdom** — unit tests for pure logic
- **next/og** — opengraph image (static prerender)
- Zero new runtime dependencies for the TUI itself

## Project layout

```
app/
  layout.tsx               metadata + font
  page.tsx                 mounts <Tui />
  globals.css              Tailwind v4 theme tokens + CRT effects + mobile layout
  opengraph-image.tsx      OG image (next/og, static prerender)
components/tui/
  Tui.tsx                  root component — state, keymap, boot
  Frame.tsx                3-region grid (sidebar · content · status)
  Sidebar.tsx              nav list + mobile drawer support
  ContentPane.tsx          section renderer + drill-down stack
  StatusLine.tsx           mode · path · hints · theme
  CommandBar.tsx           : ex-command input with autocomplete
  SearchOverlay.tsx        / fuzzy search overlay
  HelpOverlay.tsx          ? keymap reference
  Boot.tsx                 MOTD boot animation
  sections/                one file per CV section
  charts/                  ASCII density, tenure, timeline charts
lib/tui/
  mode.ts                  modal reducer (NORMAL/COMMAND/SEARCH/HELP)
  keymap.ts                declarative keymap table
  commands.ts              :command registry
  nav.ts                   sidebar nav items
  search.ts                substring fuzzy ranker
  themes.ts                theme list + contrast helpers
  storage.ts               localStorage persistence
lib/
  cv-data.ts               CV content — single source of truth
```

## Deploy

```bash
npm i -g vercel
vercel --prod
```
