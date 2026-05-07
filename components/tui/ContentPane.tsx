import { profile } from "@/lib/cv-data";
import { Box } from "./Box";

export function ContentPane() {
  return (
    <main
      className="overflow-y-auto p-3"
      style={{ gridRow: "1", gridColumn: "2" }}
    >
      {/* 1ch right gutter via CSS grid: content area + 1ch spacer */}
      <div
        className="grid h-full"
        style={{ gridTemplateColumns: "1fr 1ch" }}
      >
        <Box title="whoami" className="p-4">
          <pre className="font-mono text-sm text-fg leading-relaxed whitespace-pre">
            {profile.name}
            {"\n"}
            {profile.title}
            {"\n"}
            {profile.location}
            {"\n"}
            {"\n"}
            {"Press : / / ? to enter modal commands."}
          </pre>
        </Box>
        {/* 1ch right gutter — placeholder for U7 minimap */}
        <div aria-hidden="true" />
      </div>
    </main>
  );
}
