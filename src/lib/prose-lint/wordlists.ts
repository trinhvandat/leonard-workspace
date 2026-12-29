/**
 * Word lists for prose-lint's word-level rules (`word-rules.ts`). This file
 * is data only and is the single source of truth for prose-lint and the
 * writing-voice skill.
 */

/** Banned words/phrases (spec list), mapped to their suggestion. */
export const BANNED_WORDS: Record<string, string> = {
  just: "delete it",
  simply: "delete it",
  easy: "delete it",
  easily: "delete it",
  obviously: "delete it",
  "e.g.": "for example",
  "i.e.": "that is",
  "etc.": "name the items",
};

/** Contractions (lowercase) that are never flagged. */
export const ALLOWED_CONTRACTIONS: readonly string[] = [
  "it's",
  "you're",
  "you'll",
  "let's",
  "i'm",
  "we're",
  "i'll",
] as const;

/** `'s` forms (lowercase) that are flagged as contractions (ambiguous with possessives otherwise). */
export const FLAGGED_S_CONTRACTIONS: readonly string[] = [
  "that's",
  "there's",
  "what's",
  "here's",
  "where's",
  "who's",
] as const;

/** Plain-word phrases mapped to their plain-language replacement. */
export const PLAIN_WORDS: Record<string, string> = {
  "find out": "learn",
  "carry out": "do",
  "come up with": "create",
  "figure out": "understand",
  "out of the box": "by default",
  "piece of cake": "delete it",
  "under the hood": "inside",
  utilize: "use",
  commence: "start",
  facilitate: "help",
  "in order to": "to",
};

/** Verbs that signal a vague "This/It + verb" sentence start. */
export const VAGUE_START_VERBS: readonly string[] = [
  "is",
  "was",
  "means",
  "makes",
  "lets",
  "does",
  "has",
  "will",
  "can",
  "shows",
  "gives",
  "happens",
  "works",
  "causes",
  "helps",
  "matters",
] as const;
