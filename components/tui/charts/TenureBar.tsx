import { jobs } from "@/lib/cv-data";

const CELLS = 24;
const FILL_CHARS = ["█", "▓", "▒", "░"] as const;

const MONTH_INDEX: Record<string, number> = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
  jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
};

/**
 * Parse a label such as "Jan 2024" or "Present" into a Date.
 * "Present" resolves to a stable "now" — the first of the current month so
 * tenure is measured in whole months only.
 */
function parseDate(label: string, now: Date): Date {
  if (label.toLowerCase() === "present") {
    return new Date(now.getFullYear(), now.getMonth(), 1);
  }
  const m = label.trim().match(/^([A-Za-z]+)\s+(\d{4})$/);
  if (!m) return new Date(now.getFullYear(), now.getMonth(), 1);
  const month = MONTH_INDEX[m[1].slice(0, 3).toLowerCase()] ?? 0;
  const year = parseInt(m[2], 10);
  return new Date(year, month, 1);
}

export function tenureMonths(start: string, end: string, now: Date = new Date()): number {
  const s = parseDate(start, now);
  const e = parseDate(end, now);
  const months = (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth());
  return Math.max(0, months);
}

let cachedMaxTenure: number | null = null;
export function longestTenureMonths(now: Date = new Date()): number {
  if (cachedMaxTenure !== null) return cachedMaxTenure;
  let max = 0;
  for (const j of jobs) {
    const m = tenureMonths(j.start, j.end, now);
    if (m > max) max = m;
  }
  cachedMaxTenure = Math.max(1, max);
  return cachedMaxTenure;
}

type Props = {
  start: string;
  end: string;
  max?: number;
  className?: string;
  /** Width in cells. Defaults to 24. */
  cells?: number;
};

/**
 * Render a 24-cell wide gradient bar proportional to months / max.
 * Uses the `█▓▒░` palette from btop. Empty portion is rendered with
 * thin block dots in `text-muted/30`.
 */
export function TenureBar({ start, end, max, className = "", cells = CELLS }: Props) {
  const months = tenureMonths(start, end);
  const maxMonths = max ?? longestTenureMonths();
  const ratio = Math.min(1, months / maxMonths);
  const filled = Math.round(ratio * cells);
  const empty = cells - filled;

  // Build a small gradient: most cells are █; the last 2-3 fade through ▓ ▒ ░.
  const fillChars: string[] = [];
  for (let i = 0; i < filled; i++) {
    const fromEnd = filled - 1 - i;
    if (fromEnd === 0 && filled < cells) fillChars.push("▒");
    else if (fromEnd === 1 && filled < cells) fillChars.push("▓");
    else fillChars.push(FILL_CHARS[0]);
  }
  const years = (months / 12).toFixed(1);

  return (
    <div
      className={`font-mono text-xs leading-tight whitespace-pre ${className}`}
      aria-label={`Tenure: ${months} months`}
    >
      <span className="text-prompt">{fillChars.join("")}</span>
      <span className="text-muted/30">{"·".repeat(empty)}</span>
      <span className="text-muted ml-2">{years}y</span>
    </div>
  );
}
