import { describe, expect, it } from "vitest";
import type { Paragraph } from "./types.ts";
import { checkParagraphLength, checkSentenceLength } from "./length-rules.ts";

const sentence = (words: number, line = 1) => ({
  line,
  text: Array(words).fill("word").join(" "),
  words,
});

describe("checkSentenceLength", () => {
  it("warns above 25 words, not at 25", () => {
    const ps = [
      { line: 1, kind: "text", sentences: [sentence(25), sentence(26, 2)] },
    ] as Paragraph[];
    expect(checkSentenceLength(ps)).toEqual([
      { line: 2, rule: "sentence-length", message: "Sentence has 26 words (max 25)." },
    ]);
  });

  it("skips headings for sentence length", () => {
    expect(
      checkSentenceLength([{ line: 1, kind: "heading", sentences: [sentence(30)] }] as Paragraph[]),
    ).toEqual([]);
  });
});

describe("checkParagraphLength", () => {
  it("warns on more than 6 sentences or more than 150 words per paragraph", () => {
    const seven = { line: 4, kind: "text", sentences: Array(7).fill(sentence(5)) } as Paragraph;
    const long = { line: 9, kind: "text", sentences: Array(6).fill(sentence(26)) } as Paragraph;
    expect(checkParagraphLength([seven, long]).map((f) => [f.line, f.message])).toEqual([
      [4, "Paragraph has 7 sentences (max 6)."],
      [9, "Paragraph has 156 words (max 150)."],
    ]);
  });
});
