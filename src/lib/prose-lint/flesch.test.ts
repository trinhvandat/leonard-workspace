import { describe, expect, it } from "vitest";
import { countSyllables, fleschReadingEase } from "./flesch.ts";

describe("fleschReadingEase", () => {
  it("computes Flesch Reading Ease", () => {
    expect(fleschReadingEase([{ line: 1, text: "The cat sat on the mat.", words: 6 }])).toBe(116.1);
    expect(fleschReadingEase([])).toBeNull();
  });
});

describe("countSyllables", () => {
  it("counts syllables with the vowel-group heuristic", () => {
    expect(["cat", "table", "variable", "the", "mat."].map(countSyllables)).toEqual([
      1, 2, 3, 1, 1,
    ]);
  });
});
