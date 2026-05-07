const CELLS = 16;

type Props = {
  count: number;
  max: number;
  className?: string;
  cells?: number;
};

/**
 * Horizontal bar with `count / max` filled. Same palette as TenureBar
 * (`█▓▒░`) and same color scheme. Defaults to 16 cells wide.
 */
export function DensityBar({ count, max, className = "", cells = CELLS }: Props) {
  const safeMax = Math.max(1, max);
  const ratio = Math.min(1, count / safeMax);
  const filled = Math.round(ratio * cells);
  const empty = cells - filled;

  const fillChars: string[] = [];
  for (let i = 0; i < filled; i++) {
    const fromEnd = filled - 1 - i;
    if (fromEnd === 0 && filled < cells) fillChars.push("▒");
    else if (fromEnd === 1 && filled < cells) fillChars.push("▓");
    else fillChars.push("█");
  }

  return (
    <div
      className={`font-mono text-xs leading-tight whitespace-pre ${className}`}
      aria-label={`Density: ${count} of ${max}`}
    >
      <span className="text-prompt">{fillChars.join("")}</span>
      <span className="text-muted/30">{"·".repeat(empty)}</span>
      <span className="text-muted ml-2">
        {count}/{max}
      </span>
    </div>
  );
}
