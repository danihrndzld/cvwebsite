"use client";

import { useEffect, useReducer } from "react";
import { Frame } from "./Frame";
import { Sidebar } from "./Sidebar";
import { ContentPane } from "./ContentPane";
import { StatusLine } from "./StatusLine";
import {
  modeReducer,
  getInitialState,
  PREFIX_MS,
} from "@/lib/tui/mode";
import { resolve } from "@/lib/tui/keymap";

export function Tui() {
  const [state, dispatch] = useReducer(modeReducer, undefined, getInitialState);

  // Detect prefers-reduced-motion once on mount.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    dispatch({ type: "SET_REDUCED_MOTION", value: mq.matches });
    const onChange = (e: MediaQueryListEvent) =>
      dispatch({ type: "SET_REDUCED_MOTION", value: e.matches });
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  // Apply theme to <html data-theme>. Persistence lives in lib/tui/themes
  // (storage write happens here on every theme change).
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.dataset.theme = state.theme;
  }, [state.theme]);

  // Global keydown listener — single dispatcher.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const actions = resolve(
        state,
        {
          key: event.key,
          ctrlKey: event.ctrlKey,
          metaKey: event.metaKey,
          shiftKey: event.shiftKey,
          altKey: event.altKey,
        },
        Date.now(),
      );
      if (actions === null) return;
      // We own this keystroke — prevent browser default (e.g. Tab nav,
      // Ctrl+L address bar focus, '/' Firefox quick-find).
      event.preventDefault();
      for (const a of actions) dispatch(a);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state]);

  // Auto-expire flash messages.
  useEffect(() => {
    if (state.flash === null) return;
    const remaining = state.flash.expiresAt - Date.now();
    const t = setTimeout(
      () => dispatch({ type: "TICK_FLASH_EXPIRE", now: Date.now() }),
      Math.max(0, remaining),
    );
    return () => clearTimeout(t);
  }, [state.flash]);

  // Auto-clear pending key prefix (for `gg`-style sequences).
  useEffect(() => {
    if (state.pendingPrefix === "") return;
    const t = setTimeout(
      () => dispatch({ type: "CLEAR_PREFIX" }),
      PREFIX_MS,
    );
    return () => clearTimeout(t);
  }, [state.pendingPrefix, state.pendingPrefixAt]);

  return (
    <div className="crt-turn-on crt-flicker crt-scanlines crt-vignette">
      <Frame>
        <Sidebar state={state} dispatch={dispatch} />
        <ContentPane state={state} />
        <StatusLine state={state} />
      </Frame>
    </div>
  );
}
