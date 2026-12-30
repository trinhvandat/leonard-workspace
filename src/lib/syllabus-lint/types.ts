/**
 * Shared types for syllabus-lint — a checker for course files under
 * `.claude/skills/writing-voice/courses/*.md` (today only `java.md`).
 *
 * `parseCourseFile` (./parse.ts) reads one course file's syllabus table(s),
 * misconceptions tables and run forms into a `CourseFile`; `checkCourse`
 * (./check.ts) runs the invariant rules over it and produces `Problem[]`.
 * Erasable-TypeScript only: no `enum`, no `namespace`, no parameter
 * properties, so Node can run these files with type stripping.
 */

/** A syllabus/misconception level. */
export type Level = "beginner" | "intermediate" | "advanced";

/** One row of a `## Syllabus` table. */
export type SyllabusEntry = {
  slug: string;
  level: string;
  stage: number | null;
  prerequisites: string[];
  outOfScopeOwners: string[];
  misconception: string;
  line: number;
};

/** One row of a `## Misconceptions by level` table. */
export type MisconceptionRow = {
  name: string;
  level: Level;
  lesson: string;
  line: number;
};

/** One `### <name>` heading under `## Run forms`, with its `Lessons:` line. */
export type RunForm = {
  name: string;
  lessons: string[];
  line: number;
};

/** The header row of one `## Syllabus` table: its line and its column names. */
export type SyllabusTable = {
  line: number;
  columns: string[];
};

/** The parsed contents of one course file. */
export type CourseFile = {
  entries: SyllabusEntry[];
  misconceptions: MisconceptionRow[];
  runForms: RunForm[];
  stages: { number: number; line: number }[];
  syllabusTables: SyllabusTable[];
};

/** Identifies which rule produced a `Problem`. */
export type RuleId =
  | "duplicate-slug"
  | "bad-level"
  | "prerequisite-not-earlier"
  | "unknown-owner"
  | "self-owner"
  | "missing-misconception"
  | "duplicate-misconception"
  | "misconception-mismatch"
  | "orphan-misconception"
  | "misconception-level"
  | "stage-order"
  | "run-form-unknown-lesson"
  | "run-form-duplicate-lesson"
  | "missing-column";

/** A single problem found by `checkCourse`. */
export type Problem = {
  line: number;
  rule: RuleId;
  message: string;
};
