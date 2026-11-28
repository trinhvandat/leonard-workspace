import { describe, expect, it } from "vitest";
import { makeNote } from "./fixtures";
import { filterNotes } from "./filterNotes";

/**
 * Pure unit tests for `filterNotes` (docs/plans/notes-list.md §3/§6 gate 1).
 * Order is the caller's — these fixtures are deliberately out of `tended`
 * order so a passing "preserves order" case actually proves something.
 */
describe("filterNotes", () => {
  const alpha = makeNote({
    slug: "alpha",
    maturity: "evergreen",
    topics: ["architecture", "postgres"],
  });
  const beta = makeNote({ slug: "beta", maturity: "budding", topics: ["architecture"] });
  const gamma = makeNote({ slug: "gamma", maturity: "seedling", topics: ["postgres"] });
  const notes = [beta, alpha, gamma];

  it("returns every note unfiltered when maturity is 'all' and topic is null", () => {
    expect(filterNotes(notes, { maturity: "all", topic: null })).toEqual(notes);
  });

  it("filters by maturity only", () => {
    expect(filterNotes(notes, { maturity: "evergreen", topic: null })).toEqual([alpha]);
  });

  it("filters by topic only", () => {
    expect(filterNotes(notes, { maturity: "all", topic: "postgres" })).toEqual([alpha, gamma]);
  });

  it("combines maturity and topic filters", () => {
    expect(filterNotes(notes, { maturity: "evergreen", topic: "postgres" })).toEqual([alpha]);
  });

  it("returns an empty array when nothing matches", () => {
    expect(filterNotes(notes, { maturity: "seedling", topic: "architecture" })).toEqual([]);
  });

  it("preserves the caller's order (does not re-sort)", () => {
    expect(filterNotes(notes, { maturity: "all", topic: "architecture" })).toEqual([beta, alpha]);
  });
});
