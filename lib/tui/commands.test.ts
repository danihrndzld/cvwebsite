import { describe, expect, it } from "vitest";
import {
  TOUR_STEPS,
  autocomplete,
  commands,
  cycleAutocomplete,
  lookup,
  parse,
} from "./commands";
import { getInitialState, type State } from "./mode";
import { jobs, skills, certifications } from "@/lib/cv-data";
import { slugify } from "./nav";

function freshState(overrides: Partial<State> = {}): State {
  return { ...getInitialState(), ...overrides };
}

// ---------------------------------------------------------------------------
// parse
// ---------------------------------------------------------------------------

describe("parse", () => {
  it("splits a name and args", () => {
    expect(parse("experience 1")).toEqual({
      name: "experience",
      args: ["1"],
    });
  });

  it("handles trailing whitespace", () => {
    expect(parse("experience  ")).toEqual({
      name: "experience",
      args: [],
    });
  });

  it("strips a leading colon", () => {
    expect(parse(":theme tokyo-night")).toEqual({
      name: "theme",
      args: ["tokyo-night"],
    });
  });

  it("returns null for empty input", () => {
    expect(parse("")).toBeNull();
    expect(parse("   ")).toBeNull();
    expect(parse(":")).toBeNull();
  });

  it("lower-cases the command name", () => {
    expect(parse("EXPERIENCE")?.name).toBe("experience");
  });
});

// ---------------------------------------------------------------------------
// lookup
// ---------------------------------------------------------------------------

describe("lookup", () => {
  it("returns a command by canonical name", () => {
    expect(lookup("certifications")?.name).toBe("certifications");
  });

  it("returns a command via an alias", () => {
    expect(lookup("certs")?.name).toBe("certifications");
  });

  it("is case-insensitive", () => {
    expect(lookup("CERTS")?.name).toBe("certifications");
    expect(lookup("Experience")?.name).toBe("experience");
  });

  it("returns undefined for an unknown name", () => {
    expect(lookup("nope")).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// :experience
// ---------------------------------------------------------------------------

describe(":experience", () => {
  const spec = lookup("experience")!;

  it("with no args opens the experience section", () => {
    const r = spec.run(freshState(), [], 0);
    expect(r.kind).toBe("actions");
    if (r.kind !== "actions") return;
    expect(r.actions).toEqual([{ type: "OPEN_SECTION", id: "experience" }]);
  });

  it("with a 1-based index drills into that job", () => {
    const r = spec.run(freshState(), ["1"], 0);
    expect(r.kind).toBe("actions");
    if (r.kind !== "actions") return;
    expect(r.actions).toEqual([
      { type: "OPEN_SECTION", id: "experience" },
      { type: "DRILL_IN", id: jobs[0].id },
    ]);
  });

  it("with a job id drills in directly", () => {
    const r = spec.run(freshState(), [jobs[0].id], 0);
    expect(r.kind).toBe("actions");
    if (r.kind !== "actions") return;
    expect(r.actions[1]).toEqual({ type: "DRILL_IN", id: jobs[0].id });
  });

  it("with an out-of-range index returns an error", () => {
    const r = spec.run(freshState(), ["99"], 0);
    expect(r).toEqual({ kind: "error", text: "no record" });
  });

  it("with an unknown id returns an error", () => {
    const r = spec.run(freshState(), ["bogus-id"], 0);
    expect(r).toEqual({ kind: "error", text: "no record" });
  });
});

// ---------------------------------------------------------------------------
// :theme
// ---------------------------------------------------------------------------

describe(":theme", () => {
  const spec = lookup("theme")!;

  it("sets a valid theme by name", () => {
    const r = spec.run(freshState(), ["tokyo-night"], 0);
    expect(r.kind).toBe("actions");
    if (r.kind !== "actions") return;
    expect(r.actions).toEqual([{ type: "SET_THEME", id: "tokyo-night" }]);
  });

  it("rejects an unknown theme", () => {
    const r = spec.run(freshState(), ["bogus"], 0);
    expect(r).toEqual({ kind: "error", text: "unknown theme" });
  });

  it("cycles to the next theme when no arg is given", () => {
    const r = spec.run(freshState({ theme: "default" }), [], 0);
    expect(r.kind).toBe("actions");
    if (r.kind !== "actions") return;
    expect(r.actions[0].type).toBe("SET_THEME");
    if (r.actions[0].type !== "SET_THEME") return;
    expect(r.actions[0].id).not.toBe("default");
  });

  it("is case-insensitive on theme names", () => {
    const r = spec.run(freshState(), ["TOKYO-NIGHT"], 0);
    expect(r.kind).toBe("actions");
  });
});

// ---------------------------------------------------------------------------
// :tour / :help / :clear / :redraw
// ---------------------------------------------------------------------------

describe(":tour / :help / :clear / :redraw", () => {
  it(":tour returns a tour result with the full step list", () => {
    const r = lookup("tour")!.run(freshState(), [], 0);
    expect(r).toEqual({ kind: "tour", steps: TOUR_STEPS });
  });

  it(":help opens HELP mode", () => {
    const r = lookup("help")!.run(freshState(), [], 0);
    expect(r.kind).toBe("actions");
    if (r.kind !== "actions") return;
    expect(r.actions).toEqual([{ type: "OPEN_MODE", mode: "HELP" }]);
  });

  it(":clear and :redraw both produce REDRAW", () => {
    expect(lookup("clear")!.run(freshState(), [], 0)).toEqual({
      kind: "actions",
      actions: [{ type: "REDRAW" }],
    });
    expect(lookup("redraw")!.run(freshState(), [], 0)).toEqual({
      kind: "actions",
      actions: [{ type: "REDRAW" }],
    });
  });
});

// ---------------------------------------------------------------------------
// :skills / :certs detail
// ---------------------------------------------------------------------------

describe(":skills [group]", () => {
  const spec = lookup("skills")!;

  it("with no arg opens the skills section", () => {
    const r = spec.run(freshState(), [], 0);
    expect(r.kind).toBe("actions");
    if (r.kind !== "actions") return;
    expect(r.actions).toEqual([{ type: "OPEN_SECTION", id: "skills" }]);
  });

  it("with a known group slug drills in", () => {
    const groupSlug = slugify(skills[0].group);
    const r = spec.run(freshState(), [groupSlug], 0);
    expect(r.kind).toBe("actions");
    if (r.kind !== "actions") return;
    expect(r.actions).toEqual([
      { type: "OPEN_SECTION", id: "skills" },
      { type: "DRILL_IN", id: groupSlug },
    ]);
  });

  it("with an unknown group returns an error", () => {
    const r = spec.run(freshState(), ["nope"], 0);
    expect(r).toEqual({ kind: "error", text: "no record" });
  });
});

describe(":certifications [id]", () => {
  const spec = lookup("certifications")!;

  it("with a known cert slug drills in", () => {
    const certSlug = slugify(certifications[0].name);
    const r = spec.run(freshState(), [certSlug], 0);
    expect(r.kind).toBe("actions");
    if (r.kind !== "actions") return;
    expect(r.actions[1]).toEqual({ type: "DRILL_IN", id: certSlug });
  });

  it(":certs alias works", () => {
    expect(lookup("certs")!.name).toBe("certifications");
  });
});

// ---------------------------------------------------------------------------
// Registry sanity
// ---------------------------------------------------------------------------

describe("registry", () => {
  it("contains the expected commands", () => {
    const names = commands.map((c) => c.name).sort();
    expect(names).toEqual(
      [
        "about",
        "certifications",
        "clear",
        "contact",
        "cv",
        "education",
        "experience",
        "help",
        "redraw",
        "skills",
        "social",
        "theme",
        "tour",
        "whoami",
      ].sort(),
    );
  });
});

// ---------------------------------------------------------------------------
// autocomplete
// ---------------------------------------------------------------------------

describe("autocomplete", () => {
  it("returns the full command list as a cycle when buffer is empty", () => {
    const r = autocomplete("", freshState());
    expect(r.cycle).toBeDefined();
    expect(r.cycle!.matches.length).toBeGreaterThan(5);
  });

  it("extends to the longest common prefix when there are multiple matches", () => {
    const r = autocomplete("e", freshState());
    expect(r.cycle).toBeDefined();
    // "experience", "education", "edu" all start with "e"; LCP is "e".
    // Since the partial already equals the LCP, buffer stays the same.
    expect(r.cycle!.matches.length).toBeGreaterThanOrEqual(2);
  });

  it("snaps the buffer to a unique match", () => {
    // "wh" matches only "whoami".
    const r = autocomplete("wh", freshState());
    expect(r.buffer).toBe("whoami");
  });

  it("is case-insensitive when matching commands", () => {
    const r = autocomplete("EXP", freshState());
    expect(r.buffer.toLowerCase()).toBe("experience");
  });

  it("preserves a leading colon", () => {
    const r = autocomplete(":wh", freshState());
    expect(r.buffer).toBe(":whoami");
  });

  it("completes the active arg after a space", () => {
    const r = autocomplete("experience ", freshState());
    expect(r.buffer === "experience " || r.cycle).toBeTruthy();
    if (r.cycle) {
      expect(r.cycle.matches).toEqual(jobs.map((j) => j.id));
    }
  });

  it("completes theme names on the theme command", () => {
    // Only "tokyo-night" starts with "to" — should snap to the unique match.
    const r = autocomplete("theme to", freshState());
    expect(r.buffer).toBe("theme tokyo-night");
  });

  it("returns a cycle when multiple theme names share a prefix", () => {
    // "c" matches catppuccin-mocha only; "g" matches gruvbox-dark only.
    // But the empty arg ("theme ") should surface the full theme list.
    const r = autocomplete("theme ", freshState());
    expect(r.cycle).toBeDefined();
    expect(r.cycle!.matches.length).toBeGreaterThan(1);
  });

  it("returns the buffer unchanged when no completion is possible", () => {
    const r = autocomplete("xyznope", freshState());
    expect(r.buffer).toBe("xyznope");
    expect(r.cycle).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// cycleAutocomplete
// ---------------------------------------------------------------------------

describe("cycleAutocomplete", () => {
  it("advances forward through the match list", () => {
    const cycle = { matches: ["alpha", "beta", "gamma"], index: -1 };
    const r1 = cycleAutocomplete("a", cycle, 1);
    expect(r1.buffer).toBe("alpha");
    expect(r1.cycle.index).toBe(0);

    const r2 = cycleAutocomplete("alpha", r1.cycle, 1);
    expect(r2.buffer).toBe("beta");
    expect(r2.cycle.index).toBe(1);
  });

  it("wraps when cycling forward past the end", () => {
    const cycle = { matches: ["a", "b", "c"], index: 2 };
    const r = cycleAutocomplete("c", cycle, 1);
    expect(r.buffer).toBe("a");
    expect(r.cycle.index).toBe(0);
  });

  it("wraps when cycling backward past the start", () => {
    const cycle = { matches: ["a", "b", "c"], index: 0 };
    const r = cycleAutocomplete("a", cycle, -1);
    expect(r.buffer).toBe("c");
    expect(r.cycle.index).toBe(2);
  });

  it("cycles arg-tokens when buffer has a space", () => {
    const cycle = {
      matches: ["scrum-inc", "telus", "bitmec"],
      index: -1,
    };
    const r = cycleAutocomplete("experience scr", cycle, 1);
    expect(r.buffer).toBe("experience scrum-inc");
  });

  it("preserves the colon prefix when cycling", () => {
    const cycle = { matches: ["alpha", "beta"], index: -1 };
    const r = cycleAutocomplete(":a", cycle, 1);
    expect(r.buffer).toBe(":alpha");
  });
});
