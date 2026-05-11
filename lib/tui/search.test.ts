import { describe, it, expect } from "vitest";
import { INDEX, rank, hitActions, type IndexedItem } from "./search";

// ---------------------------------------------------------------------------
// Index shape
// ---------------------------------------------------------------------------

describe("search — INDEX", () => {
  it("contains items of every expected kind", () => {
    const kinds = new Set(INDEX.map((i) => i.kind));
    expect(kinds.has("command")).toBe(true);
    expect(kinds.has("section")).toBe(true);
    expect(kinds.has("job")).toBe(true);
    expect(kinds.has("skill")).toBe(true);
    expect(kinds.has("cert")).toBe(true);
  });

  it("includes the experience command (':experience')", () => {
    const expCmd = INDEX.find(
      (i) => i.kind === "command" && i.id === "experience",
    );
    expect(expCmd).toBeDefined();
    expect(expCmd?.title).toBe(":experience");
  });

  it("includes the whoami section", () => {
    const whoami = INDEX.find(
      (i) => i.kind === "section" && i.id === "whoami",
    );
    expect(whoami).toBeDefined();
  });

  it("includes the scrum-inc job", () => {
    const scrum = INDEX.find(
      (i) => i.kind === "job" && i.id === "scrum-inc",
    );
    expect(scrum).toBeDefined();
    expect(scrum?.path).toEqual(["experience", "scrum-inc"]);
  });
});

// ---------------------------------------------------------------------------
// Ranker — empty / no-match
// ---------------------------------------------------------------------------

describe("rank — empty and no-match cases", () => {
  it("empty query returns []", () => {
    expect(rank("")).toEqual([]);
  });

  it("whitespace-only query returns []", () => {
    expect(rank("   ")).toEqual([]);
  });

  it("a query with no matches returns []", () => {
    expect(rank("zzzzzzz")).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// Ranker — happy paths
// ---------------------------------------------------------------------------

describe("rank — matches and ordering", () => {
  it("'exp' surfaces the experience command/section at the top", () => {
    const hits = rank("exp");
    expect(hits.length).toBeGreaterThan(0);
    // Top hit should be either the ':experience' command or the
    // 'experience' section — both are title-prefix matches.
    const top = hits[0];
    const isExperience =
      (top.kind === "command" && top.id === "experience") ||
      (top.kind === "section" && top.id === "experience");
    expect(isExperience).toBe(true);
  });

  it("'scrum' returns the scrum-inc job", () => {
    const hits = rank("scrum");
    const scrum = hits.find((h) => h.kind === "job" && h.id === "scrum-inc");
    expect(scrum).toBeDefined();
  });

  it("'DORA' matches inside the scrum-inc job body (case-insensitive)", () => {
    const hits = rank("DORA");
    const scrum = hits.find((h) => h.kind === "job" && h.id === "scrum-inc");
    expect(scrum).toBeDefined();
  });

  it("'EXP' and 'exp' produce the same hit ranking", () => {
    const upper = rank("EXP");
    const lower = rank("exp");
    expect(upper.length).toBe(lower.length);
    for (let i = 0; i < upper.length; i++) {
      expect(upper[i].id).toBe(lower[i].id);
      expect(upper[i].kind).toBe(lower[i].kind);
    }
  });

  it("caps results at 12", () => {
    // Single-letter common query likely matches many bodies; still capped.
    const hits = rank("e");
    expect(hits.length).toBeLessThanOrEqual(12);
  });
});

// ---------------------------------------------------------------------------
// hitActions — action sequence per kind
// ---------------------------------------------------------------------------

describe("hitActions — action sequence per kind", () => {
  function fakeItem(
    kind: IndexedItem["kind"],
    id: string,
    overrides: Partial<IndexedItem> = {},
  ): IndexedItem {
    return {
      kind,
      id,
      title: overrides.title ?? id,
      body: overrides.body ?? "",
      path: overrides.path ?? [id],
      titleLc: (overrides.title ?? id).toLowerCase(),
      bodyLc: (overrides.body ?? "").toLowerCase(),
    };
  }

  it("command hit dispatches the command's actions + CLOSE_MODE", () => {
    const hit = fakeItem("command", "whoami");
    const actions = hitActions(hit);
    expect(actions).toEqual([
      { type: "OPEN_SECTION", id: "whoami" },
      { type: "CLOSE_MODE" },
    ]);
  });

  it("command hit for tour falls through to CLOSE_MODE only", () => {
    const hit = fakeItem("command", "tour");
    const actions = hitActions(hit);
    expect(actions).toEqual([{ type: "CLOSE_MODE" }]);
  });

  it("unknown command hit still yields CLOSE_MODE", () => {
    const hit = fakeItem("command", "bogus-command-name");
    const actions = hitActions(hit);
    expect(actions).toEqual([{ type: "CLOSE_MODE" }]);
  });

  it("section hit → OPEN_SECTION + CLOSE_MODE", () => {
    const hit = fakeItem("section", "experience");
    const actions = hitActions(hit);
    expect(actions).toEqual([
      { type: "OPEN_SECTION", id: "experience" },
      { type: "CLOSE_MODE" },
    ]);
  });

  it("job hit → OPEN_SECTION(experience) + DRILL_IN + CLOSE_MODE", () => {
    const hit = fakeItem("job", "scrum-inc");
    const actions = hitActions(hit);
    expect(actions).toEqual([
      { type: "OPEN_SECTION", id: "experience" },
      { type: "DRILL_IN", id: "scrum-inc" },
      { type: "CLOSE_MODE" },
    ]);
  });

  it("skill hit → OPEN_SECTION(skills) + DRILL_IN + CLOSE_MODE", () => {
    const hit = fakeItem("skill", "programming");
    const actions = hitActions(hit);
    expect(actions).toEqual([
      { type: "OPEN_SECTION", id: "skills" },
      { type: "DRILL_IN", id: "programming" },
      { type: "CLOSE_MODE" },
    ]);
  });

  it("cert hit → OPEN_SECTION(certifications) + DRILL_IN + CLOSE_MODE", () => {
    const hit = fakeItem("cert", "istqb-ctfl");
    const actions = hitActions(hit);
    expect(actions).toEqual([
      { type: "OPEN_SECTION", id: "certifications" },
      { type: "DRILL_IN", id: "istqb-ctfl" },
      { type: "CLOSE_MODE" },
    ]);
  });
});
