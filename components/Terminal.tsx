"use client";

import {
  KeyboardEvent,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { COMMANDS, commandNames, findCommand } from "@/lib/commands";
import { banner, profile } from "@/lib/cv-data";
import { MatrixRain } from "./MatrixRain";

type Entry =
  | { kind: "echo"; raw: string }
  | { kind: "out"; node: ReactNode }
  | { kind: "spacer" };

const PROMPT = `${profile.handle}@${profile.host}:~$`;
const STORAGE_KEY = "daniel-cv-terminal-v1";

function parse(input: string): { name: string; args: string[] } | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const [name, ...args] = trimmed.split(/\s+/);
  return { name, args };
}

function longestCommonPrefix(words: string[]): string {
  if (words.length === 0) return "";
  // Compare lowercase but keep the first match's casing.
  const lc = words.map((w) => w.toLowerCase());
  let i = 0;
  outer: for (; i < lc[0].length; i++) {
    const ch = lc[0][i];
    for (let j = 1; j < lc.length; j++) {
      if (lc[j][i] !== ch) break outer;
    }
  }
  return lc[0].slice(0, i);
}

function bootSequence(): Entry[] {
  return [
    { kind: "out", node: bootBanner() },
    { kind: "out", node: bootInfo() },
    { kind: "spacer" },
  ];
}

function bootBanner(): ReactNode {
  return (
    <pre className="ascii text-prompt crt-glow leading-tight">
      {banner}
    </pre>
  );
}

function bootInfo(): ReactNode {
  return (
    <div className="mt-1 text-fg/85">
      <div>
        <span className="text-prompt">{profile.name}</span>{" "}
        <span className="text-muted">·</span>{" "}
        <span className="text-accent-2">{profile.title}</span>
      </div>
      <div className="text-muted">
        <span className="text-fg/70">{profile.location}</span> · This is an
        interactive CV. Inspired by{" "}
        <a
          href="https://axjns.dev"
          className="text-accent underline decoration-dotted underline-offset-2"
          target="_blank"
          rel="noopener noreferrer"
        >
          axjns.dev
        </a>
        , rebuilt for me.
      </div>
      <div className="mt-1">
        Type <span className="text-accent">help</span> to see what I can do, or
        try <span className="text-accent">whoami</span>,{" "}
        <span className="text-accent">experience</span>,{" "}
        <span className="text-accent">skills</span>,{" "}
        <span className="text-accent">contact</span>.
      </div>
    </div>
  );
}

export function Terminal() {
  const [entries, setEntries] = useState<Entry[]>(() => bootSequence());
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState<number>(-1);
  const [tabState, setTabState] = useState<{
    base: string;
    matches: string[];
    index: number;
  } | null>(null);
  const [crt, setCrt] = useState(true);
  const [showMatrix, setShowMatrix] = useState(false);
  const [touring, setTouring] = useState(false);
  const tourAbort = useRef<{ cancelled: boolean }>({ cancelled: false });
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);

  // Restore preferences (CRT only — keep history fresh per visit)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { crt?: boolean };
      if (typeof parsed.crt === "boolean") {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setCrt(parsed.crt);
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ crt }));
    } catch {}
  }, [crt]);

  // Autoscroll
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [entries, showMatrix]);

  // Auto-focus input always
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.focus();
    const onClick = () => inputRef.current?.focus();
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const print = useCallback((node: ReactNode) => {
    setEntries((prev) => [...prev, { kind: "out", node }]);
  }, []);

  const echo = useCallback((raw: string) => {
    setEntries((prev) => [...prev, { kind: "echo", raw }]);
  }, []);

  const spacer = useCallback(() => {
    setEntries((prev) => [...prev, { kind: "spacer" }]);
  }, []);

  const runTour = useCallback(
    async (steps: string[]) => {
      if (touring) return;
      tourAbort.current = { cancelled: false };
      setTouring(true);
      print(
        <div className="text-muted italic">
          starting tour. press any key to abort.
        </div>,
      );
      spacer();
      const sleep = (ms: number) =>
        new Promise<void>((res) => setTimeout(res, ms));
      for (const step of steps) {
        if (tourAbort.current.cancelled) break;
        // type out
        for (let i = 1; i <= step.length; i++) {
          if (tourAbort.current.cancelled) break;
          setInput(step.slice(0, i));
          await sleep(45 + Math.random() * 50);
        }
        if (tourAbort.current.cancelled) break;
        await sleep(220);
        const v = step;
        setInput("");
        // execute
        echo(v);
        const parsed = parse(v);
        if (parsed) {
          const cmd = findCommand(parsed.name);
          if (cmd) {
            const r = cmd.run(parsed.args);
            if (r.type === "render") {
              print(r.node);
              spacer();
            }
          }
        }
        await sleep(900);
      }
      setTouring(false);
      if (tourAbort.current.cancelled) {
        print(<div className="text-muted">tour aborted.</div>);
      } else {
        print(
          <div className="text-prompt">
            tour complete. type{" "}
            <span className="text-accent">help</span> to keep exploring.
          </div>,
        );
      }
      spacer();
    },
    [echo, print, spacer, touring],
  );

  const run = useCallback(
    (raw: string) => {
      const parsed = parse(raw);
      echo(raw);
      if (!parsed) {
        spacer();
        return;
      }
      setHistory((h) => [...h.filter((x) => x !== raw), raw]);
      setHistIdx(-1);

      const cmd = findCommand(parsed.name);
      if (!cmd) {
        print(
          <div className="text-danger">
            command not found: {parsed.name}.{" "}
            <span className="text-muted">
              try <span className="text-accent">help</span>.
            </span>
          </div>,
        );
        spacer();
        return;
      }
      const result = cmd.run(parsed.args);
      switch (result.type) {
        case "render":
          print(result.node);
          spacer();
          break;
        case "clear":
          setEntries([]);
          break;
        case "theme":
          if (result.value === "toggle") setCrt((v) => !v);
          else setCrt(result.value === "crt");
          print(
            <div className="text-muted">
              theme:{" "}
              <span className="text-accent">
                {result.value === "toggle"
                  ? "toggled"
                  : result.value === "crt"
                    ? "crt enabled"
                    : "crt disabled"}
              </span>
            </div>,
          );
          spacer();
          break;
        case "open":
          if (typeof window !== "undefined") window.open(result.url, "_blank");
          break;
        case "matrix":
          setShowMatrix(true);
          break;
        case "tour":
          void runTour(result.steps);
          break;
      }
    },
    [echo, print, spacer, runTour],
  );

  const onKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      // Any key aborts an active tour
      if (touring) {
        e.preventDefault();
        tourAbort.current.cancelled = true;
        return;
      }
      // Tab autocomplete (bash-style, case-insensitive)
      if (e.key === "Tab") {
        e.preventDefault();
        const all = commandNames();

        // Already cycling? Step through matches with Tab / Shift+Tab.
        if (tabState && tabState.matches.length > 1) {
          const dir = e.shiftKey ? -1 : 1;
          const len = tabState.matches.length;
          const next = (tabState.index + dir + len) % len;
          setTabState({ ...tabState, index: next });
          setInput(tabState.matches[next]);
          return;
        }

        // Fresh tab — match whatever is in the input
        const base = input.toLowerCase();
        const matches = all.filter((c) => c.toLowerCase().startsWith(base));
        if (matches.length === 0) {
          // tiny visual hint: bell-ish flash by clearing tabState
          setTabState(null);
          return;
        }
        if (matches.length === 1) {
          setInput(matches[0]);
          setTabState(null);
          return;
        }
        // Multiple matches: extend to longest common prefix, then list.
        const cp = longestCommonPrefix(matches);
        if (cp.length > base.length) setInput(cp);
        setTabState({ base, matches, index: -1 });
        return;
      }

      // Any other key invalidates an active tab cycle
      if (tabState) setTabState(null);

      if (e.key === "Enter") {
        e.preventDefault();
        const v = input;
        setInput("");
        run(v);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        if (history.length === 0) return;
        const next = histIdx === -1 ? history.length - 1 : Math.max(0, histIdx - 1);
        setHistIdx(next);
        setInput(history[next] ?? "");
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (histIdx === -1) return;
        const next = histIdx + 1;
        if (next >= history.length) {
          setHistIdx(-1);
          setInput("");
        } else {
          setHistIdx(next);
          setInput(history[next] ?? "");
        }
        return;
      }
      if (e.key === "l" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        setEntries([]);
        return;
      }
    },
    [history, histIdx, input, run, tabState, touring],
  );

  const visibleCommands = useMemo(
    () => COMMANDS.filter((c) => !c.hidden).slice(0, 8),
    [],
  );

  return (
    <div
      className={`relative min-h-screen flex flex-col ${
        crt ? "" : "no-crt"
      }`}
      onClick={() => inputRef.current?.focus()}
    >
      {/* Window chrome */}
      <header className="sticky top-0 z-10 backdrop-blur supports-[backdrop-filter]:bg-bg/70 border-b border-grid">
        <div className="max-w-5xl mx-auto px-4 py-2 flex items-center gap-3 text-sm">
          <div className="flex gap-1.5">
            <span className="w-3 h-3 rounded-full bg-danger/80 shadow-[0_0_8px_rgba(248,113,113,0.5)]" />
            <span className="w-3 h-3 rounded-full bg-warn/80 shadow-[0_0_8px_rgba(251,191,36,0.4)]" />
            <span className="w-3 h-3 rounded-full bg-prompt/80 shadow-[0_0_8px_rgba(52,211,153,0.5)]" />
          </div>
          <div className="text-muted truncate">
            <span className="text-fg/70">{profile.handle}</span>
            <span className="text-muted/70">@</span>
            <span className="text-fg/70">{profile.host}</span>
            <span className="text-muted/70"> — bash — 80×40</span>
          </div>
          <div className="ml-auto flex items-center gap-3 text-xs text-muted">
            <button
              className="hover:text-prompt transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                setCrt((v) => !v);
              }}
              aria-label="toggle CRT"
            >
              [CRT: {crt ? "on" : "off"}]
            </button>
            <span className="hidden sm:inline">
              <kbd className="text-fg/70">Tab</kbd>
              <span className="text-muted/60"> autocomplete</span>
            </span>
          </div>
        </div>
      </header>

      {/* Soft sweep & CRT layers */}
      {crt && (
        <>
          <div className="crt-sweep" aria-hidden />
          <div className="crt-vignette" aria-hidden />
          <div className="crt-scanlines" aria-hidden />
        </>
      )}

      {/* Terminal area */}
      <main
        ref={scrollerRef}
        className={`flex-1 overflow-y-auto ${crt ? "crt-turn-on crt-flicker" : ""}`}
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 text-[15px] leading-relaxed">
          <div className="space-y-1">
            {entries.map((e, i) => {
              if (e.kind === "spacer")
                return <div key={i} className="h-2" />;
              if (e.kind === "echo")
                return (
                  <div key={i} className="flex gap-2 text-fg/90">
                    <span className="text-prompt-dim crt-glow-soft shrink-0">
                      {PROMPT}
                    </span>
                    <span>{e.raw}</span>
                  </div>
                );
              return (
                <div key={i} className="text-fg">
                  {e.node}
                </div>
              );
            })}

            {/* Tab match hint */}
            {tabState && tabState.matches.length > 1 && (
              <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-muted text-sm pl-1">
                {tabState.matches.map((m, i) => (
                  <span
                    key={m}
                    className={
                      i === tabState.index
                        ? "text-prompt crt-glow-soft"
                        : "text-fg/70"
                    }
                  >
                    {m}
                  </span>
                ))}
              </div>
            )}

            {/* Active prompt */}
            <div className="flex gap-2 items-baseline">
              <span className="text-prompt-dim crt-glow-soft shrink-0">
                {PROMPT}
              </span>
              <div className="flex-1 relative">
                <input
                  ref={inputRef}
                  className="w-full bg-transparent border-none outline-none text-prompt crt-glow caret-prompt"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={onKeyDown}
                  spellCheck={false}
                  autoCapitalize="off"
                  autoCorrect="off"
                  aria-label="terminal input"
                />
                {input.length === 0 && (
                  <span
                    className="cursor-blink absolute left-0 top-1"
                    aria-hidden
                  />
                )}
              </div>
            </div>
          </div>

          {/* Hint footer */}
          <div className="mt-10 mb-4 flex flex-wrap gap-2 text-xs text-muted">
            <span className="text-fg/60">try:</span>
            {visibleCommands.map((c) => (
              <button
                key={c.name}
                onClick={(e) => {
                  e.stopPropagation();
                  run(c.name);
                  inputRef.current?.focus();
                }}
                className="px-2 py-0.5 border border-grid rounded-sm hover:border-prompt hover:text-prompt transition-colors"
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>
      </main>

      {/* Status bar */}
      <footer className="border-t border-grid text-xs text-muted">
        <div className="max-w-5xl mx-auto px-4 py-1.5 flex flex-wrap gap-x-4 gap-y-1 items-center">
          <span>
            <span className="text-prompt">●</span> online
          </span>
          <span className="hidden sm:inline">{profile.location}</span>
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-prompt transition-colors"
          >
            linkedin
          </a>
          <a
            href={`mailto:${profile.email}`}
            className="hover:text-prompt transition-colors"
          >
            {profile.email}
          </a>
          <span className="ml-auto text-muted/60">
            ⌘L clear · Tab complete · ↑↓ history
          </span>
        </div>
      </footer>

      {showMatrix && (
        <MatrixRain
          duration={4000}
          onDone={() => {
            setShowMatrix(false);
            print(
              <div className="text-prompt">
                follow the white rabbit. type{" "}
                <span className="text-accent">whoami</span>.
              </div>,
            );
            spacer();
          }}
        />
      )}
    </div>
  );
}
