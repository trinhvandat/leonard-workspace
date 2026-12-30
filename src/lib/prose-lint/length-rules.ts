/**
 * Length rules for prose-lint — warn on sentences that run too long and on
 * paragraphs that run too long by sentence count or word count.
 */

import type { Finding, Paragraph } from "./types.ts";

/** Maximum words a single sentence may have before it is flagged. */
export const MAX_SENTENCE_WORDS = 25;
/** Maximum sentences a paragraph may have before it is flagged. */
export const MAX_PARAGRAPH_SENTENCES = 6;
/** Maximum words a paragraph may have before it is flagged. */
export const MAX_PARAGRAPH_WORDS = 150;

/** Warns on sentences over `MAX_SENTENCE_WORDS` words, for text and list paragraphs. */
export function checkSentenceLength(paragraphs: Paragraph[]): Finding[] {
  const findings: Finding[] = [];
  for (const paragraph of paragraphs) {
    if (paragraph.kind === "heading") continue;
    for (const sentence of paragraph.sentences) {
      if (sentence.words > MAX_SENTENCE_WORDS) {
        findings.push({
          line: sentence.line,
          rule: "sentence-length",
          message: `Sentence has ${sentence.words} words (max ${MAX_SENTENCE_WORDS}).`,
        });
      }
    }
  }
  return findings;
}

/** Warns on text paragraphs over `MAX_PARAGRAPH_SENTENCES` sentences or `MAX_PARAGRAPH_WORDS` words. */
export function checkParagraphLength(paragraphs: Paragraph[]): Finding[] {
  const findings: Finding[] = [];
  for (const paragraph of paragraphs) {
    if (paragraph.kind !== "text") continue;
    const sentenceCount = paragraph.sentences.length;
    if (sentenceCount > MAX_PARAGRAPH_SENTENCES) {
      findings.push({
        line: paragraph.line,
        rule: "paragraph-length",
        message: `Paragraph has ${sentenceCount} sentences (max ${MAX_PARAGRAPH_SENTENCES}).`,
      });
      continue;
    }
    const wordCount = paragraph.sentences.reduce((sum, s) => sum + s.words, 0);
    if (wordCount > MAX_PARAGRAPH_WORDS) {
      findings.push({
        line: paragraph.line,
        rule: "paragraph-length",
        message: `Paragraph has ${wordCount} words (max ${MAX_PARAGRAPH_WORDS}).`,
      });
    }
  }
  return findings;
}
