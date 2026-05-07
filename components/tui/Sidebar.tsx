import { profile } from "@/lib/cv-data";
import { items } from "@/lib/tui/nav";
import type { State } from "@/lib/tui/mode";

type SidebarProps = {
  state: State;
};

export function Sidebar({ state }: SidebarProps) {
  const cursor = state.sidebar.cursor;
  const focused = state.focus === "sidebar";

  return (
    <aside
      className="border-r border-grid overflow-y-auto flex flex-col"
      style={{ gridRow: "1", gridColumn: "1" }}
    >
      {/* Title row */}
      <div className="px-3 pt-3 pb-2 text-prompt crt-glow-soft text-sm font-mono">
        {profile.handle}.{profile.host.split(".")[0]}
      </div>

      {/* Nav list */}
      <ul className="list-none flex-1 px-0 py-1">
        {items.map((item, i) => {
          const isCursor = i === cursor;
          // Only glow when the sidebar pane has focus.
          const cursorClass = isCursor
            ? focused
              ? "text-prompt crt-glow-soft"
              : "text-prompt/70"
            : "text-fg/80";
          return (
            <li
              key={item.id}
              className={`flex items-center gap-1 px-2 py-0.5 text-sm font-mono select-none ${cursorClass}`}
            >
              <span className="w-[1.2ch] text-prompt flex-shrink-0">
                {isCursor ? "▶" : " "}
              </span>
              <span>
                {item.label}
                {item.count !== undefined && (
                  <span className="text-muted ml-1">({item.count})</span>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
