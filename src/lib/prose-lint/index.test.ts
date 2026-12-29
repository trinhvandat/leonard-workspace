import { describe, expect, it } from "vitest";
import { formatReport, lintProse } from "./index.ts";

describe("lintProse", () => {
  it("reports original line numbers after frontmatter and code", () => {
    const src = "---\ntitle: x\n---\n\n```js\nconst a = 1;\n```\n\nYou just run it.\n";
    expect(lintProse(src).findings).toEqual([
      expect.objectContaining({ line: 9, rule: "banned-word" }),
    ]);
  });

  it("returns stats", () => {
    expect(lintProse("The cat sat on the mat.").stats).toEqual({
      sentences: 1,
      words: 6,
      avgSentenceLength: 6,
      fleschReadingEase: 116.1,
    });
  });

  it("returns zero stats with no sentences", () => {
    expect(lintProse("").stats).toEqual({
      sentences: 0,
      words: 0,
      avgSentenceLength: 0,
      fleschReadingEase: null,
    });
  });

  it("sorts findings by line, then by rule", () => {
    const src = "Just go. This means it works, e.g. now.";
    const findings = lintProse(src).findings;
    for (let i = 1; i < findings.length; i++) {
      const prev = findings[i - 1];
      const cur = findings[i];
      if (prev.line === cur.line) {
        expect(prev.rule.localeCompare(cur.rule)).toBeLessThanOrEqual(0);
      } else {
        expect(prev.line).toBeLessThan(cur.line);
      }
    }
  });

  it("a key-terms table raises no findings", () => {
    const src = [
      "| Term | Plain meaning | Example |",
      "|---|---|---|",
      "| object | a value that holds data | a BankAccount |",
      "A BankAccount holds a balance.",
    ].join("\n");
    expect(lintProse(src).findings).toEqual([]);
  });
});

describe("formatReport", () => {
  it("formats a clean report", () => {
    expect(formatReport("a.mdx", lintProse("The cat sat on the mat."))).toBe(
      "a.mdx — no warnings\n  avg sentence 6 words · Flesch 116.1 (info, target 60–80)",
    );
  });

  it("formats a report with one warning, singular", () => {
    const report = lintProse("Just go.");
    const text = formatReport("a.mdx", report);
    expect(text.split("\n")[0]).toBe("a.mdx — 1 warning");
  });

  it("formats a report with multiple warnings, plural, each with line/rule/message", () => {
    const report = lintProse("Just go. Don't stop.");
    const text = formatReport("a.mdx", report);
    const lines = text.split("\n");
    expect(lines[0]).toBe("a.mdx — 2 warnings");
    expect(lines[1]).toMatch(/^ {2}1 {2}banned-word {2}Avoid "Just"\.$/);
    expect(lines[2]).toBe("  → delete it");
  });

  it("prints n/a for a null Flesch", () => {
    const text = formatReport("empty.mdx", lintProse(""));
    expect(text).toContain("Flesch n/a");
  });
});
