import type {
  CourseFile,
  Level,
  MisconceptionRow,
  RunForm,
  SyllabusEntry,
  SyllabusTable,
} from "./types.ts";

type Section = "syllabus" | "misconceptions" | "run-forms" | "other";

const LEVEL_HEADING = /^(Beginner|Intermediate|Advanced)$/i;
const STAGE_HEADING = /^Stage\s+(\d+)\s*[—–-]/;

/**
 * Parses one course file's syllabus table(s), misconceptions tables and run
 * forms. Accepts both today's single `## Syllabus` table (no `### Stage N —`
 * headings, `stage` is `null`) and the future per-stage table layout.
 */
export function parseCourseFile(source: string): CourseFile {
  const lines = source.split("\n");

  const entries: SyllabusEntry[] = [];
  const misconceptions: MisconceptionRow[] = [];
  const runForms: RunForm[] = [];
  const stages: { number: number; line: number }[] = [];
  const syllabusTables: SyllabusTable[] = [];

  let section: Section = "other";
  let stageNumber: number | null = null;
  let misconceptionLevel: Level | null = null;
  let currentRunForm: RunForm | null = null;
  let syllabusHeader: Record<string, number> | null = null;
  let misconceptionHeader: Record<string, number> | null = null;

  const flushRunForm = () => {
    if (currentRunForm) {
      runForms.push(currentRunForm);
      currentRunForm = null;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = i + 1;
    const trimmed = lines[i].trim();

    const h2 = trimmed.match(/^##\s+(.*)$/);
    if (h2) {
      flushRunForm();
      const title = h2[1].trim().toLowerCase();
      section =
        title === "syllabus"
          ? "syllabus"
          : title === "misconceptions by level"
            ? "misconceptions"
            : title === "run forms"
              ? "run-forms"
              : "other";
      stageNumber = null;
      misconceptionLevel = null;
      syllabusHeader = null;
      misconceptionHeader = null;
      continue;
    }

    const h3 = trimmed.match(/^###\s+(.*)$/);
    if (h3) {
      const heading = h3[1].trim();
      if (section === "syllabus") {
        const stageMatch = heading.match(STAGE_HEADING);
        if (stageMatch) {
          stageNumber = Number(stageMatch[1]);
          stages.push({ number: stageNumber, line });
        }
      } else if (section === "misconceptions") {
        const levelMatch = heading.match(LEVEL_HEADING);
        misconceptionLevel = levelMatch ? (levelMatch[1].toLowerCase() as Level) : null;
      } else if (section === "run-forms") {
        flushRunForm();
        currentRunForm = { name: heading, lessons: [], line };
      }
      continue;
    }

    if (section === "run-forms" && currentRunForm) {
      const lessonsMatch = trimmed.match(/^Lessons:\s*(.+)$/);
      if (lessonsMatch) {
        currentRunForm.lessons = lessonsMatch[1]
          .split(",")
          .map((s) => s.trim().replace(/^`|`$/g, "").trim())
          .filter(Boolean);
      }
      continue;
    }

    if (!trimmed.startsWith("|")) continue;
    if (isSeparatorRow(trimmed)) continue;

    const cells = splitRow(trimmed);

    if (section === "syllabus") {
      // A header is the row right above a separator row, whatever its column
      // names, so a renamed or missing column is reported, not skipped.
      if (isSeparatorRow((lines[i + 1] ?? "").trim())) {
        syllabusHeader = indexHeaders(cells);
        syllabusTables.push({ line, columns: cells });
        continue;
      }
      // Without a Slug column the rows name no lesson; `missing-column` reports it.
      if (!syllabusHeader || syllabusHeader["Slug"] === undefined) continue;
      entries.push(parseEntryRow(cells, syllabusHeader, stageNumber, line));
    } else if (section === "misconceptions") {
      if (looksLikeHeader(cells, ["Misconception", "Lesson"])) {
        misconceptionHeader = indexHeaders(cells);
        continue;
      }
      if (!misconceptionHeader || !misconceptionLevel) continue;
      misconceptions.push(
        parseMisconceptionRow(cells, misconceptionHeader, misconceptionLevel, line),
      );
    }
  }

  flushRunForm();

  return { entries, misconceptions, runForms, stages, syllabusTables };
}

/** Splits a table row on `|`, never on an escaped `\|`, and drops the outer empty cells. */
function splitRow(line: string): string[] {
  const cells: string[] = [];
  let current = "";

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === "\\" && line[i + 1] === "|") {
      current += "\\|";
      i++;
      continue;
    }
    if (ch === "|") {
      cells.push(current);
      current = "";
      continue;
    }
    current += ch;
  }
  cells.push(current);

  if (cells.length > 0 && cells[0].trim() === "") cells.shift();
  if (cells.length > 0 && cells[cells.length - 1].trim() === "") cells.pop();

  return cells.map((c) => c.trim());
}

/** A markdown table separator row, e.g. `|:--|:--|`. */
function isSeparatorRow(line: string): boolean {
  if (!line.startsWith("|")) return false;
  const cells = splitRow(line);
  return cells.length > 0 && cells.every((c) => /^:?-+:?$/.test(c));
}

function looksLikeHeader(cells: string[], required: string[]): boolean {
  return required.every((name) => cells.some((c) => c === name));
}

function indexHeaders(cells: string[]): Record<string, number> {
  const map: Record<string, number> = {};
  cells.forEach((c, i) => {
    map[c] = i;
  });
  return map;
}

function parseEntryRow(
  cells: string[],
  header: Record<string, number>,
  stage: number | null,
  line: number,
): SyllabusEntry {
  const slug = cellAt(cells, header, "Slug");
  const level = cellAt(cells, header, "Level");
  const prereqCell = cellAt(cells, header, "Prerequisites");
  const prerequisites = prereqCell.toLowerCase() === "none" ? [] : splitList(prereqCell);
  const outOfScopeCell = cellAt(cells, header, "Out of scope");
  const misconception = cellAt(cells, header, "Target misconception");

  return {
    slug,
    level,
    stage,
    prerequisites,
    outOfScopeOwners: extractOwners(outOfScopeCell),
    misconception,
    line,
  };
}

function parseMisconceptionRow(
  cells: string[],
  header: Record<string, number>,
  level: Level,
  line: number,
): MisconceptionRow {
  const cell = cellAt(cells, header, "Misconception");
  const lesson = cellAt(cells, header, "Lesson");

  return { name: extractMisconceptionName(cell), level, lesson, line };
}

function cellAt(cells: string[], header: Record<string, number>, name: string): string {
  const index = header[name];
  return index === undefined ? "" : (cells[index] ?? "").trim();
}

function splitList(cell: string): string[] {
  return cell
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Every `(<slug-with-a-hyphen>)` or `(not in this course)` in a cell. */
function extractOwners(cell: string): string[] {
  const owners: string[] = [];
  const re = /\(([^()]+)\)/g;
  let match: RegExpExecArray | null;

  while ((match = re.exec(cell)) !== null) {
    const inner = match[1].trim();
    if (inner === "not in this course" || /^[a-z0-9]+(?:-[a-z0-9]+)+$/.test(inner)) {
      owners.push(inner);
    }
  }

  return owners;
}

/** The first bold span, with `(proposed)` and `**` removed, trimmed. */
function extractMisconceptionName(cell: string): string {
  const match = cell.match(/\*\*(.*?)\*\*/);
  const span = match ? match[1] : cell;
  return span
    .replace(/\(proposed\)/gi, "")
    .replace(/\*\*/g, "")
    .trim();
}
