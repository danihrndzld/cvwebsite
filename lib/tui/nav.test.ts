import { describe, it, expect } from "vitest";
import { route, currentSection, items, slugify } from "./nav";

describe("route", () => {
  it("empty stack defaults to whoami home", () => {
    const r = route([]);
    expect(r).toEqual({ kind: "top", itemId: "whoami" });
  });

  it("['experience'] returns top experience", () => {
    const r = route(["experience"]);
    expect(r).toEqual({ kind: "top", itemId: "experience" });
  });

  it("['experience', 'scrum-inc'] returns detail", () => {
    const r = route(["experience", "scrum-inc"]);
    expect(r).toEqual({
      kind: "detail",
      section: "experience",
      id: "scrum-inc",
    });
  });

  it("['experience', 'bogus-id'] returns missing", () => {
    const r = route(["experience", "bogus-id"]);
    expect(r.kind).toBe("missing");
  });

  it("['skills', 'programming'] returns detail (slugified group)", () => {
    const r = route(["skills", "programming"]);
    expect(r).toEqual({
      kind: "detail",
      section: "skills",
      id: "programming",
    });
  });

  it("['certifications', <slug>] returns detail", () => {
    // first cert: "Scrum@Scale Practitioner" -> "scrum-scale-practitioner"
    const slug = slugify("Scrum@Scale Practitioner");
    const r = route(["certifications", slug]);
    expect(r).toEqual({
      kind: "detail",
      section: "certifications",
      id: slug,
    });
  });

  it("unknown top id returns missing", () => {
    const r = route(["bogus"]);
    expect(r.kind).toBe("missing");
  });

  it("drilling into a non-drillable top section returns missing", () => {
    const r = route(["whoami", "x"]);
    expect(r.kind).toBe("missing");
  });
});

describe("currentSection", () => {
  it("empty stack → whoami item", () => {
    const item = currentSection([]);
    expect(item?.id).toBe("whoami");
  });

  it("['experience'] → experience item", () => {
    const item = currentSection(["experience"]);
    expect(item?.id).toBe("experience");
  });

  it("['experience', 'scrum-inc'] still returns experience top item", () => {
    const item = currentSection(["experience", "scrum-inc"]);
    expect(item?.id).toBe("experience");
  });

  it("unknown id → undefined", () => {
    const item = currentSection(["bogus"]);
    expect(item).toBeUndefined();
  });
});

describe("nav items", () => {
  it("contains all required sections", () => {
    const ids = items.map((i) => i.id);
    expect(ids).toEqual([
      "whoami",
      "about",
      "experience",
      "skills",
      "certifications",
      "education",
      "contact",
      "social",
      "cv",
    ]);
  });

  it("experience / skills / certifications are drillable", () => {
    expect(items.find((i) => i.id === "experience")?.drillable).toBe(true);
    expect(items.find((i) => i.id === "skills")?.drillable).toBe(true);
    expect(items.find((i) => i.id === "certifications")?.drillable).toBe(true);
  });
});

describe("slugify", () => {
  it("normalises whitespace and punctuation", () => {
    expect(slugify("Scrum@Scale Practitioner")).toBe(
      "scrum-scale-practitioner",
    );
    expect(slugify("DevOps & CI/CD")).toBe("devops-ci-cd");
    expect(slugify("  Hello   World  ")).toBe("hello-world");
  });
});
