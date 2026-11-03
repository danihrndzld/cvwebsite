import { profile } from "@/lib/cv-data";

const TAGS = ["delivery", "ai", "ci/cd", "dora", "cobol", "qa"];

export function Whoami() {
  return (
    <div className="font-mono text-sm leading-relaxed">
      <div className="text-prompt crt-glow-soft text-lg font-semibold">
        {profile.name}
      </div>
      <div className="text-accent-2 mt-0.5">{profile.title}</div>
      <div className="text-muted mt-0.5">{profile.location}</div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {TAGS.map((t) => (
          <span
            key={t}
            className="px-1.5 py-0.5 text-xs border border-grid text-warn rounded-sm"
          >
            {t}
          </span>
        ))}
      </div>

      <div className="mt-4 text-muted text-xs">
        Press <span className="text-accent-2">j</span>/
        <span className="text-accent-2">k</span> to move,{" "}
        <span className="text-accent-2">Enter</span> to open a section,{" "}
        <span className="text-accent-2">?</span> for help.
      </div>
    </div>
  );
}
