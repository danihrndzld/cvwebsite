type Entry = {
  label: string;
  period: string; // e.g. "2018 – 2021" or "Summer 2020"
};

type Props = {
  entries: Entry[];
  className?: string;
};

function extractYears(period: string): { start: number; end: number } | null {
  const matches = period.match(/\d{4}/g);
  if (!matches || matches.length === 0) return null;
  const start = parseInt(matches[0], 10);
  const end = matches.length > 1 ? parseInt(matches[1], 10) : start;
  return { start, end };
}

/**
 * Pure visual horizontal year axis. Renders an axis like
 *   ●       ●─●
 *   ─┬──┬──┬──┬─
 *   2018  2020  2022
 * with one dot per entry positioned by its start year.
 */
export function Timeline({ entries, className = "" }: Props) {
  const periods = entries
    .map((e) => ({ label: e.label, ...extractYears(e.period) }))
    .filter((p): p is { label: string; start: number; end: number } => p.start !== undefined);

  if (periods.length === 0) {
    return null;
  }

  const minYear = Math.min(...periods.map((p) => p.start));
  const maxYear = Math.max(...periods.map((p) => p.end));
  const span = Math.max(1, maxYear - minYear);

  // Render approx 3 cells per year, capped at 48 cells wide for the axis.
  const totalCells = Math.min(48, Math.max(span * 3 + 1, 12));

  function cellFor(year: number): number {
    return Math.round(((year - minYear) / span) * (totalCells - 1));
  }

  // Build the dots row.
  const dots = new Array<string>(totalCells).fill(" ");
  for (const p of periods) {
    const c = cellFor(p.start);
    dots[c] = "●";
    if (p.end !== p.start) {
      const ce = cellFor(p.end);
      // dash from start+1 to end with a final dot
      for (let i = c + 1; i < ce; i++) {
        if (dots[i] === " ") dots[i] = "─";
      }
      if (ce < totalCells && ce !== c) dots[ce] = "●";
    }
  }

  // Build the axis row.
  const axis = new Array<string>(totalCells).fill("─");
  // Tick at every year boundary (sparse for readability).
  const tickStep = span <= 6 ? 1 : span <= 12 ? 2 : 5;
  for (let y = minYear; y <= maxYear; y += tickStep) {
    const c = cellFor(y);
    if (c < totalCells) axis[c] = "┬";
  }

  // Build the year labels row, aligned under the ticks.
  const labelRow = new Array<string>(totalCells).fill(" ");
  for (let y = minYear; y <= maxYear; y += tickStep) {
    const c = cellFor(y);
    const label = String(y);
    // place label centered under tick where possible
    const startCol = Math.max(0, c - Math.floor(label.length / 2));
    for (let i = 0; i < label.length && startCol + i < totalCells; i++) {
      labelRow[startCol + i] = label[i];
    }
  }

  return (
    <div
      className={`font-mono text-xs leading-tight whitespace-pre ${className}`}
      aria-label="Education timeline"
    >
      <div className="text-prompt">{dots.join("")}</div>
      <div className="text-muted">{axis.join("")}</div>
      <div className="text-muted">{labelRow.join("")}</div>
    </div>
  );
}
