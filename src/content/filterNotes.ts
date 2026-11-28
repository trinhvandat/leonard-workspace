import type { Maturity } from "./maturity";

/**
 * Active filter selection for the `/notes` list — the prototype's
 * `listState`. `"all"` / `null` mean "no filter on this dimension". Both
 * dimensions are single-select (D4).
 */
export interface NoteFilter {
  maturity: Maturity | "all";
  topic: string | null;
}

/**
 * The shape `filterNotes` needs — any note-like object with `maturity` and
 * `topics` works, so it operates equally over full `Note[]` and the lighter
 * card-summary projection the `/notes` page ships to the client (D1).
 */
export interface FilterableNote {
  maturity: Maturity;
  topics: string[];
}

/**
 * Pure filter over notes — maturity then topic, preserving the caller's
 * sort order (the caller pre-sorts newest-`tended`-first, D6; this function
 * never re-sorts). `"all"` maturity and `null` topic mean "no filter on that
 * dimension". No match on either dimension yields `[]`.
 */
export function filterNotes<T extends FilterableNote>(
  notes: readonly T[],
  filter: NoteFilter,
): T[] {
  return notes
    .filter((note) => filter.maturity === "all" || note.maturity === filter.maturity)
    .filter((note) => filter.topic === null || note.topics.includes(filter.topic));
}
