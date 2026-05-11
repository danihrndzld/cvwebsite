import { useMemo } from "react";
import type { State } from "@/lib/tui/mode";
import { rank, type RankedHit, type SearchKind } from "@/lib/tui/search";

type SearchOverlayProps = {
  state: State;
};

const KIND_TAG: Record<SearchKind, string> = {
  command: "[cmd]",
  section: "[sec]",
  job: "[job]",
  skill: "[skill]",
  cert: "[cert]",
};

const KIND_COLOR: Record<SearchKind, string> = {
  command: "text-accent",
  section: "text-prompt",
  job: "text-warn",
  skill: "text-accent-2",
  cert: "text-accent-2",
};

/**
 * Floating search overlay rendered when `state.mode === "SEARCH"`.
 *
 * Pure presentational: takes `state`, recomputes `rank(buffer)` via
 * useMemo, renders the top 8 hits with a row marker on the selected
 * hit (state.searchCursor clamped to hits.length).
 *
 * The actual EXEC dispatch happens in `Tui.tsx`; this component only
 * mirrors the same `rank()` output and renders.
 */
export function SearchOverlay({ state }: SearchOverlayProps) {
  const allHits = useMemo(() => rank(state.buffer), [state.buffer]);
  const hits = allHits.slice(0, 8);
  const selected = hits.length === 0 ? -1 : state.searchCursor % hits.length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 pointer-events-none"
      aria-label="search overlay"
    >
      {/* backdrop — subtle dim, no click handlers (input is keyboard-only) */}
      <div className="absolute inset-0 bg-bg/60" aria-hidden />
      <div className="relative w-full max-w-3xl mx-4 pointer-events-auto">
        <div className="border border-grid bg-bg-elev font-mono shadow-lg">
          {/* Header — query line */}
          <div className="flex items-baseline gap-2 px-3 py-2 border-b border-grid">
            <span className="text-prompt crt-glow-soft">❯</span>
            <span className="text-muted text-xs">/search</span>
            <span className="text-fg whitespace-pre">{state.buffer}</span>
            <span className="cursor-blink" aria-hidden />
          </div>

          {/* Results */}
          {hits.length === 0 ? (
            <div className="px-3 py-3 text-muted text-sm">
              {state.buffer.trim() === ""
                ? "type to search commands, sections, jobs, skills, certs…"
                : "no matches"}
            </div>
          ) : (
            <ul className="py-1">
              {hits.map((hit, i) => (
                <Row key={`${hit.kind}:${hit.id}`} hit={hit} selected={i === selected} />
              ))}
            </ul>
          )}

          {/* Footer hint */}
          <div className="border-t border-grid px-3 py-1 text-xs text-muted flex gap-3">
            <span>Enter open</span>
            <span>·</span>
            <span>↑↓ select</span>
            <span>·</span>
            <span>ESC close</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ hit, selected }: { hit: RankedHit; selected: boolean }) {
  return (
    <li
      className={`px-3 py-0.5 flex items-baseline gap-2 text-sm ${
        selected ? "bg-bg/40" : ""
      }`}
    >
      <span
        className={`w-4 ${selected ? "text-prompt crt-glow-soft" : "text-muted/40"}`}
        aria-hidden
      >
        {selected ? "▶" : " "}
      </span>
      <span className={`${KIND_COLOR[hit.kind]} text-xs w-14 shrink-0`}>
        {KIND_TAG[hit.kind]}
      </span>
      <span
        className={`flex-1 truncate ${selected ? "text-prompt crt-glow-soft" : "text-fg"}`}
      >
        {hit.title}
      </span>
      <span className="text-muted text-xs shrink-0 truncate max-w-[40%]">
        {hit.path.join("/")}
      </span>
    </li>
  );
}
