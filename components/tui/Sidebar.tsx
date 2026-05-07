import {
  jobs,
  skills,
  certifications,
  education,
  profile,
} from "@/lib/cv-data";

type NavItem = {
  id: string;
  label: string;
  count?: number;
};

const navItems: NavItem[] = [
  { id: "whoami", label: "whoami" },
  { id: "about", label: "about" },
  { id: "experience", label: "experience", count: jobs.length },
  { id: "skills", label: "skills", count: skills.length },
  { id: "certifications", label: "certifications", count: certifications.length },
  { id: "education", label: "education", count: education.length },
  { id: "contact", label: "contact" },
  { id: "social", label: "social" },
  { id: "cv", label: "cv" },
];

const CURSOR_ID = "whoami";

export function Sidebar() {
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
        {navItems.map((item) => {
          const isCursor = item.id === CURSOR_ID;
          return (
            <li
              key={item.id}
              className={`flex items-center gap-1 px-2 py-0.5 text-sm font-mono select-none ${
                isCursor ? "text-prompt crt-glow-soft" : "text-fg/80"
              }`}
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
