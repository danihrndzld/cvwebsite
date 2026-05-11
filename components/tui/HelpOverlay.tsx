import { commands } from "@/lib/tui/commands";

type KeyRow = { keys: string; desc: string };

const NORMAL_KEYS: KeyRow[] = [
  { keys: "j / ↓", desc: "cursor down" },
  { keys: "k / ↑", desc: "cursor up" },
  { keys: "h / ←", desc: "focus sidebar" },
  { keys: "l / →", desc: "focus content" },
  { keys: "gg", desc: "go to top" },
  { keys: "G", desc: "go to bottom" },
  { keys: "Enter", desc: "open section under cursor" },
  { keys: "ESC / q", desc: "pop drill-down" },
  { keys: "t / T", desc: "next / prev theme" },
  { keys: "Tab", desc: "cycle focus" },
  { keys: "/", desc: "open search" },
  { keys: ":", desc: "open command bar" },
  { keys: "?", desc: "open help" },
  { keys: "Ctrl+L", desc: "redraw" },
];

const COMMAND_KEYS: KeyRow[] = [
  { keys: "printable", desc: "append to buffer" },
  { keys: "Backspace", desc: "pop char" },
  { keys: "Tab", desc: "autocomplete / cycle" },
  { keys: "Enter", desc: "execute" },
  { keys: "ESC", desc: "cancel" },
];

const SEARCH_KEYS: KeyRow[] = [
  { keys: "printable", desc: "append to query" },
  { keys: "Backspace", desc: "pop char" },
  { keys: "↑ / ↓", desc: "select hit" },
  { keys: "Enter", desc: "open selected hit" },
  { keys: "ESC", desc: "close" },
];

const HELP_KEYS: KeyRow[] = [
  { keys: "ESC / q / ?", desc: "close overlay" },
];

/**
 * Static help overlay rendered when `state.mode === "HELP"`.
 *
 * Two columns: left = keymap by mode; right = ex-command reference.
 * Backdrop pattern mirrors SearchOverlay. Scrolls internally if content
 * exceeds the viewport.
 */
export function HelpOverlay() {
  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-12 pointer-events-none"
      aria-label="help overlay"
    >
      <div className="absolute inset-0 bg-bg/60" aria-hidden />
      <div className="relative w-full max-w-5xl mx-4 pointer-events-auto">
        <div className="border border-grid bg-bg-elev font-mono shadow-lg max-h-[80vh] overflow-auto">
          <div className="flex items-baseline gap-2 px-3 py-2 border-b border-grid">
            <span className="text-prompt crt-glow-soft">?</span>
            <span className="text-muted text-xs">/help · keymap · commands</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-3 py-3 text-sm">
            {/* Left: keymap */}
            <section>
              <h3 className="text-accent-2 text-xs uppercase tracking-wide mb-2">
                NORMAL
              </h3>
              <KeyTable rows={NORMAL_KEYS} />

              <h3 className="mt-4 text-accent-2 text-xs uppercase tracking-wide mb-2">
                COMMAND
              </h3>
              <KeyTable rows={COMMAND_KEYS} />

              <h3 className="mt-4 text-accent-2 text-xs uppercase tracking-wide mb-2">
                SEARCH
              </h3>
              <KeyTable rows={SEARCH_KEYS} />

              <h3 className="mt-4 text-accent-2 text-xs uppercase tracking-wide mb-2">
                HELP
              </h3>
              <KeyTable rows={HELP_KEYS} />
            </section>

            {/* Right: command reference */}
            <section>
              <h3 className="text-accent-2 text-xs uppercase tracking-wide mb-2">
                ex commands
              </h3>
              <ul className="space-y-0.5">
                {commands.map((c) => {
                  const args = c.args
                    ? c.args
                        .map((a) =>
                          a.optional ? `[${a.name}]` : `<${a.name}>`,
                        )
                        .join(" ")
                    : "";
                  const aliasSuffix =
                    c.aliases && c.aliases.length > 0
                      ? ` (alias: ${c.aliases.join(", ")})`
                      : "";
                  return (
                    <li key={c.name} className="text-fg/90">
                      <span className="text-prompt">:{c.name}</span>
                      {args && (
                        <span className="text-muted"> {args}</span>
                      )}
                      {c.hint && (
                        <span className="text-muted"> — {c.hint}</span>
                      )}
                      {aliasSuffix && (
                        <span className="text-muted/70">{aliasSuffix}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>

          <div className="border-t border-grid px-3 py-1 text-xs text-muted">
            Press ESC or ? to close
          </div>
        </div>
      </div>
    </div>
  );
}

function KeyTable({ rows }: { rows: KeyRow[] }) {
  return (
    <ul className="space-y-0.5">
      {rows.map((r) => (
        <li key={r.keys} className="flex gap-3">
          <span className="text-prompt w-28 shrink-0 truncate">{r.keys}</span>
          <span className="text-fg/90">{r.desc}</span>
        </li>
      ))}
    </ul>
  );
}
