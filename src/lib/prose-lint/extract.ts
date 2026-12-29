import type { LineKind, ProseLine } from "./types.ts";

/**
 * Turns MDX source into one `ProseLine` per original line, so later stages
 * (sentence/paragraph building, rules) only ever see prose, while findings
 * can still point at the original file's line numbers.
 *
 * Non-prose constructs (frontmatter, fenced code, MDX/JSX elements,
 * `{/* ... *\/}` comments, `import`/`export` lines, Markdown table rows)
 * become `kind: "blank"`.
 * Markdown markers on heading/list/blockquote lines are stripped and the
 * remainder is trimmed; blockquotes have no dedicated `LineKind`, so a
 * stripped blockquote line is reported as `kind: "text"`.
 *
 * Plain `text` lines keep their leading whitespace (only trailing whitespace
 * is stripped) because Task 2 uses indentation to detect list-item
 * continuation lines.
 */

type FenceChar = "`" | "~";

type JsxState = {
  tagName: string;
  mode: "opening" | "children";
  /** Only meaningful once `mode === "children"`: count of unmatched opens. */
  depth: number;
  /** Only meaningful while `mode === "opening"`: `{`/`}` nesting in props. */
  braceDepth: number;
};

const IMPORT_EXPORT_RE = /^(?:import|export)\b/;
const HEADING_RE = /^#{1,6}\s*/;
const LIST_RE = /^(?:[-*]\s+|\d+\.\s+)/;
const BLOCKQUOTE_RE = /^>\s?/;

const WIKI_LINK_RE = /\[\[([^\]]+)\]\]/g;
const MD_LINK_RE = /\[([^\]]*)\]\([^)]*\)/g;
const INLINE_CODE_RE = /`[^`]*`/g;
const BOLD_RE = /\*\*([^*]+)\*\*/g;
const ITALIC_STAR_RE = /\*([^*]+)\*/g;
const ITALIC_UNDERSCORE_RE = /_([^_]+)_/g;
const BARE_URL_RE = /https?:\/\/\S+/g;

function stripInlineMarkup(text: string): string {
  return text
    .replace(WIKI_LINK_RE, "$1")
    .replace(MD_LINK_RE, "$1")
    .replace(INLINE_CODE_RE, "code")
    .replace(BOLD_RE, "$1")
    .replace(ITALIC_STAR_RE, "$1")
    .replace(ITALIC_UNDERSCORE_RE, "$1")
    .replace(BARE_URL_RE, "");
}

function isFenceOpen(trimmed: string): FenceChar | null {
  if (/^`{3,}/.test(trimmed)) return "`";
  if (/^~{3,}/.test(trimmed)) return "~";
  return null;
}

function isFenceClose(trimmed: string, char: FenceChar): boolean {
  return char === "`" ? /^`{3,}$/.test(trimmed) : /^~{3,}$/.test(trimmed);
}

function tagNameFrom(trimmed: string): string | null {
  const m = /^<([A-Za-z][A-Za-z0-9.]*)/.exec(trimmed);
  return m ? m[1] : null;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Scans a line while still inside an opening JSX tag (before its first
 * unnested `>`), tracking `{`/`}` depth so a `/>` or `>` inside a prop
 * object/array (e.g. `steps={[{ ... }]}`) does not end the tag early.
 */
function scanOpeningTag(line: string, state: JsxState): "none" | "self-closed" | "opened" {
  for (let idx = 0; idx < line.length; idx++) {
    const ch = line[idx];
    if (ch === "{") {
      state.braceDepth++;
    } else if (ch === "}") {
      state.braceDepth = Math.max(0, state.braceDepth - 1);
    } else if (ch === ">" && state.braceDepth === 0) {
      return line[idx - 1] === "/" ? "self-closed" : "opened";
    }
  }
  return "none";
}

/** Updates nesting depth for same-tag opens/closes while inside JSX children. */
function scanChildrenLine(line: string, state: JsxState): void {
  const tag = escapeRegExp(state.tagName);
  const openRe = new RegExp(`<${tag}(?![A-Za-z0-9])([^>]*?)(/?)>`, "g");
  const closeRe = new RegExp(`</${tag}>`, "g");

  let match: RegExpExecArray | null;
  while ((match = openRe.exec(line))) {
    if (match[2] !== "/") state.depth++;
  }
  while (closeRe.exec(line)) {
    state.depth--;
  }
}

function classifyAndStrip(raw: string): { kind: LineKind; text: string } {
  const trimmed = raw.trim();
  if (trimmed === "") return { kind: "blank", text: "" };
  if (IMPORT_EXPORT_RE.test(trimmed)) return { kind: "blank", text: "" };

  const headingMatch = HEADING_RE.exec(trimmed);
  if (headingMatch) {
    return {
      kind: "heading",
      text: stripInlineMarkup(trimmed.slice(headingMatch[0].length).trim()),
    };
  }

  const blockquoteMatch = BLOCKQUOTE_RE.exec(trimmed);
  if (blockquoteMatch) {
    return {
      kind: "text",
      text: stripInlineMarkup(trimmed.slice(blockquoteMatch[0].length).trim()),
    };
  }

  const listMatch = LIST_RE.exec(trimmed);
  if (listMatch) {
    return {
      kind: "list",
      text: stripInlineMarkup(trimmed.slice(listMatch[0].length).trim()),
    };
  }

  // Plain text: keep leading whitespace (Task 2 needs it), strip trailing only.
  return { kind: "text", text: stripInlineMarkup(raw.replace(/\s+$/, "")) };
}

export function extractProse(source: string): ProseLine[] {
  const rawLines = source.split("\n");
  const out: ProseLine[] = [];
  let i = 0;

  // Frontmatter only applies at the very start of the file.
  if (rawLines[0]?.trim() === "---") {
    out.push({ line: 1, text: "", kind: "blank" });
    i = 1;
    while (i < rawLines.length && rawLines[i].trim() !== "---") {
      out.push({ line: i + 1, text: "", kind: "blank" });
      i++;
    }
    if (i < rawLines.length) {
      out.push({ line: i + 1, text: "", kind: "blank" }); // closing "---"
      i++;
    }
  }

  let fence: FenceChar | null = null;
  let inComment = false;
  let jsx: JsxState | null = null;

  for (; i < rawLines.length; i++) {
    const raw = rawLines[i];
    const lineNo = i + 1;
    const trimmed = raw.trim();

    if (fence) {
      out.push({ line: lineNo, text: "", kind: "blank" });
      if (isFenceClose(trimmed, fence)) fence = null;
      continue;
    }

    if (inComment) {
      out.push({ line: lineNo, text: "", kind: "blank" });
      if (trimmed.includes("*/}")) inComment = false;
      continue;
    }

    if (jsx) {
      out.push({ line: lineNo, text: "", kind: "blank" });
      if (jsx.mode === "opening") {
        const result = scanOpeningTag(raw, jsx);
        if (result === "self-closed") {
          jsx = null;
        } else if (result === "opened") {
          jsx.mode = "children";
          jsx.depth = 1;
        }
      } else {
        scanChildrenLine(raw, jsx);
        if (jsx.depth <= 0) jsx = null;
      }
      continue;
    }

    const fenceChar = isFenceOpen(trimmed);
    if (fenceChar) {
      out.push({ line: lineNo, text: "", kind: "blank" });
      fence = fenceChar;
      continue;
    }

    if (trimmed.startsWith("|")) {
      out.push({ line: lineNo, text: "", kind: "blank" });
      continue;
    }

    if (trimmed.includes("{/*")) {
      out.push({ line: lineNo, text: "", kind: "blank" });
      if (!trimmed.includes("*/}")) inComment = true;
      continue;
    }

    if (/^<[A-Za-z]/.test(trimmed)) {
      const tagName = tagNameFrom(trimmed);
      if (tagName) {
        out.push({ line: lineNo, text: "", kind: "blank" });
        const state: JsxState = { tagName, mode: "opening", depth: 1, braceDepth: 0 };
        const result = scanOpeningTag(raw, state);
        if (result === "opened") {
          state.mode = "children";
          state.depth = 1;
          jsx = state;
        } else if (result === "none") {
          jsx = state;
        }
        // "self-closed": fully handled on this line, nothing to carry over.
        continue;
      }
    }

    const { kind, text } = classifyAndStrip(raw);
    out.push({ line: lineNo, text, kind });
  }

  return out;
}
