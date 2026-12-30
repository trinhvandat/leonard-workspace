import { formatReport, lintProse } from "./index.ts";

/** What the CLI needs from its environment, injected so it is testable without real I/O. */
export type CliDeps = {
  readFile(path: string): string;
  listNotes(): string[];
  out(text: string): void;
  err(text: string): void;
};

/**
 * Runs prose-lint over `args` (file paths), or every note from
 * `deps.listNotes()` when `args` is empty. An unreadable path is reported on
 * stderr and the run continues. Always returns `0` — prose-lint is
 * warning-only and never fails the caller.
 */
export function runCli(args: string[], deps: CliDeps): number {
  const files = args.length > 0 ? args : deps.listNotes();

  for (const file of files) {
    let source: string;
    try {
      source = deps.readFile(file);
    } catch {
      deps.err(`prose-lint: cannot read ${file}`);
      continue;
    }
    deps.out(formatReport(file, lintProse(source)));
  }

  return 0;
}
