import { jobs } from "@/lib/cv-data";
import { TenureBar, longestTenureMonths } from "../charts/TenureBar";

export function ExperienceList() {
  const max = longestTenureMonths();

  return (
    <div className="font-mono text-sm">
      <ul className="list-none divide-y divide-grid/40">
        {jobs.map((j, i) => (
          <li key={j.id} className="py-2">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <span className="text-muted w-6 text-right shrink-0">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="text-warn font-semibold">{j.role}</span>
              <span className="text-muted">@</span>
              <span className="text-prompt">{j.company}</span>
              <span className="ml-auto text-muted text-xs">
                {j.start} → {j.end}
              </span>
            </div>
            {j.meta && (
              <div className="pl-8 text-muted text-xs italic mt-0.5">
                {j.meta}
              </div>
            )}
            <div className="pl-8 mt-1">
              <TenureBar start={j.start} end={j.end} max={max} />
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-3 text-muted text-xs border-t border-grid/40 pt-2">
        Press <span className="text-accent-2">Enter</span> to open,{" "}
        <span className="text-accent-2">ESC</span> to close. (drill-down via{" "}
        <span className="text-accent-2">:experience &lt;n&gt;</span> in U5)
      </div>
    </div>
  );
}

type DetailProps = {
  jobId: string;
};

export function ExperienceDetail({ jobId }: DetailProps) {
  const target = jobs.find((j) => j.id === jobId);
  if (!target) {
    return (
      <div className="font-mono text-sm text-danger">
        no record: {jobId}. press <span className="text-accent-2">ESC</span> to
        go back.
      </div>
    );
  }

  return (
    <div className="font-mono text-sm space-y-2">
      <div>
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-warn font-semibold text-base">
            {target.role}
          </span>
          <span className="text-muted">@</span>
          <span className="text-prompt">{target.company}</span>
        </div>
        <div className="text-accent-2 text-xs mt-0.5">
          {target.start} → {target.end}
        </div>
        {target.meta && (
          <div className="text-muted text-xs italic mt-0.5">{target.meta}</div>
        )}
      </div>

      <ul className="list-none mt-2 space-y-1">
        {target.bullets.map((b, i) => (
          <li key={i} className="flex gap-2 text-fg">
            <span className="text-prompt-dim shrink-0">▍</span>
            <span>{b}</span>
          </li>
        ))}
      </ul>

      {target.stack && target.stack.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {target.stack.map((t) => (
            <span
              key={t}
              className="px-1.5 py-0.5 text-xs border border-grid text-accent rounded-sm"
            >
              {t}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
