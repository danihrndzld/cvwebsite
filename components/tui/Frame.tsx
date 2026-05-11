import React from "react";

type FrameProps = {
  children: React.ReactNode;
};

export function Frame({ children }: FrameProps) {
  return (
    <div
      className="grid min-h-screen bg-bg text-fg font-mono"
      style={{
        gridTemplateColumns: "22ch 1fr",
        gridTemplateRows: "1fr auto auto",
      }}
    >
      {children}
    </div>
  );
}
