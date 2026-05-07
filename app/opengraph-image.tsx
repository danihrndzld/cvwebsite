import { ImageResponse } from "next/og";

export const alt = "daniel.hernandez — interactive CV terminal";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OG() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#0d1117",
          color: "#d1d5db",
          fontFamily: "monospace",
          padding: 64,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: "relative",
        }}
      >
        {/* Soft grid */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "linear-gradient(rgba(52,211,153,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(52,211,153,0.06) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
            display: "flex",
          }}
        />

        {/* Window chrome */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            style={{
              width: 14,
              height: 14,
              borderRadius: 999,
              background: "#f87171",
            }}
          />
          <span
            style={{
              width: 14,
              height: 14,
              borderRadius: 999,
              background: "#fbbf24",
            }}
          />
          <span
            style={{
              width: 14,
              height: 14,
              borderRadius: 999,
              background: "#34d399",
            }}
          />
          <span style={{ marginLeft: 16, color: "#6b7280", fontSize: 22 }}>
            daniel@hernandez.dev — bash — 80×24
          </span>
        </div>

        {/* Body */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", gap: 10, color: "#10b981", fontSize: 28 }}>
            <span>daniel@hernandez.dev:~$</span>
            <span style={{ color: "#34d399" }}>whoami</span>
          </div>
          <div
            style={{
              fontSize: 88,
              fontWeight: 700,
              color: "#34d399",
              letterSpacing: -1,
              lineHeight: 1,
              textShadow: "0 0 20px rgba(52,211,153,0.35)",
              display: "flex",
            }}
          >
            Daniel Hernández
          </div>
          <div style={{ display: "flex", gap: 14, color: "#22d3ee", fontSize: 32 }}>
            DevOps Transformation Consultant
          </div>
          <div style={{ color: "#f472b6", fontSize: 26 }}>
            DORA · CI/CD · Shift-Left QA · Agile Coaching
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            color: "#6b7280",
            fontSize: 22,
          }}
        >
          <span>Guatemala City — interactive CV ↗</span>
          <span style={{ color: "#34d399" }}>▍ type help</span>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
