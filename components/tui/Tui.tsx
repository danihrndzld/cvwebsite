"use client";

import { Frame } from "./Frame";
import { Sidebar } from "./Sidebar";
import { ContentPane } from "./ContentPane";
import { StatusLine } from "./StatusLine";

export function Tui() {
  return (
    <div className="crt-turn-on crt-flicker crt-scanlines crt-vignette">
      <Frame>
        <Sidebar />
        <ContentPane />
        <StatusLine />
      </Frame>
    </div>
  );
}
