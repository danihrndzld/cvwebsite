export const NS = "daniel-cv";

/**
 * Read a JSON-serialised value from localStorage.
 * Returns `fallback` on absence, parse failure, or SSR.
 */
export function get<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(`${NS}:${key}`);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/**
 * Persist a JSON-serialised value to localStorage.
 * Swallows exceptions (private browsing, quota exceeded, SSR).
 */
export function set<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(`${NS}:${key}`, JSON.stringify(value));
  } catch {
    // swallow
  }
}
