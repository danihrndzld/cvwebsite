export function StatusLine() {
  return (
    <footer
      className="border-t border-grid px-3 py-1 font-mono text-xs flex items-center gap-2"
      style={{ gridRow: "2", gridColumn: "1 / -1" }}
    >
      <span className="text-prompt">[NORMAL]</span>
      <span className="text-muted">·</span>
      <span className="text-muted">/</span>
      <span className="text-muted">·</span>
      <span className="text-muted">j k h l : / ?</span>
      <span className="text-muted">·</span>
      <span className="text-accent-2">default</span>
      <span className="text-muted">·</span>
      <span className="text-muted">12:34</span>
    </footer>
  );
}
