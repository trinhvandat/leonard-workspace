import type { Report } from "./types.ts";

/**
 * Renders a `Report` as plain text for the CLI. Lines are joined with `\n`
 * and there is no trailing newline; the caller decides how reports are
 * separated (e.g. the CLI prints a blank line between files).
 */
export function formatReport(file: string, report: Report): string {
  const { findings, stats } = report;
  const count = findings.length;
  const header =
    count === 0 ? `${file} — no warnings` : `${file} — ${count} warning${count === 1 ? "" : "s"}`;

  const findingLines = findings.flatMap((f) => {
    const lines = [`  ${String(f.line)}  ${f.rule}  ${f.message}`];
    if (f.suggestion) lines.push(`  → ${f.suggestion}`);
    return lines;
  });

  const flesch = stats.fleschReadingEase === null ? "n/a" : String(stats.fleschReadingEase);
  const statsLine = `  avg sentence ${String(stats.avgSentenceLength)} words · Flesch ${flesch} (info, target 60–80)`;

  return [header, ...findingLines, statsLine].join("\n");
}
