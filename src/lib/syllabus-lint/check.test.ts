import { describe, expect, it } from "vitest";
import { checkCourse } from "./check.ts";
import type { CourseFile, Problem } from "./types.ts";

function baseCourse(): CourseFile {
  return {
    entries: [
      {
        slug: "a-first",
        level: "beginner",
        stage: null,
        prerequisites: [],
        outOfScopeOwners: [],
        misconception: "m1",
        line: 10,
      },
      {
        slug: "a-second",
        level: "beginner",
        stage: null,
        prerequisites: ["a-first"],
        outOfScopeOwners: ["a-first"],
        misconception: "m2",
        line: 11,
      },
    ],
    misconceptions: [
      { name: "m1", level: "beginner", lesson: "a-first", line: 20 },
      { name: "m2", level: "beginner", lesson: "a-second", line: 21 },
    ],
    runForms: [{ name: "Fast", lessons: ["a-first", "a-second"], line: 30 }],
    stages: [],
    syllabusTables: [
      {
        line: 9,
        columns: ["Slug", "Level", "Prerequisites", "Out of scope", "Target misconception"],
      },
    ],
  };
}

describe("checkCourse", () => {
  it("a valid course has no problems", () => {
    expect(checkCourse(baseCourse())).toEqual([]);
  });

  it("duplicate-slug", () => {
    const course = baseCourse();
    course.entries[1] = { ...course.entries[1], slug: "a-first" };

    expect(checkCourse(course)).toContainEqual(
      expect.objectContaining({ rule: "duplicate-slug", line: course.entries[1].line }),
    );
  });

  it("bad-level", () => {
    const course = baseCourse();
    course.entries[0] = { ...course.entries[0], level: "weird" };

    expect(checkCourse(course)).toContainEqual(
      expect.objectContaining({ rule: "bad-level", line: course.entries[0].line }),
    );
  });

  it("prerequisite-not-earlier (later slug, and unknown slug)", () => {
    const course = baseCourse();
    course.entries[0] = { ...course.entries[0], prerequisites: ["a-second", "no-such-slug"] };

    const problems = checkCourse(course).filter(
      (p: Problem) => p.rule === "prerequisite-not-earlier",
    );
    expect(problems).toHaveLength(2);
    expect(problems.every((p: Problem) => p.line === course.entries[0].line)).toBe(true);
  });

  it("unknown-owner", () => {
    const course = baseCourse();
    course.entries[1] = { ...course.entries[1], outOfScopeOwners: ["no-such-slug"] };

    expect(checkCourse(course)).toContainEqual(
      expect.objectContaining({ rule: "unknown-owner", line: course.entries[1].line }),
    );
  });

  it("self-owner", () => {
    const course = baseCourse();
    course.entries[1] = { ...course.entries[1], outOfScopeOwners: ["a-second"] };

    expect(checkCourse(course)).toContainEqual(
      expect.objectContaining({ rule: "self-owner", line: course.entries[1].line }),
    );
  });

  it("missing-misconception", () => {
    const course = baseCourse();
    course.entries[0] = { ...course.entries[0], misconception: "no such row" };

    expect(checkCourse(course)).toContainEqual(
      expect.objectContaining({ rule: "missing-misconception", line: course.entries[0].line }),
    );
  });

  it("duplicate-misconception", () => {
    const course = baseCourse();
    course.misconceptions = [
      ...course.misconceptions,
      { name: "m1", level: "beginner", lesson: "a-first", line: 22 },
    ];

    expect(checkCourse(course)).toContainEqual(
      expect.objectContaining({ rule: "duplicate-misconception", line: 22 }),
    );
  });

  it("misconception-mismatch", () => {
    const course = baseCourse();
    course.misconceptions[0] = { ...course.misconceptions[0], name: "a different name" };

    expect(checkCourse(course)).toContainEqual(
      expect.objectContaining({
        rule: "misconception-mismatch",
        line: course.misconceptions[0].line,
      }),
    );
  });

  it("orphan-misconception", () => {
    const course = baseCourse();
    course.misconceptions[0] = { ...course.misconceptions[0], lesson: "no-such-lesson" };

    expect(checkCourse(course)).toContainEqual(
      expect.objectContaining({
        rule: "orphan-misconception",
        line: course.misconceptions[0].line,
      }),
    );
  });

  it("misconception-level (row under Intermediate for a beginner entry)", () => {
    const course = baseCourse();
    course.misconceptions[0] = { ...course.misconceptions[0], level: "intermediate" };

    expect(checkCourse(course)).toContainEqual(
      expect.objectContaining({ rule: "misconception-level", line: course.misconceptions[0].line }),
    );
  });

  it("stage-order (headings 1, 3)", () => {
    const course = baseCourse();
    course.stages = [
      { number: 1, line: 1 },
      { number: 3, line: 2 },
    ];

    expect(checkCourse(course)).toContainEqual(
      expect.objectContaining({ rule: "stage-order", line: 2 }),
    );
  });

  it("run-form-unknown-lesson", () => {
    const course = baseCourse();
    course.runForms[0] = { ...course.runForms[0], lessons: ["a-first", "no-such-lesson"] };

    expect(checkCourse(course)).toContainEqual(
      expect.objectContaining({ rule: "run-form-unknown-lesson", line: course.runForms[0].line }),
    );
  });

  it("run-form-duplicate-lesson", () => {
    const course = baseCourse();
    course.runForms[0] = { ...course.runForms[0], lessons: ["a-first", "a-first"] };

    expect(checkCourse(course)).toContainEqual(
      expect.objectContaining({ rule: "run-form-duplicate-lesson", line: course.runForms[0].line }),
    );
  });

  it("run-form-duplicate-lesson (one lesson in two forms)", () => {
    const course = baseCourse();
    course.runForms = [
      { name: "Fast", lessons: ["a-first", "a-second"], line: 30 },
      { name: "Slow", lessons: ["a-first"], line: 35 },
    ];

    const problems = checkCourse(course).filter(
      (p: Problem) => p.rule === "run-form-duplicate-lesson",
    );
    expect(problems).toEqual([
      {
        line: 35,
        rule: "run-form-duplicate-lesson",
        message: 'lesson "a-first" is in run form "Fast" and in run form "Slow"',
      },
    ]);
  });

  it("missing-column (once per table, naming every missing column)", () => {
    const course = baseCourse();
    course.syllabusTables = [
      { line: 9, columns: ["Slug", "Level", "Target misconception"] },
      {
        line: 40,
        columns: ["Slug", "Level", "Prerequisites", "Out of scope", "Target misconception"],
      },
    ];

    const problems = checkCourse(course).filter((p: Problem) => p.rule === "missing-column");
    expect(problems).toEqual([
      {
        line: 9,
        rule: "missing-column",
        message: 'syllabus table header lacks the column(s) "Prerequisites", "Out of scope"',
      },
    ]);
  });
});
