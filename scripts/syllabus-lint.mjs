#!/usr/bin/env node
// syllabus-lint CLI — checks course files for syllabus invariants.
//
// Wires `runCli` (src/lib/syllabus-lint/cli.ts) to real I/O: reads files with
// `fs.readFileSync`, lists `.claude/skills/writing-voice/courses/*.md` sorted
// by name when no paths are given, and writes to stdout/stderr. Node 22.23
// strips TypeScript types natively, so this file can import `cli.ts`
// directly without a build step.

import { readdirSync, readFileSync } from "node:fs";
import { runCli } from "../src/lib/syllabus-lint/cli.ts";

const COURSES_DIR = ".claude/skills/writing-voice/courses";

function listCourseFiles() {
  return readdirSync(COURSES_DIR)
    .filter((name) => name.endsWith(".md"))
    .sort()
    .map((name) => `${COURSES_DIR}/${name}`);
}

const deps = {
  readFile: (p) => readFileSync(p, "utf8"),
  listCourseFiles,
  out: (text) => {
    process.stdout.write(`${text}\n`);
  },
  err: (text) => {
    process.stderr.write(`${text}\n`);
  },
};

process.exitCode = runCli(process.argv.slice(2), deps);
