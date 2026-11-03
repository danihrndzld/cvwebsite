"use client";

type BootProps = {
  fading: boolean;
};

export function Boot({ fading }: BootProps) {
  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-50 flex items-center justify-center bg-bg font-mono${fading ? " boot-fading" : ""}`}
      style={{ pointerEvents: "none" }}
    >
      <div className="flex flex-col items-center gap-4 select-none">
        {/* Box-drawing title block */}
        <div className="text-prompt crt-glow text-sm leading-tight">
          <div>{"╔══════════════════════════════════════════════╗"}</div>
          <div>
            {"║"}
            <span className="mx-auto inline-block w-[44ch] text-center">
              {"              daniel.hernandez                "}
            </span>
            {"║"}
          </div>
          <div>{"╚══════════════════════════════════════════════╝"}</div>
        </div>

        {/* Subtitle lines */}
        <div className="flex flex-col gap-1 text-xs text-fg/80 text-center">
          <div>Delivery &amp; AI Transformation Lead</div>
          <div className="text-muted">
            Guatemala City &middot; 2026-05-11
          </div>
          <div className="text-muted">
            bash 5.2.21(1) &middot; uptime 0:00:01
          </div>
          <div className="text-muted">
            mode: NORMAL &middot; type ? for help
          </div>
        </div>
      </div>
    </div>
  );
}
