import type { Action } from "./mode";
import { items as navItems, slugify } from "./nav";
import { commands, lookup } from "./commands";
import { jobs, skills, certifications } from "@/lib/cv-data";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type SearchKind = "command" | "section" | "job" | "skill" | "cert";

export type IndexedItem = {
  kind: SearchKind;
  /** Stable id used to build the dispatched action. */
  id: string;
  /** Human-facing title in the result row. */
  title: string;
  /** Free-text searched body (job bullets, group items, cert names…). */
  body: string;
  /** Breadcrumb shown in the result row (e.g. ["experience", "scrum-inc"]). */
  path: string[];
  // Pre-lowercased copies for case-insensitive matching.
  titleLc: string;
  bodyLc: string;
};

export type RankedHit = IndexedItem & { score: number };

// ---------------------------------------------------------------------------
// Index construction (one-time, at module load)
// ---------------------------------------------------------------------------

function buildIndex(): IndexedItem[] {
  const out: IndexedItem[] = [];

  // Commands
  for (const c of commands) {
    const title = `:${c.name}`;
    const aliasStr = c.aliases ? c.aliases.join(" ") : "";
    const body = `${c.hint ?? ""} ${aliasStr}`.trim();
    out.push(toItem({
      kind: "command",
      id: c.name,
      title,
      body,
      path: ["commands", c.name],
    }));
  }

  // Sections (top-level nav items)
  for (const n of navItems) {
    out.push(toItem({
      kind: "section",
      id: n.id,
      title: n.label,
      body: n.label,
      path: [n.id],
    }));
  }

  // Jobs
  for (const j of jobs) {
    const stackStr = j.stack ? j.stack.join(" ") : "";
    const metaStr = j.meta ?? "";
    out.push(toItem({
      kind: "job",
      id: j.id,
      title: `${j.role} @ ${j.company}`,
      body: `${j.bullets.join(" ")} ${stackStr} ${metaStr}`.trim(),
      path: ["experience", j.id],
    }));
  }

  // Skills (groups)
  for (const g of skills) {
    const id = slugify(g.group);
    out.push(toItem({
      kind: "skill",
      id,
      title: `skills/${g.group}`,
      body: g.items.join(" "),
      path: ["skills", id],
    }));
  }

  // Certifications
  for (const c of certifications) {
    const id = slugify(c.name);
    out.push(toItem({
      kind: "cert",
      id,
      title: c.name,
      body: `${c.name} ${c.issuer} ${c.year}`,
      path: ["certifications", id],
    }));
  }

  return out;
}

function toItem(
  partial: Omit<IndexedItem, "titleLc" | "bodyLc">,
): IndexedItem {
  return {
    ...partial,
    titleLc: partial.title.toLowerCase(),
    bodyLc: partial.body.toLowerCase(),
  };
}

export const INDEX: IndexedItem[] = buildIndex();

// ---------------------------------------------------------------------------
// Ranker
// ---------------------------------------------------------------------------

/**
 * Substring + position score against a lowercased haystack and needle.
 * Returns 0 when there's no match. Higher is better.
 *
 * - Base 100 on hit.
 * - Earlier match position adds points (haystack-length - position).
 * - Token-boundary or string-start match adds 30.
 * - Shorter haystacks get a small length bonus.
 */
function scoreOf(haystack: string, needle: string): number {
  if (needle.length === 0) return 0;
  const pos = haystack.indexOf(needle);
  if (pos === -1) return 0;

  let score = 100;
  // Earlier position wins. Cap the negative bias so very long haystacks
  // don't drown out genuine matches.
  score -= Math.min(pos, 50);

  // Token-boundary boost.
  const before = pos === 0 ? " " : haystack[pos - 1];
  if (pos === 0 || /[^a-z0-9]/.test(before)) {
    score += 30;
  }

  // Short-haystack boost (rewards tight matches like ":exp" against "exp").
  if (haystack.length < 24) score += 5;
  if (haystack.length === needle.length) score += 10;

  return score;
}

/**
 * Rank items by a substring-with-position score. Returns the top 12.
 * Empty query returns an empty list.
 */
export function rank(
  query: string,
  index: IndexedItem[] = INDEX,
): RankedHit[] {
  const q = query.trim().toLowerCase();
  if (q.length === 0) return [];

  const hits: RankedHit[] = [];
  for (const item of index) {
    const titleScore = scoreOf(item.titleLc, q);
    const bodyScore = scoreOf(item.bodyLc, q) * 0.3;
    const total = titleScore + bodyScore;
    if (total <= 0) continue;
    hits.push({ ...item, score: total });
  }

  hits.sort((a, b) => b.score - a.score);
  return hits.slice(0, 12);
}

// ---------------------------------------------------------------------------
// hitActions — convert a hit into a sequence of dispatchable actions
// ---------------------------------------------------------------------------

/**
 * Convert a hit to the action sequence that opens / drills to it. The
 * caller dispatches each action in order. Always ends with CLOSE_MODE so
 * the SEARCH overlay closes.
 */
export function hitActions(hit: IndexedItem): Action[] {
  switch (hit.kind) {
    case "command": {
      const spec = lookup(hit.id);
      if (!spec) return [{ type: "CLOSE_MODE" }];
      // We don't have a live state here; commands that need state read
      // the snapshot the caller passes via the registry. For search-driven
      // execution we run with no args and ignore tour/error results.
      // Safe: run() is pure given the registry's CommandSpec contract.
      const result = spec.run(
        // Minimal stub: only `theme` reads state.theme. From search we
        // intentionally don't trigger theme cycling — ignore by falling
        // through to CLOSE_MODE if result isn't actionable.
        { theme: "default" } as never,
        [],
        0,
      );
      if (result.kind !== "actions") return [{ type: "CLOSE_MODE" }];
      return [...result.actions, { type: "CLOSE_MODE" }];
    }

    case "section":
      return [
        { type: "OPEN_SECTION", id: hit.id },
        { type: "CLOSE_MODE" },
      ];

    case "job":
      return [
        { type: "OPEN_SECTION", id: "experience" },
        { type: "DRILL_IN", id: hit.id },
        { type: "CLOSE_MODE" },
      ];

    case "skill":
      return [
        { type: "OPEN_SECTION", id: "skills" },
        { type: "DRILL_IN", id: hit.id },
        { type: "CLOSE_MODE" },
      ];

    case "cert":
      return [
        { type: "OPEN_SECTION", id: "certifications" },
        { type: "DRILL_IN", id: hit.id },
        { type: "CLOSE_MODE" },
      ];
  }
}
