import React from "react";

type FrameProps = {
  children: React.ReactNode;
  sidebarOpen?: boolean;
};

export function Frame({ children, sidebarOpen }: FrameProps) {
  return (
    <div
      className="tui-frame grid min-h-screen bg-bg text-fg font-mono"
      data-sidebar={sidebarOpen ? "open" : undefined}
      style={{
        gridTemplateColumns: "22ch 1fr",
        gridTemplateRows: "1fr auto auto",
      }}
    >
      {children}
    </div>
  );
}
