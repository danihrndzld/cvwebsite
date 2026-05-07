import { education } from "@/lib/cv-data";
import { Timeline } from "../charts/Timeline";

export function Education() {
  return (
    <div className="font-mono text-sm space-y-3">
      <ul className="list-none space-y-3">
        {education.map((e) => (
          <li key={e.school} className="border-l-2 border-grid pl-3">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <span className="text-warn font-semibold">{e.school}</span>
              <span className="ml-auto text-muted text-xs">
                {e.location} · {e.period}
              </span>
            </div>
            <div className="text-fg/90">{e.degree}</div>
            {e.detail && (
              <div className="text-muted text-xs italic">{e.detail}</div>
            )}
          </li>
        ))}
      </ul>

      <div className="mt-4 border-t border-grid/40 pt-2">
        <div className="text-muted text-xs mb-1">timeline</div>
        <Timeline
          entries={education.map((e) => ({
            label: e.school,
            period: e.period,
          }))}
        />
      </div>
    </div>
  );
}
