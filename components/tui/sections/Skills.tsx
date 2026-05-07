import { skills } from "@/lib/cv-data";
import { DensityBar } from "../charts/DensityBar";
import { slugify } from "@/lib/tui/nav";

function maxItems(): number {
  let max = 0;
  for (const g of skills) {
    if (g.items.length > max) max = g.items.length;
  }
  return max;
}

export function SkillsList() {
  const max = maxItems();

  return (
    <div className="font-mono text-sm">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3">
        {skills.map((g) => (
          <div key={g.group} className="border border-grid/40 p-2">
            <div className="text-accent-2 font-semibold">{g.group}</div>
            <div className="flex flex-wrap gap-1 mt-1">
              {g.items.map((s) => (
                <span
                  key={s}
                  className="px-1.5 py-0.5 text-xs border border-grid text-fg/80 rounded-sm"
                >
                  {s}
                </span>
              ))}
            </div>
            <div className="mt-1.5">
              <DensityBar count={g.items.length} max={max} />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 text-muted text-xs border-t border-grid/40 pt-2">
        Press <span className="text-accent-2">Enter</span> to open a group.
        (drill via <span className="text-accent-2">:skills &lt;group&gt;</span>{" "}
        in U5)
      </div>
    </div>
  );
}

type DetailProps = {
  group: string;
};

export function SkillsDetail({ group }: DetailProps) {
  const target = skills.find(
    (g) => slugify(g.group) === group || g.group === group,
  );
  if (!target) {
    return (
      <div className="font-mono text-sm text-danger">
        no record: {group}. press <span className="text-accent-2">ESC</span> to
        go back.
      </div>
    );
  }
  const max = maxItems();

  return (
    <div className="font-mono text-sm space-y-3">
      <div className="text-accent-2 font-semibold text-base">{target.group}</div>
      <div className="flex flex-wrap gap-1.5">
        {target.items.map((s) => (
          <span
            key={s}
            className="px-2 py-0.5 text-xs border border-grid text-fg/90 rounded-sm"
          >
            {s}
          </span>
        ))}
      </div>
      <DensityBar count={target.items.length} max={max} />
    </div>
  );
}
