/**
 * Shared types for prose-lint — a warning-only linter for MDX notes.
 *
 * `extractProse` (./extract.ts) produces `ProseLine[]`; later stages (Tasks
 * 2-5) consume these types to build sentences/paragraphs, run rules, and
 * report findings. Erasable-TypeScript only: no `enum`, no `namespace`, no
 * parameter properties, so Node can run these files with type stripping.
 */

/** What an original source line became after extraction. */
export type LineKind = "text" | "heading" | "list" | "blank";

/** One line of the original file, after markup stripping/classification. */
export type ProseLine = {
  /** 1-based line number in the original file. */
  line: number;
  text: string;
  kind: LineKind;
};

/** Identifies which rule produced a `Finding`. */
export type RuleId =
  | "sentence-length"
  | "paragraph-length"
  | "banned-word"
  | "contraction"
  | "vague-start"
  | "plain-word";

/** A single warning (or info) emitted by a rule. */
export type Finding = {
  line: number;
  rule: RuleId;
  message: string;
  suggestion?: string;
};

/** A sentence extracted from prose, with its originating line and word count. */
export type Sentence = {
  line: number;
  text: string;
  words: number;
};

/** A run of sentences belonging to one block (heading/list/text), not "blank". */
export type Paragraph = {
  line: number;
  kind: Exclude<LineKind, "blank">;
  sentences: Sentence[];
};

/** Aggregate stats for a file, reported alongside findings. */
export type Stats = {
  sentences: number;
  words: number;
  avgSentenceLength: number;
  fleschReadingEase: number | null;
};

/** The full result of linting one file. */
export type Report = {
  findings: Finding[];
  stats: Stats;
};
