import { describe, expect, it } from "vitest";
import type { Paragraph } from "./types.ts";
import { checkVagueStart, checkWords } from "./word-rules.ts";

const para = (text: string, line = 1): Paragraph[] => [
  { line, kind: "text", sentences: [{ line, text, words: text.split(/\s+/).length }] },
];

describe("checkWords", () => {
  it("flags banned words with suggestions, any case", () => {
    const f = checkWords(para("JUST run it, e.g. with Maven."));
    expect(f.map((x) => [x.rule, x.suggestion])).toEqual([
      ["banned-word", "delete it"],
      ["banned-word", "for example"],
    ]);
  });

  it("flags negative and 'd/'ve contractions, including curly apostrophes", () => {
    expect(checkWords(para("Don’t do that. I'd say we've won.")).map((x) => x.rule)).toEqual([
      "contraction",
      "contraction",
      "contraction",
    ]);
  });

  it("allows the allow-list and possessives", () => {
    expect(
      checkWords(para("It's fine, you'll see Java's rules. I'm sure we're ok, let's go.")),
    ).toEqual([]);
  });

  it("flags that's/there's but not other 's forms", () => {
    expect(checkWords(para("That's the garden's door.")).map((x) => x.message)).toEqual([
      expect.stringContaining("That's"),
    ]);
  });

  it("flags plain-word phrases with their replacement", () => {
    expect(checkWords(para("Let's find out what works out of the box."))[0]).toMatchObject({
      rule: "plain-word",
      suggestion: "learn",
    });
  });
});

describe("checkVagueStart", () => {
  it("flags a bare This/It + verb start, not This + noun", () => {
    expect(checkVagueStart(para("This means the loop stops.", 7))).toEqual([
      expect.objectContaining({ line: 7, rule: "vague-start" }),
    ]);
    expect(checkVagueStart(para("This method returns a value."))).toEqual([]);
  });

  it("names the subject in the message, without rendering a verb as a noun", () => {
    expect(checkVagueStart(para("This means the loop stops."))[0].message).toBe(
      'Name the subject: write "This <noun> …" instead of "This means".',
    );
  });

  it("tells the writer to replace a bare It with its noun", () => {
    expect(checkVagueStart(para("It means the loop stops."))[0].message).toBe(
      'Name the subject: replace "It" with the noun it points to.',
    );
  });
});
