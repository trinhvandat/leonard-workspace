import { describe, expect, it } from "vitest";
import { parseCourseFile } from "./parse.ts";
import type { SyllabusEntry } from "./types.ts";

describe("parseCourseFile", () => {
  it("reads entries from one table with no stages", () => {
    const src = [
      "## Syllabus",
      "",
      "| Slug | Title | Level | Concepts | Out of scope | Prerequisites | Target misconception | Running-example step |",
      "|:--|:--|:--|:--|:--|:--|:--|:--|",
      "| a-first | First | beginner | stuff | nothing (not in this course) | none | first misconception | step |",
      "| a-second | Second | beginner | stuff | nothing (a-first) | a-first | second misconception | step |",
    ].join("\n");

    const course = parseCourseFile(src);

    expect(course.stages).toEqual([]);
    expect(course.entries).toEqual([
      {
        slug: "a-first",
        level: "beginner",
        stage: null,
        prerequisites: [],
        outOfScopeOwners: ["not in this course"],
        misconception: "first misconception",
        line: 5,
      },
      {
        slug: "a-second",
        level: "beginner",
        stage: null,
        prerequisites: ["a-first"],
        outOfScopeOwners: ["a-first"],
        misconception: "second misconception",
        line: 6,
      },
    ]);
  });

  it("reads entries under Stage headings with their stage number", () => {
    const src = [
      "## Syllabus",
      "",
      "### Stage 1 — Basics",
      "",
      "| Slug | Level | Prerequisites | Out of scope | Target misconception |",
      "|:--|:--|:--|:--|:--|",
      "| a-first | beginner | none | nothing (not in this course) | first misconception |",
      "",
      "### Stage 2 — More",
      "",
      "| Slug | Level | Prerequisites | Out of scope | Target misconception |",
      "|:--|:--|:--|:--|:--|",
      "| a-second | beginner | a-first | nothing (not in this course) | second misconception |",
    ].join("\n");

    const course = parseCourseFile(src);

    expect(course.entries.map((e: SyllabusEntry) => [e.slug, e.stage])).toEqual([
      ["a-first", 1],
      ["a-second", 2],
    ]);
    expect(course.stages).toEqual([
      { number: 1, line: 3 },
      { number: 2, line: 9 },
    ]);
  });

  it("does not split a cell on an escaped pipe", () => {
    const src = [
      "## Syllabus",
      "",
      "| Slug | Level | Concepts | Prerequisites | Out of scope | Target misconception |",
      "|:--|:--|:--|:--|:--|:--|",
      "| a-first | beginner | uses `\\|\\|` for or | none | nothing (not in this course) | first misconception |",
    ].join("\n");

    const course = parseCourseFile(src);

    expect(course.entries).toHaveLength(1);
    expect(course.entries[0].misconception).toBe("first misconception");
  });

  it("finds columns by header name when an Oracle column is added", () => {
    const src = [
      "## Syllabus",
      "",
      "| Oracle | Slug | Level | Prerequisites | Out of scope | Target misconception |",
      "|:--|:--|:--|:--|:--|:--|",
      "| §1 | a-first | beginner | none | nothing (not in this course) | first misconception |",
    ].join("\n");

    const course = parseCourseFile(src);

    expect(course.entries[0].slug).toBe("a-first");
    expect(course.entries[0].level).toBe("beginner");
  });

  it("reads owners and ignores other brackets", () => {
    const src = [
      "## Syllabus",
      "",
      "| Slug | Level | Prerequisites | Out of scope | Target misconception |",
      "|:--|:--|:--|:--|:--|",
      "| a-first | beginner | none | add a var (+ `var`) and skip (a-second) | first misconception |",
    ].join("\n");

    const course = parseCourseFile(src);

    expect(course.entries[0].outOfScopeOwners).toEqual(["a-second"]);
  });

  it("reads misconception rows with their level heading", () => {
    const src = [
      "## Misconceptions by level",
      "",
      "### Beginner",
      "",
      "| Misconception | The learner believes | What is true | Lesson |",
      "|:--|:--|:--|:--|",
      "| **integer division** | wrong | right | a-first |",
      "",
      "### Intermediate",
      "",
      "| Misconception | The learner believes | What is true | Lesson |",
      "|:--|:--|:--|:--|",
      "| **static** **(proposed)** | wrong | right | a-second |",
    ].join("\n");

    const course = parseCourseFile(src);

    expect(course.misconceptions).toEqual([
      { name: "integer division", level: "beginner", lesson: "a-first", line: 7 },
      { name: "static", level: "intermediate", lesson: "a-second", line: 13 },
    ]);
  });

  it("reads run forms and their lessons", () => {
    const src = ["## Run forms", "", "### Fast track", "", "Lessons: `a-first`, `a-second`"].join(
      "\n",
    );

    const course = parseCourseFile(src);

    expect(course.runForms).toEqual([
      { name: "Fast track", lessons: ["a-first", "a-second"], line: 3 },
    ]);
  });

  it("records each syllabus table header, even one that lacks a required column", () => {
    const src = [
      "## Syllabus",
      "",
      "### Stage 1 — Basics",
      "",
      "| Slug | Level | Prerequisites | Out of scope | Target misconception |",
      "|:--|:--|:--|:--|:--|",
      "| a-first | beginner | none | nothing (not in this course) | first misconception |",
      "",
      "### Stage 2 — More",
      "",
      "| Lesson | Level | Out of scope | Target misconception |",
      "|:--|:--|:--|:--|",
      "| a-second | beginner | nothing (not in this course) | second misconception |",
    ].join("\n");

    const course = parseCourseFile(src);

    expect(course.syllabusTables).toEqual([
      {
        line: 5,
        columns: ["Slug", "Level", "Prerequisites", "Out of scope", "Target misconception"],
      },
      { line: 11, columns: ["Lesson", "Level", "Out of scope", "Target misconception"] },
    ]);
    expect(course.entries.map((e: SyllabusEntry) => e.slug)).toEqual(["a-first"]);
  });
});
