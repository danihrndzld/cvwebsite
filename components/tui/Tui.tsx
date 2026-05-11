"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import { Frame } from "./Frame";
import { Sidebar } from "./Sidebar";
import { ContentPane } from "./ContentPane";
import { StatusLine } from "./StatusLine";
import { CommandBar } from "./CommandBar";
import { SearchOverlay } from "./SearchOverlay";
import { HelpOverlay } from "./HelpOverlay";
import { Boot } from "./Boot";
import {
  modeReducer,
  getInitialState,
  PREFIX_MS,
  type Action,
} from "@/lib/tui/mode";
import { resolve } from "@/lib/tui/keymap";
import {
  autocomplete,
  cycleAutocomplete,
  lookup,
  parse,
} from "@/lib/tui/commands";
import { rank, hitActions } from "@/lib/tui/search";

type TabCycle = { matches: string[]; index: number };

export function Tui() {
  const [state, dispatch] = useReducer(modeReducer, undefined, getInitialState);
  const tabRef = useRef<TabCycle | null>(null);
  const [tabUi, setTabUi] = useState<TabCycle | null>(null);
  const tourRef = useRef<{ active: boolean; timer: number | null }>({
    active: false,
    timer: null,
  });

  // Boot motd state: booted=false until 1200ms; fading=true from 1000ms.
  const [booted, setBooted] = useState(false);
  const [bootFading, setBootFading] = useState(false);

  // Mobile sidebar drawer state (UI-only, not in reducer).
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isMobileRef = useRef(false);

  // Track mobile breakpoint.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 719px)");
    isMobileRef.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      isMobileRef.current = e.matches;
      if (!e.matches) setSidebarOpen(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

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

  // Boot motd lifecycle: skip entirely when reduced motion is preferred.
  useEffect(() => {
    if (state.prefersReducedMotion) {
      // setTimeout 0 moves the setState out of the synchronous effect body.
      const t = window.setTimeout(() => setBooted(true), 0);
      return () => window.clearTimeout(t);
    }
    const fadeTimer = window.setTimeout(() => setBootFading(true), 1000);
    const doneTimer = window.setTimeout(() => setBooted(true), 1200);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
    // Intentionally run once on mount — prefersReducedMotion is stable by then
    // because the reduced-motion effect runs synchronously from the same initial render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Apply theme to <html data-theme>.
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.dataset.theme = state.theme;
  }, [state.theme]);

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
    const t = setTimeout(() => dispatch({ type: "CLEAR_PREFIX" }), PREFIX_MS);
    return () => clearTimeout(t);
  }, [state.pendingPrefix, state.pendingPrefixAt]);

  // Global keydown listener.
  useEffect(() => {
    const abortTour = () => {
      if (tourRef.current.timer != null) {
        window.clearTimeout(tourRef.current.timer);
      }
      tourRef.current = { active: false, timer: null };
    };

    const startTour = (steps: string[]) => {
      abortTour();
      tourRef.current.active = true;
      let i = 0;
      const step = () => {
        if (!tourRef.current.active) return;
        if (i >= steps.length) {
          tourRef.current.active = false;
          tourRef.current.timer = null;
          dispatch({
            type: "FLASH",
            kind: "info",
            text: "tour complete",
            now: Date.now(),
          });
          return;
        }
        dispatch({ type: "OPEN_SECTION", id: steps[i] });
        i++;
        tourRef.current.timer = window.setTimeout(step, 900);
      };
      step();
    };

    const handleExec = () => {
      const parsed = parse(state.buffer);
      if (parsed === null) {
        dispatch({ type: "CLOSE_MODE" });
        return;
      }
      const spec = lookup(parsed.name);
      if (!spec) {
        dispatch({
          type: "FLASH",
          kind: "warn",
          text: "unknown command",
          now: Date.now(),
        });
        return; // keep buffer for correction
      }
      const result = spec.run(state, parsed.args, Date.now());
      switch (result.kind) {
        case "error":
          dispatch({
            type: "FLASH",
            kind: "warn",
            text: result.text,
            now: Date.now(),
          });
          return; // keep buffer
        case "actions":
          for (const a of result.actions) dispatch(a);
          dispatch({ type: "CLOSE_MODE" });
          return;
        case "tour":
          dispatch({ type: "CLOSE_MODE" });
          startTour(result.steps);
          return;
      }
    };

    const onKey = (event: KeyboardEvent) => {
      // On mobile, Tab toggles the sidebar drawer (before autocomplete logic).
      if (
        isMobileRef.current &&
        state.mode === "NORMAL" &&
        event.key === "Tab"
      ) {
        event.preventDefault();
        setSidebarOpen((prev) => !prev);
        return;
      }

      // ESC closes the mobile drawer if open.
      if (isMobileRef.current && sidebarOpen && event.key === "Escape") {
        event.preventDefault();
        setSidebarOpen(false);
        return;
      }

      // Tab autocomplete in COMMAND/SEARCH owns the keystroke.
      if (
        (state.mode === "COMMAND" || state.mode === "SEARCH") &&
        event.key === "Tab"
      ) {
        event.preventDefault();
        const dir: 1 | -1 = event.shiftKey ? -1 : 1;
        if (tabRef.current && tabRef.current.matches.length > 1) {
          const r = cycleAutocomplete(state.buffer, tabRef.current, dir);
          tabRef.current = r.cycle;
          setTabUi(r.cycle);
          dispatch({ type: "BUFFER_SET", text: r.buffer });
        } else {
          const r = autocomplete(state.buffer, state);
          tabRef.current = r.cycle ?? null;
          setTabUi(r.cycle ?? null);
          dispatch({ type: "BUFFER_SET", text: r.buffer });
        }
        return;
      }

      // Any non-Tab key resets the cycle.
      if (event.key !== "Tab" && tabRef.current !== null) {
        tabRef.current = null;
        setTabUi(null);
      }

      // Any user key aborts an active tour; the keystroke still processes
      // normally so the user can immediately do something.
      if (tourRef.current.active) abortTour();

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
      event.preventDefault();

      for (const action of actions as Action[]) {
        if (action.type === "EXEC") {
          if (state.mode === "COMMAND") {
            handleExec();
            return;
          }
          if (state.mode === "SEARCH") {
            const hits = rank(state.buffer);
            if (hits.length === 0) {
              dispatch({ type: "CLOSE_MODE" });
              return;
            }
            const idx = state.searchCursor % hits.length;
            const chosen = hits[idx];
            for (const a of hitActions(chosen)) dispatch(a);
            return;
          }
          continue;
        }
        dispatch(action);
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state, sidebarOpen]);

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="crt-turn-on crt-flicker crt-scanlines crt-vignette">
      {/* Left-edge touch handle to open drawer on mobile */}
      <button
        type="button"
        aria-label="Open navigation"
        className="tui-drawer-handle"
        onClick={() => setSidebarOpen(true)}
      />
      <Frame sidebarOpen={sidebarOpen}>
        {/* Backdrop: tapping it closes the drawer */}
        <div
          className="tui-drawer-backdrop"
          role="presentation"
          onClick={closeSidebar}
        />
        <Sidebar state={state} dispatch={dispatch} onMobileSelect={closeSidebar} />
        <ContentPane state={state} />
        {state.mode === "COMMAND" && (
          <CommandBar
            state={state}
            matches={tabUi?.matches ?? null}
            cycleIndex={tabUi?.index ?? -1}
          />
        )}
        {state.mode === "SEARCH" && <SearchOverlay state={state} />}
        {state.mode === "HELP" && <HelpOverlay />}
        <StatusLine state={state} />
      </Frame>
      {!booted && <Boot fading={bootFading} />}
    </div>
  );
}
