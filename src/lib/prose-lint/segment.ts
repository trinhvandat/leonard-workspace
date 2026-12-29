import type { Paragraph, ProseLine, Sentence } from "./types.ts";

/**
 * Groups extracted `ProseLine[]` into `Paragraph[]`, then splits each
 * paragraph's joined text into `Sentence[]`.
 *
 * Grouping rules: consecutive `text` lines join into one paragraph; each
 * `heading` is its own paragraph; each `list` line starts a paragraph, and
 * indented `text` lines directly after it join that item (extract.ts keeps
 * leading whitespace on `text` lines for exactly this check); `blank` ends
 * the current paragraph.
 *
 * Lines are joined with a single space, trimming each line's leading
 * whitespace in the joined text. The offset where each contributing line
 * starts in the joined text is recorded as `lineBreaks`, so a sentence's
 * `line` can be mapped back to the original source line it begins on.
 */

const ABBREVIATIONS = ["e.g.", "i.e.", "etc.", "vs.", "mr.", "dr."];

function isAbbreviation(token: string): boolean {
  return ABBREVIATIONS.includes(token.toLowerCase());
}

function countWords(text: string): number {
  return text.split(/\s+/).filter((token) => /[A-Za-z0-9]/.test(token)).length;
}

/** Maps a character offset in the joined text back to its original line number. */
function lineForOffset(offset: number, startLine: number, lineBreaks: number[]): number {
  let idx = 0;
  for (let i = 0; i < lineBreaks.length; i++) {
    if (lineBreaks[i] <= offset) idx = i;
    else break;
  }
  return startLine + idx;
}

/**
 * Splits `text` into sentences. A sentence ends at `.`, `!` or `?` that is
 * followed by whitespace and then an uppercase letter, a quote, or the end
 * of the text — unless the token ending in that punctuation is one of
 * `ABBREVIATIONS` (case-insensitive), in which case it is not a boundary.
 */
export function splitSentences(text: string, startLine: number, lineBreaks: number[]): Sentence[] {
  const sentences: Sentence[] = [];
  const len = text.length;
  let sentenceStart = 0;
  let i = 0;

  while (i < len) {
    const ch = text[i];
    if (ch === "." || ch === "!" || ch === "?") {
      let tokenStart = i;
      while (tokenStart > sentenceStart && !/\s/.test(text[tokenStart - 1])) tokenStart--;
      const token = text.slice(tokenStart, i + 1);

      let boundary = false;
      if (i + 1 >= len) {
        boundary = true;
      } else if (/\s/.test(text[i + 1])) {
        let j = i + 1;
        while (j < len && /\s/.test(text[j])) j++;
        if (j >= len) {
          boundary = true;
        } else {
          const nextCh = text[j];
          if (/[A-Z]/.test(nextCh) || /["'“”‘’]/.test(nextCh)) boundary = true;
        }
      }

      if (boundary && ch === "." && isAbbreviation(token)) {
        boundary = false;
      }

      if (boundary) {
        const raw = text.slice(sentenceStart, i + 1).trim();
        if (raw.length > 0) {
          sentences.push({
            line: lineForOffset(sentenceStart, startLine, lineBreaks),
            text: raw,
            words: countWords(raw),
          });
        }
        let next = i + 1;
        while (next < len && /\s/.test(text[next])) next++;
        sentenceStart = next;
        i = next;
        continue;
      }
    }
    i++;
  }

  if (sentenceStart < len) {
    const raw = text.slice(sentenceStart).trim();
    if (raw.length > 0) {
      sentences.push({
        line: lineForOffset(sentenceStart, startLine, lineBreaks),
        text: raw,
        words: countWords(raw),
      });
    }
  }

  return sentences;
}

type ParagraphItem = { line: number; text: string };

function buildParagraph(kind: Paragraph["kind"], items: ParagraphItem[]): Paragraph {
  const trimmed = items.map((item) => item.text.trimStart());
  const lineBreaks = [0];
  let joined = trimmed[0] ?? "";
  for (let i = 1; i < trimmed.length; i++) {
    joined += " ";
    lineBreaks.push(joined.length);
    joined += trimmed[i];
  }

  const startLine = items[0].line;
  return {
    line: startLine,
    kind,
    sentences: splitSentences(joined, startLine, lineBreaks),
  };
}

export function toParagraphs(lines: ProseLine[]): Paragraph[] {
  const paragraphs: Paragraph[] = [];
  let current: { kind: Paragraph["kind"]; items: ParagraphItem[] } | null = null;

  function flush(): void {
    if (current && current.items.length > 0) {
      paragraphs.push(buildParagraph(current.kind, current.items));
    }
    current = null;
  }

  for (const line of lines) {
    if (line.kind === "blank") {
      flush();
      continue;
    }

    if (line.kind === "heading") {
      flush();
      paragraphs.push(buildParagraph("heading", [{ line: line.line, text: line.text }]));
      continue;
    }

    if (line.kind === "list") {
      flush();
      current = { kind: "list", items: [{ line: line.line, text: line.text }] };
      continue;
    }

    // kind === "text"
    if (current === null) {
      current = { kind: "text", items: [{ line: line.line, text: line.text }] };
    } else if (current.kind === "list" && !/^\s/.test(line.text)) {
      flush();
      current = { kind: "text", items: [{ line: line.line, text: line.text }] };
    } else {
      current.items.push({ line: line.line, text: line.text });
    }
  }
  flush();

  return paragraphs;
}
