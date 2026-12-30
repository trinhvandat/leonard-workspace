import { checkCourse } from "./check.ts";
import { parseCourseFile } from "./parse.ts";

/** What the CLI needs from its environment, injected so it is testable without real I/O. */
export type CliDeps = {
  readFile(path: string): string;
  listCourseFiles(): string[];
  out(text: string): void;
  err(text: string): void;
};

/**
 * Runs syllabus-lint over `args` (file paths), or every course file from
 * `deps.listCourseFiles()` when `args` is empty. An unreadable path is
 * reported on stderr and the run continues. Returns `1` when any problem
 * was found (including an unreadable path), else `0`.
 */
export function runCli(args: string[], deps: CliDeps): number {
  const files = args.length > 0 ? args : deps.listCourseFiles();
  let hasProblem = false;

  for (const file of files) {
    let source: string;
    try {
      source = deps.readFile(file);
    } catch {
      deps.err(`syllabus-lint: cannot read ${file}`);
      hasProblem = true;
      continue;
    }

    const problems = checkCourse(parseCourseFile(source));
    for (const problem of problems) {
      deps.out(`${file}:${problem.line} ${problem.rule} ${problem.message}`);
      hasProblem = true;
    }
  }

  return hasProblem ? 1 : 0;
}
