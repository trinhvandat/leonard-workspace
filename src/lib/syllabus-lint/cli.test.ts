import { describe, expect, it } from "vitest";
import type { CliDeps } from "./cli.ts";
import { runCli } from "./cli.ts";

function deps(files: Record<string, string>): { d: CliDeps; out: string[]; err: string[] } {
  const out: string[] = [];
  const err: string[] = [];
  return {
    out,
    err,
    d: {
      readFile: (p: string) => {
        if (!(p in files)) throw new Error("ENOENT");
        return files[p];
      },
      listCourseFiles: () => Object.keys(files).sort(),
      out: (t: string) => out.push(t),
      err: (t: string) => err.push(t),
    },
  };
}

const CLEAN = [
  "## Syllabus",
  "",
  "| Slug | Level | Prerequisites | Out of scope | Target misconception |",
  "|:--|:--|:--|:--|:--|",
  "| a-first | beginner | none | nothing (not in this course) | m1 |",
  "",
  "## Misconceptions by level",
  "",
  "### Beginner",
  "",
  "| Misconception | The learner believes | What is true | Lesson |",
  "|:--|:--|:--|:--|",
  "| **m1** | x | y | a-first |",
].join("\n");

const DIRTY = [
  "## Syllabus",
  "",
  "| Slug | Level | Prerequisites | Out of scope | Target misconception |",
  "|:--|:--|:--|:--|:--|",
  "| a-first | weird-level | none | nothing (not in this course) | m1 |",
].join("\n");

const NO_PREREQUISITES = [
  "## Syllabus",
  "",
  "| Slug | Level | Out of scope | Target misconception |",
  "|:--|:--|:--|:--|",
  "| a-first | beginner | nothing (not in this course) | m1 |",
  "",
  "## Misconceptions by level",
  "",
  "### Beginner",
  "",
  "| Misconception | The learner believes | What is true | Lesson |",
  "|:--|:--|:--|:--|",
  "| **m1** | x | y | a-first |",
].join("\n");

describe("runCli", () => {
  it("returns 1 and prints file:line rule message for each problem", () => {
    const { d, out } = deps({ "courses/java.md": DIRTY });

    expect(runCli(["courses/java.md"], d)).toBe(1);
    expect(out).toEqual([
      'courses/java.md:5 bad-level unknown level "weird-level"',
      'courses/java.md:5 missing-misconception no misconception row named "m1"',
    ]);
  });

  it("returns 0 for a clean file", () => {
    const { d, out, err } = deps({ "courses/java.md": CLEAN });

    expect(runCli(["courses/java.md"], d)).toBe(0);
    expect(out).toEqual([]);
    expect(err).toEqual([]);
  });

  it("lists every courses/*.md when no args", () => {
    const { d, out } = deps({ "courses/a.md": CLEAN, "courses/b.md": DIRTY });

    expect(runCli([], d)).toBe(1);
    expect(out.some((line) => line.startsWith("courses/b.md:"))).toBe(true);
  });

  it("reports an unreadable path on stderr and returns 1", () => {
    const { d, err } = deps({});

    expect(runCli(["missing.md"], d)).toBe(1);
    expect(err).toEqual(["syllabus-lint: cannot read missing.md"]);
  });

  it("fails a header that lost a column instead of passing its checks", () => {
    const { d, out } = deps({ "courses/java.md": NO_PREREQUISITES });

    expect(runCli(["courses/java.md"], d)).toBe(1);
    expect(out).toEqual([
      'courses/java.md:3 missing-column syllabus table header lacks the column(s) "Prerequisites"',
    ]);
  });
});
