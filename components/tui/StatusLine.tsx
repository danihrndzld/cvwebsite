import type { Mode, State } from "@/lib/tui/mode";

type StatusLineProps = {
  state: State;
};

const MODE_LABEL: Record<Mode, string> = {
  NORMAL: "[NORMAL]",
  COMMAND: "[CMD]",
  SEARCH: "[SEARCH]",
  HELP: "[HELP]",
};

const MODE_ANNOUNCEMENT: Record<Mode, string> = {
  NORMAL: "normal mode",
  COMMAND: "command mode",
  SEARCH: "search mode",
  HELP: "help mode",
};

function pathFromStack(stack: string[]): string {
  return stack.length === 0 ? "/" : "/" + stack.join("/");
}

export function StatusLine({ state }: StatusLineProps) {
  const flashColor =
    state.flash?.kind === "warn" ? "text-warn" : "text-accent-2";

  return (
    <footer
      className="border-t border-grid px-3 py-1 font-mono text-xs flex items-center gap-2"
      style={{ gridRow: "3", gridColumn: "1 / -1" }}
    >
      <span className="text-prompt">{MODE_LABEL[state.mode]}</span>
      <span className="status-detail text-muted">·</span>
      <span className="status-detail text-muted">{pathFromStack(state.navStack)}</span>
      <span className="status-detail text-muted">·</span>

      {state.flash ? (
        <span className={`status-detail ${flashColor}`}>{state.flash.text}</span>
      ) : (
        <span className="status-detail text-muted">j k h l : / ?</span>
      )}

      <span className="text-muted">·</span>
      <span className="text-accent-2">{state.theme}</span>

      {/* Hidden polite live region announces mode changes. */}
      <span aria-live="polite" className="sr-only">
        {MODE_ANNOUNCEMENT[state.mode]}
      </span>
    </footer>
  );
}
