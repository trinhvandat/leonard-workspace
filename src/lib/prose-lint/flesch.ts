/**
 * Flesch Reading Ease for prose-lint — reported as info, never a warning.
 */

import type { Sentence } from "./types.ts";

/** Counts syllables in a word using a vowel-group heuristic, minimum 1. */
export function countSyllables(word: string): number {
  const letters = word.replace(/[^a-z]/gi, "").toLowerCase();
  if (letters.length === 0) return 1;
  const groups = letters.match(/[aeiouy]+/g) ?? [];
  let count = groups.length;
  if (letters.endsWith("e") && !letters.endsWith("le")) {
    count -= 1;
  }
  return Math.max(1, count);
}

/**
 * Computes the Flesch Reading Ease score for a set of sentences, rounded to
 * 1 decimal. Returns null when there are no sentences.
 */
export function fleschReadingEase(sentences: Sentence[]): number | null {
  if (sentences.length === 0) return null;

  let wordCount = 0;
  let syllableCount = 0;
  for (const sentence of sentences) {
    const words = sentence.text.split(/\s+/).filter((w) => /[a-z0-9]/i.test(w));
    wordCount += words.length;
    for (const word of words) {
      syllableCount += countSyllables(word);
    }
  }

  if (wordCount === 0) return null;

  const score =
    206.835 - 1.015 * (wordCount / sentences.length) - 84.6 * (syllableCount / wordCount);
  return Math.round(score * 10) / 10;
}
