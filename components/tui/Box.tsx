import React from "react";

type BoxProps = {
  title?: string;
  children: React.ReactNode;
  className?: string;
};

export function Box({ title, children, className = "" }: BoxProps) {
  return (
    <div
      className={`relative border border-grid text-fg rounded-none ${className}`}
    >
      {title && (
        <span className="absolute -top-[0.6em] left-3 bg-bg px-1 text-xs text-muted">
          {title}
        </span>
      )}
      {children}
    </div>
  );
}
