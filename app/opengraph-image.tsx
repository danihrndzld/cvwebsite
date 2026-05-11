import { ImageResponse } from "next/og";

export const alt = "daniel.hernandez — interactive TUI CV";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Colors from default theme
const BG = "#0d1117";
const GRID_LINE = "rgba(52,211,153,0.06)";
const EMERALD = "#34d399";
const CYAN = "#22d3ee";
const MUTED = "#6b7280";
const GRID_BORDER = "#1f2937";
const SIDEBAR_W = 280;
const STATUS_H = 36;
const CHROME_H = 48;

const NAV_ITEMS = [
  { label: "whoami", active: true },
  { label: "about", active: false },
  { label: "experience (5)", active: false },
  { label: "skills (8)", active: false },
  { label: "certifications (6)", active: false },
  { label: "education", active: false },
  { label: "contact", active: false },
];

export default async function OG() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: BG,
          fontFamily: "monospace",
          display: "flex",
          flexDirection: "column",
          position: "relative",
        }}
      >
        {/* Soft grid background */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `linear-gradient(${GRID_LINE} 1px, transparent 1px), linear-gradient(90deg, ${GRID_LINE} 1px, transparent 1px)`,
            backgroundSize: "32px 32px",
            display: "flex",
          }}
        />

        {/* Window chrome bar */}
        <div
          style={{
            height: CHROME_H,
            borderBottom: `1px solid ${GRID_BORDER}`,
            display: "flex",
            alignItems: "center",
            paddingLeft: 20,
            gap: 8,
            flexShrink: 0,
            position: "relative",
          }}
        >
          <div style={{ width: 14, height: 14, borderRadius: 999, background: "#f87171", display: "flex" }} />
          <div style={{ width: 14, height: 14, borderRadius: 999, background: "#fbbf24", display: "flex" }} />
          <div style={{ width: 14, height: 14, borderRadius: 999, background: EMERALD, display: "flex" }} />
          <span style={{ marginLeft: 16, color: MUTED, fontSize: 18 }}>
            daniel.hernandez — interactive TUI CV
          </span>
        </div>

        {/* Main body: sidebar + content */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "row",
            overflow: "hidden",
            position: "relative",
          }}
        >
          {/* Sidebar */}
          <div
            style={{
              width: SIDEBAR_W,
              borderRight: `1px solid ${GRID_BORDER}`,
              display: "flex",
              flexDirection: "column",
              paddingTop: 16,
            }}
          >
            {/* Sidebar title */}
            <div style={{ color: EMERALD, fontSize: 15, paddingLeft: 16, paddingBottom: 12, display: "flex" }}>
              daniel.hernandez
            </div>

            {/* Nav items */}
            <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
              {NAV_ITEMS.map((item) => (
                <div
                  key={item.label}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    paddingLeft: 12,
                    paddingTop: 6,
                    paddingBottom: 6,
                    color: item.active ? EMERALD : MUTED,
                    fontSize: 16,
                  }}
                >
                  <span style={{ width: 16, display: "flex", color: item.active ? EMERALD : "transparent" }}>▶</span>
                  <span style={{ display: "flex" }}>{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Content pane */}
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              padding: "48px 56px 32px 56px",
              justifyContent: "space-between",
            }}
          >
            {/* Main content */}
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div
                style={{
                  fontSize: 72,
                  fontWeight: 700,
                  color: EMERALD,
                  lineHeight: 1,
                  letterSpacing: -1,
                  textShadow: `0 0 24px rgba(52,211,153,0.4)`,
                  display: "flex",
                }}
              >
                Daniel Hernández
              </div>
              <div style={{ fontSize: 28, color: CYAN, display: "flex" }}>
                DevOps Transformation Consultant &amp; Agile Coach
              </div>
              <div style={{ fontSize: 20, color: MUTED, display: "flex" }}>
                Guatemala City
              </div>
            </div>

            {/* Command line preview */}
            <div
              style={{
                background: "rgba(52,211,153,0.06)",
                border: `1px solid ${GRID_BORDER}`,
                borderRadius: 4,
                padding: "12px 16px",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span style={{ color: EMERALD, fontSize: 16, display: "flex" }}>daniel@hernandez ~</span>
              <span style={{ color: MUTED, fontSize: 16, display: "flex" }}>$</span>
              <span style={{ color: "#d1d5db", fontSize: 16, display: "flex" }}>:whoami</span>
              <span
                style={{
                  width: 9,
                  height: 18,
                  background: EMERALD,
                  display: "flex",
                  opacity: 0.9,
                }}
              />
            </div>
          </div>
        </div>

        {/* Status line */}
        <div
          style={{
            height: STATUS_H,
            borderTop: `1px solid ${GRID_BORDER}`,
            display: "flex",
            alignItems: "center",
            paddingLeft: 16,
            gap: 10,
            flexShrink: 0,
            position: "relative",
          }}
        >
          <span style={{ color: EMERALD, fontSize: 14, display: "flex" }}>[NORMAL]</span>
          <span style={{ color: MUTED, fontSize: 14, display: "flex" }}>·</span>
          <span style={{ color: MUTED, fontSize: 14, display: "flex" }}>/whoami</span>
          <span style={{ color: MUTED, fontSize: 14, display: "flex" }}>·</span>
          <span style={{ color: MUTED, fontSize: 14, display: "flex" }}>j k h l : / ?</span>
          <span style={{ color: MUTED, fontSize: 14, display: "flex" }}>·</span>
          <span style={{ color: CYAN, fontSize: 14, display: "flex" }}>default</span>
          <span style={{ color: MUTED, fontSize: 14, display: "flex" }}>·</span>
          <span style={{ color: MUTED, fontSize: 14, display: "flex" }}>12:34</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
