import type { Action, State } from "./mode";
import type { ThemeId } from "./themes";
import { THEMES } from "./themes";
import {
  jobs,
  skills,
  certifications,
} from "@/lib/cv-data";
import { slugify } from "./nav";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ArgSpec = {
  name: string;
  optional?: boolean;
  /** Returns candidates for second-level autocomplete given the partial arg. */
  complete?: (state: State, partial: string) => string[];
};

export type RunResult =
  | { kind: "actions"; actions: Action[] }
  | { kind: "error"; text: string }
  | { kind: "tour"; steps: string[] };

export type CommandSpec = {
  name: string;
  aliases?: string[];
  hint?: string;
  args?: ArgSpec[];
  run(state: State, args: string[], now: number): RunResult;
};

export type AutocompleteResult = {
  buffer: string;
  cycle?: { matches: string[]; index: number };
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const THEME_ORDER: ThemeId[] = Object.keys(THEMES) as ThemeId[];

function nextThemeAfter(current: ThemeId): ThemeId {
  const i = THEME_ORDER.indexOf(current);
  const safeI = i === -1 ? 0 : i;
  return THEME_ORDER[(safeI + 1) % THEME_ORDER.length];
}

function isThemeIdLocal(s: string): s is ThemeId {
  return THEME_ORDER.includes(s as ThemeId);
}

/** Slug-ish lookup of a skill group: matches slugify(group) or raw group case-insensitively. */
function skillGroupBySlug(slug: string) {
  const target = slug.toLowerCase();
  return skills.find(
    (g) => slugify(g.group) === target || g.group.toLowerCase() === target,
  );
}

function jobByIdOrIndex(arg: string) {
  // Try numeric index first.
  if (/^\d+$/.test(arg)) {
    const n = parseInt(arg, 10);
    if (n >= 1 && n <= jobs.length) {
      return jobs[n - 1];
    }
    return null;
  }
  return jobs.find((j) => j.id === arg.toLowerCase()) ?? null;
}

function certByIdLocal(id: string) {
  const target = id.toLowerCase();
  return certifications.find(
    (c) => slugify(c.name) === target || c.name.toLowerCase() === target,
  );
}

// ---------------------------------------------------------------------------
// Tour steps (used by `:tour`)
// ---------------------------------------------------------------------------

export const TOUR_STEPS: string[] = [
  "whoami",
  "about",
  "experience",
  "skills",
  "certifications",
  "education",
  "contact",
];

// ---------------------------------------------------------------------------
// Command registry
// ---------------------------------------------------------------------------

export const commands: CommandSpec[] = [
  {
    name: "whoami",
    hint: "open whoami section",
    run: () => ({
      kind: "actions",
      actions: [{ type: "OPEN_SECTION", id: "whoami" }],
    }),
  },
  {
    name: "about",
    hint: "open about section",
    run: () => ({
      kind: "actions",
      actions: [{ type: "OPEN_SECTION", id: "about" }],
    }),
  },
  {
    name: "experience",
    hint: "open experience [n|id]",
    args: [
      {
        name: "n|id",
        optional: true,
        complete: (_state, partial) => {
          const lc = partial.toLowerCase();
          return jobs.map((j) => j.id).filter((id) => id.startsWith(lc));
        },
      },
    ],
    run: (_state, args) => {
      if (args.length === 0) {
        return {
          kind: "actions",
          actions: [{ type: "OPEN_SECTION", id: "experience" }],
        };
      }
      const target = jobByIdOrIndex(args[0]);
      if (!target) return { kind: "error", text: "no record" };
      return {
        kind: "actions",
        actions: [
          { type: "OPEN_SECTION", id: "experience" },
          { type: "DRILL_IN", id: target.id },
        ],
      };
    },
  },
  {
    name: "skills",
    hint: "open skills [group]",
    args: [
      {
        name: "group",
        optional: true,
        complete: (_state, partial) => {
          const lc = partial.toLowerCase();
          return skills
            .map((g) => slugify(g.group))
            .filter((s) => s.startsWith(lc));
        },
      },
    ],
    run: (_state, args) => {
      if (args.length === 0) {
        return {
          kind: "actions",
          actions: [{ type: "OPEN_SECTION", id: "skills" }],
        };
      }
      const group = skillGroupBySlug(args[0]);
      if (!group) return { kind: "error", text: "no record" };
      return {
        kind: "actions",
        actions: [
          { type: "OPEN_SECTION", id: "skills" },
          { type: "DRILL_IN", id: slugify(group.group) },
        ],
      };
    },
  },
  {
    name: "certifications",
    aliases: ["certs"],
    hint: "open certifications [id]",
    args: [
      {
        name: "id",
        optional: true,
        complete: (_state, partial) => {
          const lc = partial.toLowerCase();
          return certifications
            .map((c) => slugify(c.name))
            .filter((s) => s.startsWith(lc));
        },
      },
    ],
    run: (_state, args) => {
      if (args.length === 0) {
        return {
          kind: "actions",
          actions: [{ type: "OPEN_SECTION", id: "certifications" }],
        };
      }
      const cert = certByIdLocal(args[0]);
      if (!cert) return { kind: "error", text: "no record" };
      return {
        kind: "actions",
        actions: [
          { type: "OPEN_SECTION", id: "certifications" },
          { type: "DRILL_IN", id: slugify(cert.name) },
        ],
      };
    },
  },
  {
    name: "education",
    hint: "open education section",
    run: () => ({
      kind: "actions",
      actions: [{ type: "OPEN_SECTION", id: "education" }],
    }),
  },
  {
    name: "contact",
    hint: "open contact section",
    run: () => ({
      kind: "actions",
      actions: [{ type: "OPEN_SECTION", id: "contact" }],
    }),
  },
  {
    name: "social",
    hint: "open social section",
    run: () => ({
      kind: "actions",
      actions: [{ type: "OPEN_SECTION", id: "social" }],
    }),
  },
  {
    name: "cv",
    hint: "open cv section",
    run: () => ({
      kind: "actions",
      actions: [{ type: "OPEN_SECTION", id: "cv" }],
    }),
  },
  {
    name: "theme",
    hint: "set or cycle theme",
    args: [
      {
        name: "name",
        optional: true,
        complete: (_state, partial) => {
          const lc = partial.toLowerCase();
          return THEME_ORDER.filter((t) => t.startsWith(lc));
        },
      },
    ],
    run: (state, args) => {
      if (args.length === 0) {
        const next = nextThemeAfter(state.theme);
        return {
          kind: "actions",
          actions: [{ type: "SET_THEME", id: next }],
        };
      }
      const id = args[0].toLowerCase();
      if (!isThemeIdLocal(id)) return { kind: "error", text: "unknown theme" };
      return {
        kind: "actions",
        actions: [{ type: "SET_THEME", id }],
      };
    },
  },
  {
    name: "tour",
    hint: "replay a guided tour",
    run: () => ({ kind: "tour", steps: TOUR_STEPS }),
  },
  {
    name: "help",
    hint: "show help overlay",
    run: () => ({
      kind: "actions",
      actions: [{ type: "OPEN_MODE", mode: "HELP" }],
    }),
  },
  {
    name: "clear",
    hint: "clear and redraw",
    run: () => ({
      kind: "actions",
      actions: [{ type: "REDRAW" }],
    }),
  },
  {
    name: "redraw",
    hint: "redraw screen",
    run: () => ({
      kind: "actions",
      actions: [{ type: "REDRAW" }],
    }),
  },
];

// ---------------------------------------------------------------------------
// Lookup
// ---------------------------------------------------------------------------

export function lookup(name: string): CommandSpec | undefined {
  const lc = name.toLowerCase();
  for (const c of commands) {
    if (c.name === lc) return c;
    if (c.aliases?.includes(lc)) return c;
  }
  return undefined;
}

/** All command names + aliases, lowercased, deduped. */
function allCommandNames(): string[] {
  const out: string[] = [];
  for (const c of commands) {
    out.push(c.name);
    if (c.aliases) for (const a of c.aliases) out.push(a);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Parser
// ---------------------------------------------------------------------------

/**
 * Parse a buffer like "experience 1" into { name, args }.
 * Returns null for empty/whitespace input.
 * Strips leading colon if present (callers may include or omit it).
 */
export function parse(
  buffer: string,
): { name: string; args: string[] } | null {
  let trimmed = buffer.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith(":")) trimmed = trimmed.slice(1).trim();
  if (!trimmed) return null;
  const parts = trimmed.split(/\s+/);
  const [name, ...args] = parts;
  return { name: name.toLowerCase(), args };
}

// ---------------------------------------------------------------------------
// Autocomplete
// ---------------------------------------------------------------------------

function longestCommonPrefix(words: string[]): string {
  if (words.length === 0) return "";
  const lc = words.map((w) => w.toLowerCase());
  let i = 0;
  outer: for (; i < lc[0].length; i++) {
    const ch = lc[0][i];
    for (let j = 1; j < lc.length; j++) {
      if (lc[j][i] !== ch) break outer;
    }
  }
  return lc[0].slice(0, i);
}

/**
 * Compute the next buffer state for a Tab autocomplete invocation.
 *
 * - When the buffer has no trailing space, completes the command name (or
 *   alias) — case-insensitive longest-common-prefix; returns matches list
 *   when there are >=2 candidates so the caller can render and cycle.
 * - When there is a trailing space, the active token is the current arg of
 *   the looked-up command; uses the spec's `complete` hook.
 */
export function autocomplete(
  buffer: string,
  state: State,
): AutocompleteResult {
  // Normalise leading colon.
  const stripped = buffer.startsWith(":") ? buffer.slice(1) : buffer;
  const colonPrefix = buffer.startsWith(":") ? ":" : "";

  // Decide whether we're completing a name (no whitespace yet) or an arg.
  const hasSpace = /\s/.test(stripped);

  if (!hasSpace) {
    // Command-name autocomplete.
    const partial = stripped.toLowerCase();
    const all = allCommandNames();
    const matches = all.filter((n) => n.startsWith(partial));
    if (matches.length === 0) {
      return { buffer };
    }
    if (matches.length === 1) {
      return { buffer: colonPrefix + matches[0] };
    }
    // Multiple — extend to LCP if possible, surface match list for cycle.
    const lcp = longestCommonPrefix(matches);
    const nextBuffer =
      lcp.length > partial.length ? colonPrefix + lcp : buffer;
    return {
      buffer: nextBuffer,
      cycle: { matches, index: -1 },
    };
  }

  // Arg autocomplete. Trim trailing whitespace before splitting so the
  // empty token that `split(/\s+/)` would otherwise leave behind doesn't
  // skew the arg index; `endsInSpace` carries the "user just typed space"
  // signal independently.
  const trimmed = stripped.trimEnd();
  const endsInSpace = stripped.length > trimmed.length;
  const parts = trimmed.split(/\s+/);
  const cmdName = parts[0];
  const spec = lookup(cmdName);
  if (!spec || !spec.args || spec.args.length === 0) {
    return { buffer };
  }

  // Determine which arg index is active.
  // After "experience " — parts=["experience"], endsInSpace=true → arg 0, partial=""
  // After "experience scr" — parts=["experience","scr"], endsInSpace=false → arg 0, partial="scr"
  const rawArgsIncludingPartial = parts.slice(1);
  let argIndex: number;
  let partial: string;
  if (endsInSpace) {
    argIndex = rawArgsIncludingPartial.length;
    partial = "";
  } else {
    argIndex = Math.max(0, rawArgsIncludingPartial.length - 1);
    partial = rawArgsIncludingPartial[argIndex] ?? "";
  }

  const argSpec = spec.args[argIndex];
  if (!argSpec || !argSpec.complete) {
    return { buffer };
  }

  const candidates = argSpec.complete(state, partial.toLowerCase());
  if (candidates.length === 0) {
    return { buffer };
  }

  // Compose helper: rebuild buffer with the chosen completion.
  const finishedArgs = endsInSpace
    ? rawArgsIncludingPartial
    : rawArgsIncludingPartial.slice(0, argIndex);
  const argsPrefix = finishedArgs.length > 0 ? finishedArgs.join(" ") + " " : "";

  if (candidates.length === 1) {
    return {
      buffer: `${colonPrefix}${cmdName} ${argsPrefix}${candidates[0]}`,
    };
  }

  const lcp = longestCommonPrefix(candidates);
  const nextBuffer =
    lcp.length > partial.length
      ? `${colonPrefix}${cmdName} ${argsPrefix}${lcp}`
      : buffer;
  return {
    buffer: nextBuffer,
    cycle: { matches: candidates, index: -1 },
  };
}

/**
 * Cycle helper for Tab presses after the initial autocomplete. Given the
 * current cycle state and direction, returns the new buffer and updated
 * cycle index.
 */
export function cycleAutocomplete(
  buffer: string,
  cycle: { matches: string[]; index: number },
  dir: 1 | -1,
): { buffer: string; cycle: { matches: string[]; index: number } } {
  const len = cycle.matches.length;
  if (len === 0) return { buffer, cycle };

  const colonPrefix = buffer.startsWith(":") ? ":" : "";
  const stripped = buffer.startsWith(":") ? buffer.slice(1) : buffer;
  const hasSpace = /\s/.test(stripped);

  const next = (cycle.index + dir + len) % len;
  const choice = cycle.matches[next];

  if (!hasSpace) {
    return {
      buffer: colonPrefix + choice,
      cycle: { matches: cycle.matches, index: next },
    };
  }

  // Arg cycle — replace the trailing token. Mirror the trim-before-split
  // strategy from `autocomplete` so trailing whitespace doesn't leak an
  // empty token into `finishedArgs`.
  const trimmed = stripped.trimEnd();
  const endsInSpace = stripped.length > trimmed.length;
  const parts = trimmed.split(/\s+/);
  const cmdName = parts[0];
  const finishedArgs = endsInSpace ? parts.slice(1) : parts.slice(1, -1);
  const argsPrefix = finishedArgs.length > 0 ? finishedArgs.join(" ") + " " : "";
  return {
    buffer: `${colonPrefix}${cmdName} ${argsPrefix}${choice}`,
    cycle: { matches: cycle.matches, index: next },
  };
}
