import {
  jobs,
  skills,
  certifications,
  education,
} from "@/lib/cv-data";

export type NavItem = {
  id: string;
  label: string;
  count?: number;
  drillable: boolean;
  href?: string;
};

export const items: NavItem[] = [
  { id: "whoami", label: "whoami", drillable: false },
  { id: "about", label: "about", drillable: false },
  {
    id: "experience",
    label: "experience",
    count: jobs.length,
    drillable: true,
  },
  { id: "skills", label: "skills", count: skills.length, drillable: true },
  {
    id: "certifications",
    label: "certifications",
    count: certifications.length,
    drillable: true,
  },
  {
    id: "education",
    label: "education",
    count: education.length,
    drillable: false,
  },
  { id: "contact", label: "contact", drillable: false },
  { id: "social", label: "social", drillable: false },
  { id: "cv", label: "cv", drillable: false, href: "/cv.pdf" },
];

// ---------------------------------------------------------------------------
// Lookups
// ---------------------------------------------------------------------------

const VALID_TOP_IDS: Set<string> = new Set(items.map((i) => i.id));
const DRILLABLE_IDS: Set<string> = new Set(
  items.filter((i) => i.drillable).map((i) => i.id),
);

export function findItemById(id: string): NavItem | undefined {
  return items.find((i) => i.id === id);
}

export function findItemIndex(id: string): number {
  return items.findIndex((i) => i.id === id);
}

export function isDrillable(id: string): boolean {
  return DRILLABLE_IDS.has(id);
}

// ---------------------------------------------------------------------------
// Drill-down lookups by section
// ---------------------------------------------------------------------------

export function jobIds(): string[] {
  return jobs.map((j) => j.id);
}

export function jobById(id: string) {
  return jobs.find((j) => j.id === id);
}

export function skillGroupNames(): string[] {
  return skills.map((s) => s.group);
}

export function skillGroupById(id: string) {
  // Skill groups don't have machine ids; we slugify for URL stability.
  return skills.find((s) => slugify(s.group) === id || s.group === id);
}

export function certIds(): string[] {
  return certifications.map((c) => slugify(c.name));
}

export function certById(id: string) {
  return certifications.find(
    (c) => slugify(c.name) === id || c.name === id,
  );
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ---------------------------------------------------------------------------
// Route resolution
// ---------------------------------------------------------------------------

export type RouteResolution =
  | { kind: "top"; itemId: string }
  | {
      kind: "detail";
      section: "experience" | "skills" | "certifications";
      id: string;
    }
  | { kind: "missing"; reason: string };

const HOME_ID = "whoami";

/**
 * Map a navStack to a renderable route. An empty stack defaults to the home
 * section (`whoami`). Unknown ids resolve to `missing` so the content pane
 * can render a graceful inline error.
 */
export function route(navStack: string[]): RouteResolution {
  if (navStack.length === 0) {
    return { kind: "top", itemId: HOME_ID };
  }

  const head = navStack[0];

  if (!VALID_TOP_IDS.has(head)) {
    return { kind: "missing", reason: `unknown section: ${head}` };
  }

  if (navStack.length === 1) {
    return { kind: "top", itemId: head };
  }

  // Depth >= 2: drill-down. Only experience / skills / certifications
  // know how to render a detail view.
  const detailId = navStack[1];

  if (head === "experience") {
    if (!jobById(detailId)) {
      return { kind: "missing", reason: `no job: ${detailId}` };
    }
    return { kind: "detail", section: "experience", id: detailId };
  }
  if (head === "skills") {
    if (!skillGroupById(detailId)) {
      return { kind: "missing", reason: `no skill group: ${detailId}` };
    }
    return { kind: "detail", section: "skills", id: detailId };
  }
  if (head === "certifications") {
    if (!certById(detailId)) {
      return { kind: "missing", reason: `no certification: ${detailId}` };
    }
    return { kind: "detail", section: "certifications", id: detailId };
  }

  // Top-level non-drillable item with stray detail id.
  return { kind: "missing", reason: `cannot drill into ${head}` };
}

/**
 * Returns the top-level NavItem currently active, or undefined if the
 * navStack is empty / unknown.
 */
export function currentSection(navStack: string[]): NavItem | undefined {
  const head = navStack.length === 0 ? HOME_ID : navStack[0];
  return findItemById(head);
}
