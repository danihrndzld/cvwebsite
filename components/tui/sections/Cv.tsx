export function Cv() {
  return (
    <div className="font-mono text-sm space-y-3">
      <div className="text-fg">
        Curriculum Vitae — printable PDF.
      </div>

      <div className="border border-grid p-3 inline-block">
        <div className="text-muted text-xs mb-2">file</div>
        <div className="text-prompt mb-2">cv.pdf</div>
        <a
          href="/cv.pdf"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block px-3 py-1 border border-prompt text-prompt hover:bg-prompt hover:text-bg transition-colors crt-glow-soft text-xs"
        >
          [download ↓]
        </a>
      </div>

      <div className="text-muted text-xs">
        Tip: every section here is also exportable via the source data in{" "}
        <span className="text-accent-2">lib/cv-data.ts</span>.
      </div>
    </div>
  );
}
