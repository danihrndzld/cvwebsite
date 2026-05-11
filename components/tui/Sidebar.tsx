import { profile } from "@/lib/cv-data";
import { items } from "@/lib/tui/nav";
import type { State, Action } from "@/lib/tui/mode";

type SidebarProps = {
  state: State;
  dispatch: (a: Action) => void;
  onMobileSelect?: () => void;
};

export function Sidebar({ state, dispatch, onMobileSelect }: SidebarProps) {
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
          // Active section is the head of navStack (or whoami when empty).
          const head = state.navStack[0] ?? "whoami";
          const isActive = head === item.id;
          const cursorClass = isCursor
            ? focused
              ? "text-prompt crt-glow-soft"
              : "text-prompt/70"
            : isActive
              ? "text-prompt-dim"
              : "text-fg/80";
          const drillGlyph = item.drillable ? "▸" : " ";
          return (
            <li key={item.id} className="px-0 py-0">
              <button
                type="button"
                onClick={() => {
                  dispatch({ type: "OPEN_SECTION", id: item.id });
                  onMobileSelect?.();
                }}
                className={`w-full text-left flex items-center gap-1 px-2 py-0.5 text-sm font-mono select-none cursor-pointer hover:text-prompt focus:outline-none ${cursorClass}`}
                aria-current={isActive ? "page" : undefined}
              >
                <span className="w-[1.2ch] text-prompt flex-shrink-0">
                  {isCursor ? "▶" : " "}
                </span>
                <span className="w-[1ch] text-muted flex-shrink-0">
                  {drillGlyph}
                </span>
                <span>
                  {item.label}
                  {item.count !== undefined && (
                    <span className="text-muted ml-1">({item.count})</span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
