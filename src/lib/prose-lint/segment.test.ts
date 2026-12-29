import { describe, expect, it } from "vitest";
import { splitSentences, toParagraphs } from "./segment.ts";

describe("toParagraphs", () => {
  it("joins wrapped lines into one paragraph and keeps start lines per sentence", () => {
    const lines = [
      { line: 3, text: "I merge a pull request. A few minutes later", kind: "text" },
      { line: 4, text: "the new version is live.", kind: "text" },
      { line: 5, text: "", kind: "blank" },
      { line: 6, text: "Second paragraph.", kind: "text" },
    ] as const;
    const ps = toParagraphs([...lines]);
    expect(ps).toHaveLength(2);
    expect(ps[0].sentences.map((s) => [s.line, s.words])).toEqual([
      [3, 5],
      [3, 9],
    ]);
    expect(ps[1].line).toBe(6);
  });

  it("treats each heading and list item as its own paragraph", () => {
    const ps = toParagraphs([
      { line: 1, text: "Why a front door", kind: "heading" },
      { line: 2, text: "Cloudflare is the first stop.", kind: "list" },
      { line: 3, text: "  It answers DNS.", kind: "text" },
      { line: 4, text: "The VPS is one server.", kind: "list" },
    ]);
    expect(ps.map((p) => [p.kind, p.sentences.length])).toEqual([
      ["heading", 1],
      ["list", 2],
      ["list", 1],
    ]);
  });
});

describe("splitSentences", () => {
  it("does not split on versions, file names or abbreviations", () => {
    const s = splitSentences(
      "Install Java 21.0.2 and open Main.java, e.g. in an editor. Then run it.",
      1,
      [0],
    );
    expect(s.map((x) => x.text)).toEqual([
      "Install Java 21.0.2 and open Main.java, e.g. in an editor.",
      "Then run it.",
    ]);
  });

  it("splits on ? and ! followed by a capital", () => {
    expect(splitSentences("What will this print? Run it! It prints 3.", 1, [0])).toHaveLength(3);
  });
});
