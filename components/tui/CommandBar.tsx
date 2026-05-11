import type { State } from "@/lib/tui/mode";

type CommandBarProps = {
  state: State;
  matches: string[] | null;
  cycleIndex: number;
};

/**
 * The `:` ex-command bar. Rendered between the content pane and status line
 * when `state.mode === "COMMAND"`. Shows the live buffer with a blinking
 * cursor; when autocomplete has surfaced multiple matches, lists them on a
 * second row with the active cycle index highlighted.
 *
 * Pure presentational — Tui owns the buffer state and the cycle ref.
 */
export function CommandBar({ state, matches, cycleIndex }: CommandBarProps) {
  return (
    <div
      className="border-t border-grid bg-bg-elev font-mono"
      style={{ gridRow: "2", gridColumn: "1 / -1" }}
      aria-label="command bar"
    >
      <div className="px-3 py-1 flex items-baseline gap-0">
        <span className="text-prompt crt-glow-soft">:</span>
        <span className="text-fg whitespace-pre">{state.buffer}</span>
        <span
          className="cursor-blink"
          aria-hidden
        />
      </div>
      {matches && matches.length > 1 && (
        <div className="px-3 pb-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs">
          {matches.map((m, i) => (
            <span
              key={m}
              className={
                i === cycleIndex
                  ? "text-prompt crt-glow-soft"
                  : "text-fg/70"
              }
            >
              {m}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
