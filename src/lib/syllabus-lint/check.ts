import type { CourseFile, Level, Problem, SyllabusEntry } from "./types.ts";

const LEVELS: Level[] = ["beginner", "intermediate", "advanced"];

/** The columns that the checks read; a header without one would turn its check off. */
const REQUIRED_COLUMNS = ["Slug", "Level", "Prerequisites", "Out of scope", "Target misconception"];

/** Runs every syllabus-lint rule over one parsed course file. */
export function checkCourse(course: CourseFile): Problem[] {
  const { entries, misconceptions, runForms, stages, syllabusTables } = course;
  const problems: Problem[] = [];

  for (const table of syllabusTables) {
    const missing = REQUIRED_COLUMNS.filter((name) => !table.columns.includes(name));
    if (missing.length > 0) {
      problems.push({
        line: table.line,
        rule: "missing-column",
        message: `syllabus table header lacks the column(s) ${missing.map((m) => `"${m}"`).join(", ")}`,
      });
    }
  }

  const bySlug = new Map<string, SyllabusEntry>();
  const orderBySlug = new Map<string, number>();

  entries.forEach((entry, i) => {
    if (bySlug.has(entry.slug)) {
      problems.push({
        line: entry.line,
        rule: "duplicate-slug",
        message: `duplicate slug "${entry.slug}"`,
      });
      return;
    }
    bySlug.set(entry.slug, entry);
    orderBySlug.set(entry.slug, i);
  });

  for (const entry of entries) {
    if (!LEVELS.includes(entry.level as Level)) {
      problems.push({
        line: entry.line,
        rule: "bad-level",
        message: `unknown level "${entry.level}"`,
      });
    }
  }

  entries.forEach((entry, i) => {
    for (const prereq of entry.prerequisites) {
      const prereqIndex = orderBySlug.get(prereq);
      if (prereqIndex === undefined || prereqIndex >= i) {
        problems.push({
          line: entry.line,
          rule: "prerequisite-not-earlier",
          message: `prerequisite "${prereq}" is not an earlier lesson`,
        });
      }
    }
  });

  for (const entry of entries) {
    for (const owner of entry.outOfScopeOwners) {
      if (owner === "not in this course") continue;
      if (owner === entry.slug) {
        problems.push({
          line: entry.line,
          rule: "self-owner",
          message: `"${entry.slug}" names itself as the owner of its own out-of-scope topic`,
        });
        continue;
      }
      if (!bySlug.has(owner)) {
        problems.push({
          line: entry.line,
          rule: "unknown-owner",
          message: `unknown owner "${owner}"`,
        });
      }
    }
  }

  const misconceptionNames = new Set(misconceptions.map((m) => m.name));
  for (const entry of entries) {
    if (!misconceptionNames.has(entry.misconception)) {
      problems.push({
        line: entry.line,
        rule: "missing-misconception",
        message: `no misconception row named "${entry.misconception}"`,
      });
    }
  }

  const seenMisconceptionNames = new Set<string>();
  for (const row of misconceptions) {
    const key = `${row.level}::${row.name}`;
    if (seenMisconceptionNames.has(key)) {
      problems.push({
        line: row.line,
        rule: "duplicate-misconception",
        message: `duplicate misconception "${row.name}" under ${row.level}`,
      });
    } else {
      seenMisconceptionNames.add(key);
    }
  }

  for (const row of misconceptions) {
    const entry = bySlug.get(row.lesson);
    if (!entry) {
      problems.push({
        line: row.line,
        rule: "orphan-misconception",
        message: `misconception row references unknown lesson "${row.lesson}"`,
      });
      continue;
    }
    if (entry.level !== row.level) {
      problems.push({
        line: row.line,
        rule: "misconception-level",
        message: `misconception listed under ${row.level} but lesson "${row.lesson}" is ${entry.level}`,
      });
    }
    if (entry.misconception !== row.name) {
      problems.push({
        line: row.line,
        rule: "misconception-mismatch",
        message: `misconception "${row.name}" does not match lesson "${row.lesson}"'s target misconception "${entry.misconception}"`,
      });
    }
  }

  stages.forEach((stage, i) => {
    const expected = i + 1;
    if (stage.number !== expected) {
      problems.push({
        line: stage.line,
        rule: "stage-order",
        message: `expected stage ${expected} but found stage ${stage.number}`,
      });
    }
  });

  // A lesson is in at most one form: remember the first form that lists it.
  const formByLesson = new Map<string, string>();
  for (const form of runForms) {
    for (const lesson of form.lessons) {
      if (!bySlug.has(lesson)) {
        problems.push({
          line: form.line,
          rule: "run-form-unknown-lesson",
          message: `run form "${form.name}" references unknown lesson "${lesson}"`,
        });
      }
      const firstForm = formByLesson.get(lesson);
      if (firstForm === undefined) {
        formByLesson.set(lesson, form.name);
      } else {
        problems.push({
          line: form.line,
          rule: "run-form-duplicate-lesson",
          message:
            firstForm === form.name
              ? `run form "${form.name}" lists lesson "${lesson}" twice`
              : `lesson "${lesson}" is in run form "${firstForm}" and in run form "${form.name}"`,
        });
      }
    }
  }

  return problems.sort((a, b) => {
    if (a.line !== b.line) return a.line - b.line;
    return a.rule.localeCompare(b.rule);
  });
}
