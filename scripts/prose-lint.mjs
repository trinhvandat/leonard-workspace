#!/usr/bin/env node
// prose-lint CLI — warning-only prose checks for MDX notes.
//
// Wires `runCli` (src/lib/prose-lint/cli.ts) to real I/O: reads files with
// `fs.readFileSync`, lists `content/notes/*.mdx` sorted by name when no
// paths are given, and writes to stdout/stderr. Node 22.23 strips TypeScript
// types natively, so this file can import `cli.ts` directly without a build
// step.

import { readdirSync, readFileSync } from "node:fs";
import { runCli } from "../src/lib/prose-lint/cli.ts";

const NOTES_DIR = "content/notes";

function listNotes() {
  return readdirSync(NOTES_DIR)
    .filter((name) => name.endsWith(".mdx"))
    .sort()
    .map((name) => `${NOTES_DIR}/${name}`);
}

const deps = {
  readFile: (p) => readFileSync(p, "utf8"),
  listNotes,
  out: (text) => {
    process.stdout.write(`${text}\n\n`);
  },
  err: (text) => {
    process.stderr.write(`${text}\n`);
  },
};

process.exitCode = runCli(process.argv.slice(2), deps);
