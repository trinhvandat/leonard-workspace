import type { Finding, Paragraph } from "./types.ts";
import {
  ALLOWED_CONTRACTIONS,
  BANNED_WORDS,
  FLAGGED_S_CONTRACTIONS,
  PLAIN_WORDS,
  VAGUE_START_VERBS,
} from "./wordlists.ts";

/**
 * Word-level rules for prose-lint. Consumes `Paragraph[]` (from `segment.ts`)
 * and the data in `wordlists.ts`, and produces `Finding[]` for the
 * `banned-word`, `contraction`, `plain-word` (`checkWords`) and
 * `vague-start` (`checkVagueStart`) rules. Matching is case-insensitive, on
 * whole words, and treats `’` as `'`.
 */

type Match = { start: number; end: number };

/**
 * Finds every case-insensitive, whole-word occurrence of `phrase` in `text`.
 * `\b` does not work for phrases ending in `.` (`e.g.`), so boundaries are
 * checked explicitly: the character before the match must not be a letter
 * or digit, and the character after must not be a letter.
 */
function findPhraseMatches(text: string, phrase: string): Match[] {
  const lowerText = text.toLowerCase();
  const lowerPhrase = phrase.toLowerCase();
  const matches: Match[] = [];
  let from = 0;

  while (from <= lowerText.length - lowerPhrase.length) {
    const idx = lowerText.indexOf(lowerPhrase, from);
    if (idx === -1) break;
    const end = idx + lowerPhrase.length;
    const beforeOk = idx === 0 || !/[A-Za-z0-9]/.test(text[idx - 1]);
    const afterOk = end >= text.length || !/[A-Za-z]/.test(text[end]);
    if (beforeOk && afterOk) {
      matches.push({ start: idx, end });
    }
    from = idx + 1;
  }

  return matches;
}

const CONTRACTION_RE = /[A-Za-z]+'[A-Za-z]+/g;

/** Finds every `word'word` token in `text` (apostrophes already normalized to `'`). */
function findContractionMatches(text: string): Match[] {
  const matches: Match[] = [];
  CONTRACTION_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = CONTRACTION_RE.exec(text)) !== null) {
    matches.push({ start: m.index, end: m.index + m[0].length });
  }
  return matches;
}

/** Expands a lowercase, straight-apostrophe contraction to its full form (lowercase). */
function expandContraction(lower: string): string {
  if (lower === "can't") return "cannot";
  if (lower === "won't") return "will not";
  if (lower.endsWith("n't")) return `${lower.slice(0, -3)} not`;
  if (lower.endsWith("'ve")) return `${lower.slice(0, -3)} have`;
  if (lower.endsWith("'re")) return `${lower.slice(0, -3)} are`;
  if (lower.endsWith("'ll")) return `${lower.slice(0, -3)} will`;
  if (lower.endsWith("'d")) return `${lower.slice(0, -2)} would`;
  if (lower.endsWith("'m")) return `${lower.slice(0, -2)} am`;
  if (lower.endsWith("'s")) return `${lower.slice(0, -2)} is`;
  return lower;
}

/** Capitalizes `expanded`'s first letter when `original` starts with an uppercase letter. */
function matchCase(expanded: string, original: string): string {
  if (/[A-Z]/.test(original[0] ?? "")) {
    return expanded.charAt(0).toUpperCase() + expanded.slice(1);
  }
  return expanded;
}

/** Runs the `banned-word`, `contraction` and `plain-word` rules on every paragraph. */
export function checkWords(paragraphs: Paragraph[]): Finding[] {
  const findings: Finding[] = [];

  for (const paragraph of paragraphs) {
    for (const sentence of paragraph.sentences) {
      const text = sentence.text;
      const normalized = text.replace(/’/g, "'");
      const candidates: Array<{ start: number; finding: Finding }> = [];

      for (const word of Object.keys(BANNED_WORDS)) {
        for (const m of findPhraseMatches(normalized, word)) {
          const match = text.slice(m.start, m.end);
          candidates.push({
            start: m.start,
            finding: {
              line: sentence.line,
              rule: "banned-word",
              message: `Avoid "${match}".`,
              suggestion: BANNED_WORDS[word],
            },
          });
        }
      }

      for (const phrase of Object.keys(PLAIN_WORDS)) {
        for (const m of findPhraseMatches(normalized, phrase)) {
          const match = text.slice(m.start, m.end);
          const replacement = PLAIN_WORDS[phrase];
          candidates.push({
            start: m.start,
            finding: {
              line: sentence.line,
              rule: "plain-word",
              message: `Use "${replacement}" instead of "${match}".`,
              suggestion: replacement,
            },
          });
        }
      }

      for (const m of findContractionMatches(normalized)) {
        const lower = normalized.slice(m.start, m.end).toLowerCase();
        if (ALLOWED_CONTRACTIONS.includes(lower)) continue;

        let flagged = false;
        if (
          lower.endsWith("n't") ||
          lower.endsWith("'ve") ||
          lower.endsWith("'re") ||
          lower.endsWith("'ll") ||
          lower.endsWith("'d") ||
          lower.endsWith("'m")
        ) {
          flagged = true;
        } else if (lower.endsWith("'s")) {
          flagged = FLAGGED_S_CONTRACTIONS.includes(lower);
        }
        if (!flagged) continue;

        const match = text.slice(m.start, m.end);
        const expanded = matchCase(expandContraction(lower), match);
        candidates.push({
          start: m.start,
          finding: {
            line: sentence.line,
            rule: "contraction",
            message: `Write "${expanded}" instead of "${match}".`,
            suggestion: expanded,
          },
        });
      }

      candidates.sort((a, b) => a.start - b.start);
      findings.push(...candidates.map((c) => c.finding));
    }
  }

  return findings;
}

const VAGUE_START_RE = /^([A-Za-z]+)\s+([A-Za-z]+)/;

/** Runs the `vague-start` rule on every paragraph. */
export function checkVagueStart(paragraphs: Paragraph[]): Finding[] {
  const findings: Finding[] = [];

  for (const paragraph of paragraphs) {
    for (const sentence of paragraph.sentences) {
      const match = VAGUE_START_RE.exec(sentence.text);
      if (!match) continue;
      const [, first, second] = match;
      const firstLower = first.toLowerCase();
      if (firstLower !== "this" && firstLower !== "it") continue;
      const secondLower = second.toLowerCase();
      if (!VAGUE_START_VERBS.includes(secondLower)) continue;

      const message =
        firstLower === "it"
          ? 'Name the subject: replace "It" with the noun it points to.'
          : `Name the subject: write "${first} <noun> …" instead of "${first} ${second}".`;
      findings.push({ line: sentence.line, rule: "vague-start", message });
    }
  }

  return findings;
}
