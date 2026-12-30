import { extractProse } from "./extract.ts";
import { fleschReadingEase } from "./flesch.ts";
import { checkParagraphLength, checkSentenceLength } from "./length-rules.ts";
import { toParagraphs } from "./segment.ts";
import type { Paragraph, Report } from "./types.ts";
import { checkVagueStart, checkWords } from "./word-rules.ts";

export { formatReport } from "./format.ts";

/**
 * Runs the full prose-lint pipeline over one MDX source: extract prose
 * lines, group into paragraphs/sentences, run every rule, and compute
 * stats. Stats only cover `text`/`list` paragraphs' sentences (`heading`
 * paragraphs are excluded, matching the length rules).
 */
export function lintProse(source: string): Report {
  const lines = extractProse(source);
  const paragraphs = toParagraphs(lines);

  const findings = [
    ...checkSentenceLength(paragraphs),
    ...checkParagraphLength(paragraphs),
    ...checkWords(paragraphs),
    ...checkVagueStart(paragraphs),
  ].sort((a, b) => {
    if (a.line !== b.line) return a.line - b.line;
    return a.rule.localeCompare(b.rule);
  });

  const statSentences = statParagraphs(paragraphs).flatMap((p) => p.sentences);
  const words = statSentences.reduce((sum, s) => sum + s.words, 0);
  const sentenceCount = statSentences.length;
  const avgSentenceLength = sentenceCount === 0 ? 0 : Math.round((words / sentenceCount) * 10) / 10;

  return {
    findings,
    stats: {
      sentences: sentenceCount,
      words,
      avgSentenceLength,
      fleschReadingEase: fleschReadingEase(statSentences),
    },
  };
}

/** `text` and `list` paragraphs only — stats exclude headings. */
function statParagraphs(paragraphs: Paragraph[]): Paragraph[] {
  return paragraphs.filter((p) => p.kind === "text" || p.kind === "list");
}
