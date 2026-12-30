# Writing Harness Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a runtime writing harness in `.claude/` (skill, commands, reviewer agent) plus a warning-only `prose-lint` script, so AI drafts blog posts and course lessons in plain English for B1–B2 readers.

**Architecture:** Pure TypeScript rule logic lives in `src/lib/prose-lint/` (unit-tested, inside the existing 80% coverage gate). A thin `scripts/prose-lint.mjs` imports it directly through Node 22 type stripping. The `writing-voice` skill holds the rules and points at the same word-list file the lint uses. Commands draft content; a separate `prose-reviewer` agent runs the lint and judges the rest.

**Tech Stack:** TypeScript, Vitest, Node 22.23 (native type stripping), Claude Code skills/commands/agents (Markdown).

**Spec:** `docs/superpowers/specs/2026-12-29-writing-harness-design.md`

## Global Constraints

- Branch `feat/writing-harness` off `main`; Conventional Commits `<type>(scope): description`; **no AI attribution lines** in commits or PRs (project CLAUDE.md).
- Every `.ts` file in `src/lib/prose-lint/` uses **erasable TypeScript only** (no `enum`, `namespace`, parameter properties) and `import type` for type-only imports, because Node runs these files with type stripping.
- Relative imports inside `src/lib/prose-lint/` use explicit `.ts` extensions (`./extract.ts`). Task 1 adds `"allowImportingTsExtensions": true` to `tsconfig.json` (allowed because `noEmit` is already `true`).
- Coverage of `src/lib/**/*.ts` stays ≥ 80% lines/functions/statements/branches (`vitest.config.ts` gate).
- Thresholds (verbatim from spec): warn on sentence > **25** words; paragraph > **6** sentences or > **150** words; Flesch Reading Ease reported as info, target **60–80**, never a warning.
- Banned words (spec): `just`, `simply`, `easy`, `easily`, `obviously`, `e.g.`, `i.e.`, `etc.`
- Allowed contractions (spec): `it's`, `you're`, `you'll`, `let's`, `I'm`, `we're`, `I'll`. All other `n't`, `'re`, `'ve`, `'d`, `'ll`, `'m` forms warn.
- Plan call: a `'s` form warns only for `that's`, `there's`, `what's`, `here's`, `where's`, `who's`; every other `X's` is treated as a possessive (`Java's`) and is not flagged. Possessive and noun + "is" cannot be told apart by pattern.
- prose-lint **always exits 0**. It prints findings grouped by file plus a stats line. An unreadable path prints `prose-lint: cannot read <path>` to stderr and the run continues. It is **not** added to `npm run verify`.
- With no file arguments, prose-lint lints every `content/notes/*.mdx`, sorted by name.
- Ignored by the lint: frontmatter, fenced code (``` or ~~~), inline code, MDX/JSX elements (including multi-line props and children), MDX comments `{/* … */}`, `import`/`export` lines, URLs.
- Harness files are language-neutral; everything Java-specific lives only in `.claude/skills/writing-voice/courses/java.md`.
- New lessons/notes are drafted with `draft: true` and `maturity: seedling`.

## Review Focus

1. **Multi-line MDX components with prose-like props** (`<FlowDiagram steps={[{ label: 'check', sub: 'tests · build' }]} />` across lines, nested `<ArchitectureDiagram>` children): no findings may come from inside them. Test in Task 1 against an excerpt of `how-the-garden-ships.mdx`.
2. **Periods that do not end sentences**: version numbers (`Java 21.0.2`), file names (`Main.java`), `e.g.` mid-sentence. Splitting there would give false short sentences and wrong averages. Test in Task 2.
3. **Curly apostrophes and capitals**: `Don’t`, `JUST`, `Can't` at sentence start must still warn. Test in Task 3.
4. **Line numbers after stripping**: a finding must point at the original file line, after frontmatter and code blocks are removed. Test in Tasks 1 and 5.
5. **A wrong path passed to the CLI**: the reviewer must see that the file was not linted, not an empty "no warnings". Test in Task 5.

---

### Task 1: Setup and prose extraction

**Files:**
- Modify: `tsconfig.json` (add `"allowImportingTsExtensions": true` to `compilerOptions`)
- Create: `src/lib/prose-lint/types.ts`, `src/lib/prose-lint/extract.ts`
- Test: `src/lib/prose-lint/extract.test.ts`
- Also commit: `docs/superpowers/specs/2026-12-29-writing-harness-design.md`, `docs/superpowers/plans/2026-12-29-writing-harness.md`

**Interfaces:**
- Produces (`types.ts`):
  ```ts
  export type LineKind = "text" | "heading" | "list" | "blank";
  export type ProseLine = { line: number; text: string; kind: LineKind }; // line is 1-based in the original file
  export type RuleId = "sentence-length" | "paragraph-length" | "banned-word" | "contraction" | "vague-start" | "plain-word";
  export type Finding = { line: number; rule: RuleId; message: string; suggestion?: string };
  export type Sentence = { line: number; text: string; words: number };
  export type Paragraph = { line: number; kind: Exclude<LineKind, "blank">; sentences: Sentence[] };
  export type Stats = { sentences: number; words: number; avgSentenceLength: number; fleschReadingEase: number | null };
  export type Report = { findings: Finding[]; stats: Stats };
  ```
- Produces (`extract.ts`): `extractProse(source: string): ProseLine[]`. It returns one entry per original line. Removed lines (frontmatter, code, JSX, comments, import/export) become `kind: "blank"`. Heading markers (`#`), list markers (`-`, `*`, `1.`) and blockquote `>` are stripped. Inline code becomes the single word `code`. `[text](url)` becomes `text`. Bare URLs, `**`/`_` emphasis markers and `[[wiki-link]]` brackets are removed; a wiki-link keeps its slug as one word.

- [ ] **Step 1: Branch**

Run: `git switch -c feat/writing-harness`. Expected: `Switched to a new branch 'feat/writing-harness'`.

- [ ] **Step 2: Write the failing tests** in `extract.test.ts`:

```ts
it("drops frontmatter but keeps original line numbers", () => {
  const out = extractProse("---\ntitle: 'x'\n---\n\nHello there.\n");
  expect(out.find((l) => l.kind === "text")).toEqual({ line: 5, text: "Hello there.", kind: "text" });
});
it("blanks fenced code with ``` and ~~~", () => {
  const src = "A.\n```java\nint don't = 1;\n```\n~~~\njust\n~~~\nB.";
  expect(extractProse(src).filter((l) => l.kind === "text").map((l) => l.text)).toEqual(["A.", "B."]);
});
it("blanks multi-line JSX elements, nested children and comments", () => {
  const src = [
    "Before.",
    "<FlowDiagram",
    "  steps={[",
    "    { label: 'check', sub: 'just tests' },",
    "  ]}",
    "/>",
    "<ArchitectureDiagram title=\"x\">",
    "  <ArchNode label=\"browser\" sub=\"a visitor\" />",
    "</ArchitectureDiagram>",
    "{/* NEEDS-DIAGRAM(memory-model, #24): simply two arrows */}",
    "import X from './x'",
    "After.",
  ].join("\n");
  expect(extractProse(src).filter((l) => l.kind === "text").map((l) => [l.line, l.text])).toEqual([[1, "Before."], [12, "After."]]);
});
it("strips markdown syntax and classifies lines", () => {
  const out = extractProse("## The big picture\n- **Caddy** is the `front` door, see [docs](https://x.dev).\n> Use [[idempotency-keys]] here.");
  expect(out.map((l) => [l.kind, l.text])).toEqual([
    ["heading", "The big picture"],
    ["list", "Caddy is the code door, see docs."],
    ["text", "Use idempotency-keys here."],
  ]);
});
it("produces no text lines for the diagram section of how-the-garden-ships", () => {
  // paste lines 18–31 of content/notes/how-the-garden-ships.mdx (the <ArchitectureDiagram> block) as a fixture string
  expect(extractProse(ARCH_FIXTURE).filter((l) => l.kind !== "blank")).toEqual([]);
});
```

- [ ] **Step 3: Run to verify they fail**

Run: `npx vitest run src/lib/prose-lint/extract.test.ts`. Expected: FAIL, cannot resolve `./extract.ts`.

- [ ] **Step 4: Implement `types.ts` and `extractProse` in `extract.ts`**

Approach: a line scanner with three states (frontmatter, fence, JSX). A JSX block starts on a line whose trimmed text begins with `<` + letter. It ends on the line where the element closes: the opening tag ends in `/>`, or the matching `</Name>` appears (count nested same-name opens). Brace depth `{`/`}` tracking keeps `/>` inside prop objects from ending it early. An MDX comment runs from `{/*` to `*/}`.

- [ ] **Step 5: Run to verify they pass**

Run: `npx vitest run src/lib/prose-lint/extract.test.ts && npx tsc --noEmit`. Expected: all pass, no type errors.

- [ ] **Step 6: Commit**

```bash
git add tsconfig.json src/lib/prose-lint/types.ts src/lib/prose-lint/extract.ts src/lib/prose-lint/extract.test.ts docs/superpowers/
git commit -m "feat(prose-lint): extract prose lines from mdx"
```

---

### Task 2: Paragraphs and sentences

**Files:**
- Create: `src/lib/prose-lint/segment.ts`
- Test: `src/lib/prose-lint/segment.test.ts`

**Interfaces:**
- Consumes: `ProseLine`, `Paragraph`, `Sentence` from `types.ts`.
- Produces: `toParagraphs(lines: ProseLine[]): Paragraph[]` and `splitSentences(text: string, startLine: number, lineBreaks: number[]): Sentence[]`. `lineBreaks` holds the character offsets where each original line starts inside `text`, so a sentence gets the line where it begins. Consecutive `text` lines join into one paragraph. Each `heading` is its own paragraph. Each `list` line starts a paragraph, and indented `text` lines directly after it join that item. `blank` ends a paragraph. A word is a whitespace token containing `[A-Za-z0-9]`.

- [ ] **Step 1: Write the failing tests**

```ts
it("joins wrapped lines into one paragraph and keeps start lines per sentence", () => {
  const lines = [
    { line: 3, text: "I merge a pull request. A few minutes later", kind: "text" },
    { line: 4, text: "the new version is live.", kind: "text" },
    { line: 5, text: "", kind: "blank" },
    { line: 6, text: "Second paragraph.", kind: "text" },
  ] as const;
  const ps = toParagraphs([...lines]);
  expect(ps).toHaveLength(2);
  expect(ps[0].sentences.map((s) => [s.line, s.words])).toEqual([[3, 5], [3, 9]]);
  expect(ps[1].line).toBe(6);
});
it("does not split on versions, file names or abbreviations", () => {
  const s = splitSentences("Install Java 21.0.2 and open Main.java, e.g. in an editor. Then run it.", 1, [0]);
  expect(s.map((x) => x.text)).toEqual(["Install Java 21.0.2 and open Main.java, e.g. in an editor.", "Then run it."]);
});
it("splits on ? and ! followed by a capital", () => {
  expect(splitSentences("What will this print? Run it! It prints 3.", 1, [0])).toHaveLength(3);
});
it("treats each heading and list item as its own paragraph", () => {
  const ps = toParagraphs([
    { line: 1, text: "Why a front door", kind: "heading" },
    { line: 2, text: "Cloudflare is the first stop.", kind: "list" },
    { line: 3, text: "  It answers DNS.", kind: "text" },
    { line: 4, text: "The VPS is one server.", kind: "list" },
  ]);
  expect(ps.map((p) => [p.kind, p.sentences.length])).toEqual([["heading", 1], ["list", 2], ["list", 1]]);
});
```

- [ ] **Step 2: Run to verify they fail**: `npx vitest run src/lib/prose-lint/segment.test.ts`. Expected: FAIL, module not found.
- [ ] **Step 3: Implement `toParagraphs` and `splitSentences` in `segment.ts`.** A sentence ends at `.`, `!` or `?` that is followed by whitespace and then an uppercase letter, a quote, or the end of the text. It does not end there when the token ending in `.` is in `ABBREVIATIONS = ["e.g.", "i.e.", "etc.", "vs.", "Mr.", "Dr."]` (case-insensitive).
- [ ] **Step 4: Run to verify they pass**: same command. Expected: PASS.
- [ ] **Step 5: Commit**: `git add src/lib/prose-lint/segment*.ts && git commit -m "feat(prose-lint): split prose into paragraphs and sentences"`

---

### Task 3: Word lists and word rules

**Files:**
- Create: `src/lib/prose-lint/wordlists.ts`, `src/lib/prose-lint/word-rules.ts`
- Test: `src/lib/prose-lint/word-rules.test.ts`

**Interfaces:**
- Consumes: `Paragraph`, `Finding`.
- Produces (`wordlists.ts`, the single source that the skill's `voice.md` links to):
  - `BANNED_WORDS: Record<string, string>`: word → suggestion. The keys are exactly the spec's banned list. Suggestions: `e.g.`→`for example`, `i.e.`→`that is`, `etc.`→`name the items`, others→`delete it`.
  - `ALLOWED_CONTRACTIONS: readonly string[]`: the spec's 7 forms, lowercase.
  - `FLAGGED_S_CONTRACTIONS: readonly string[]`: the 6 forms in Global Constraints.
  - `PLAIN_WORDS: Record<string, string>`: phrase → replacement. Seed: `find out`→`learn`, `carry out`→`do`, `come up with`→`create`, `figure out`→`understand`, `out of the box`→`by default`, `piece of cake`→`delete it`, `under the hood`→`inside`, `utilize`→`use`, `commence`→`start`, `facilitate`→`help`, `in order to`→`to`.
  - `VAGUE_START_VERBS: readonly string[]`: `is, was, means, makes, lets, does, has, will, can, shows, gives, happens, works, causes, helps, matters`.
- Produces (`word-rules.ts`): `checkWords(paragraphs: Paragraph[]): Finding[]` (rules `banned-word`, `contraction`, `plain-word`) and `checkVagueStart(paragraphs: Paragraph[]): Finding[]` (rule `vague-start`). Both run on every paragraph kind. Each finding uses the sentence's `line`. Matching is case-insensitive, on whole words, and treats `’` as `'`.

- [ ] **Step 1: Write the failing tests**

```ts
const para = (text: string, line = 1): Paragraph[] => [{ line, kind: "text", sentences: [{ line, text, words: text.split(/\s+/).length }] }];
it("flags banned words with suggestions, any case", () => {
  const f = checkWords(para("JUST run it, e.g. with Maven."));
  expect(f.map((x) => [x.rule, x.suggestion])).toEqual([["banned-word", "delete it"], ["banned-word", "for example"]]);
});
it("flags negative and 'd/'ve contractions, including curly apostrophes", () => {
  expect(checkWords(para("Don’t do that. I'd say we've won.")).map((x) => x.rule)).toEqual(["contraction", "contraction", "contraction"]);
});
it("allows the allow-list and possessives", () => {
  expect(checkWords(para("It's fine, you'll see Java's rules. I'm sure we're ok, let's go."))).toEqual([]);
});
it("flags that's/there's but not other 's forms", () => {
  expect(checkWords(para("That's the garden's door.")).map((x) => x.message)).toEqual([expect.stringContaining("That's")]);
});
it("flags plain-word phrases with their replacement", () => {
  expect(checkWords(para("Let's find out what works out of the box."))[0]).toMatchObject({ rule: "plain-word", suggestion: "learn" });
});
it("flags a bare This/It + verb start, not This + noun", () => {
  expect(checkVagueStart(para("This means the loop stops.", 7))).toEqual([expect.objectContaining({ line: 7, rule: "vague-start" })]);
  expect(checkVagueStart(para("This method returns a value."))).toEqual([]);
});
```

- [ ] **Step 2: Run to verify they fail**: `npx vitest run src/lib/prose-lint/word-rules.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** `wordlists.ts` (data only) and `checkWords` / `checkVagueStart` in `word-rules.ts`. Messages: `Avoid "<match>".`, `Write "<expanded>" instead of "<match>".` (contractions; expand `n't`→` not`, `can't`→`cannot`, `won't`→`will not`), `Use "<replacement>" instead of "<match>".`, `Start with a noun: "<first word> <what>…" instead of "<first two words>".`
- [ ] **Step 4: Run to verify they pass.** Expected: PASS.
- [ ] **Step 5: Commit**: `git commit -m "feat(prose-lint): word lists and word-level rules"` (add the three files).

---

### Task 4: Length rules and Flesch score

**Files:**
- Create: `src/lib/prose-lint/length-rules.ts`, `src/lib/prose-lint/flesch.ts`
- Test: `src/lib/prose-lint/length-rules.test.ts`, `src/lib/prose-lint/flesch.test.ts`

**Interfaces:**
- Consumes: `Paragraph`, `Sentence`, `Finding`.
- Produces: `checkSentenceLength(paragraphs: Paragraph[]): Finding[]` (for `text` and `list`, not headings); `checkParagraphLength(paragraphs: Paragraph[]): Finding[]` (`text` only); `countSyllables(word: string): number`; `fleschReadingEase(sentences: Sentence[]): number | null` (null for 0 sentences, rounded to 1 decimal). Constants are exported: `MAX_SENTENCE_WORDS = 25`, `MAX_PARAGRAPH_SENTENCES = 6`, `MAX_PARAGRAPH_WORDS = 150`.

- [ ] **Step 1: Write the failing tests**

```ts
const sentence = (words: number, line = 1) => ({ line, text: Array(words).fill("word").join(" "), words });
it("warns above 25 words, not at 25", () => {
  const ps = [{ line: 1, kind: "text", sentences: [sentence(25), sentence(26, 2)] }] as Paragraph[];
  expect(checkSentenceLength(ps)).toEqual([{ line: 2, rule: "sentence-length", message: "Sentence has 26 words (max 25)." }]);
});
it("skips headings for sentence length", () => {
  expect(checkSentenceLength([{ line: 1, kind: "heading", sentences: [sentence(30)] }])).toEqual([]);
});
it("warns on more than 6 sentences or more than 150 words per paragraph", () => {
  const seven = { line: 4, kind: "text", sentences: Array(7).fill(sentence(5)) } as Paragraph;
  const long = { line: 9, kind: "text", sentences: Array(6).fill(sentence(26)) } as Paragraph;
  expect(checkParagraphLength([seven, long]).map((f) => [f.line, f.message])).toEqual([
    [4, "Paragraph has 7 sentences (max 6)."],
    [9, "Paragraph has 156 words (max 150)."],
  ]);
});
it("computes Flesch Reading Ease", () => {
  expect(fleschReadingEase([{ line: 1, text: "The cat sat on the mat.", words: 6 }])).toBe(116.1);
  expect(fleschReadingEase([])).toBeNull();
});
it("counts syllables with the vowel-group heuristic", () => {
  expect(["cat", "table", "variable", "the", "mat."].map(countSyllables)).toEqual([1, 2, 3, 1, 1]);
});
```

- [ ] **Step 2: Run to verify they fail**: `npx vitest run src/lib/prose-lint/length-rules.test.ts src/lib/prose-lint/flesch.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** Use FRE = `206.835 − 1.015 × (words / sentences) − 84.6 × (syllables / words)`. Strip non-letters first. Syllables are vowel groups `[aeiouy]+`, minus one for a final silent `e` (but not `le`), minimum 1. Count words for syllables from `sentence.text`.
- [ ] **Step 4: Run to verify they pass.** Expected: PASS.
- [ ] **Step 5: Commit**: `git commit -m "feat(prose-lint): sentence/paragraph length and flesch score"`.

---

### Task 5: lintProse, report format, CLI, npm script

**Files:**
- Create: `src/lib/prose-lint/index.ts`, `src/lib/prose-lint/format.ts`, `src/lib/prose-lint/cli.ts`, `scripts/prose-lint.mjs`
- Modify: `package.json` (`"prose-lint": "node scripts/prose-lint.mjs"` in `scripts`)
- Test: `src/lib/prose-lint/index.test.ts`, `src/lib/prose-lint/cli.test.ts`

**Interfaces:**
- Consumes: everything from Tasks 1–4.
- Produces:
  - `lintProse(source: string): Report`. Findings are sorted by line, then by rule. Stats cover `text` and `list` sentences only. `avgSentenceLength` is rounded to 1 decimal, and is 0 when there are no sentences.
  - `formatReport(file: string, report: Report): string`. The header is `<file> — <n> warning(s)` or `<file> — no warnings`. Each finding line is `  <line>  <rule>  <message>` plus `  → <suggestion>` when there is one. The last line is `  avg sentence <x> words · Flesch <y> (info, target 60–80)`, with `n/a` for a null Flesch.
  - `runCli(args: string[], deps: CliDeps): number`, where `type CliDeps = { readFile(path: string): string; listNotes(): string[]; out(text: string): void; err(text: string): void }`. It always returns `0`.
  - `scripts/prose-lint.mjs` imports `runCli` from `../src/lib/prose-lint/cli.ts`. It wires `fs.readFileSync(p, "utf8")`, `listNotes` (the sorted `content/notes/*.mdx`) and `process.stdout`/`process.stderr`, then sets `process.exitCode = runCli(process.argv.slice(2), deps)`.

- [ ] **Step 1: Write the failing tests**

```ts
// index.test.ts
it("reports original line numbers after frontmatter and code", () => {
  const src = "---\ntitle: x\n---\n\n```js\nconst a = 1;\n```\n\nYou just run it.\n";
  expect(lintProse(src).findings).toEqual([expect.objectContaining({ line: 9, rule: "banned-word" })]);
});
it("returns stats", () => {
  expect(lintProse("The cat sat on the mat.").stats).toEqual({ sentences: 1, words: 6, avgSentenceLength: 6, fleschReadingEase: 116.1 });
});
it("formats a clean report", () => {
  expect(formatReport("a.mdx", lintProse("The cat sat on the mat."))).toBe("a.mdx — no warnings\n  avg sentence 6 words · Flesch 116.1 (info, target 60–80)");
});

// cli.test.ts
const deps = (files: Record<string, string>) => {
  const out: string[] = [], err: string[] = [];
  return { out, err, d: {
    readFile: (p: string) => { if (!(p in files)) throw new Error("ENOENT"); return files[p]; },
    listNotes: () => Object.keys(files).sort(), out: (t: string) => out.push(t), err: (t: string) => err.push(t) } };
};
it("lints all notes when given no args and exits 0 even with findings", () => {
  const { d, out } = deps({ "content/notes/b.mdx": "Just go.", "content/notes/a.mdx": "Go." });
  expect(runCli([], d)).toBe(0);
  expect(out.join("\n").indexOf("a.mdx")).toBeLessThan(out.join("\n").indexOf("b.mdx"));
});
it("reports an unreadable path on stderr, keeps going, exits 0", () => {
  const { d, out, err } = deps({ "ok.mdx": "Go." });
  expect(runCli(["missing.mdx", "ok.mdx"], d)).toBe(0);
  expect(err).toEqual(["prose-lint: cannot read missing.mdx"]);
  expect(out.join("\n")).toContain("ok.mdx — no warnings");
});
```

- [ ] **Step 2: Run to verify they fail**: `npx vitest run src/lib/prose-lint`. Expected: the new tests FAIL; Tasks 1–4 pass.
- [ ] **Step 3: Implement** `lintProse` (extract → toParagraphs → all four rule groups + Flesch), `formatReport`, `runCli`, the `.mjs` wiring and the npm script.
- [ ] **Step 4: Run unit tests and coverage**: `npm run test:coverage`. Expected: all tests pass, and the coverage gate (80%) passes.
- [ ] **Step 5: Run on real content**: `npm run prose-lint -- content/notes/how-the-garden-ships.mdx content/notes/nope.mdx; echo "exit=$?"`. Expected: findings for `don't`/`can't` lines in `how-the-garden-ships.mdx`, with line numbers that match the file. No findings point inside the `<ArchitectureDiagram>`/`<FlowDiagram>` blocks (lines 18–31 and 58–69). Stderr shows `prose-lint: cannot read content/notes/nope.mdx`, and the output ends with `exit=0`. Then run `npm run prose-lint` and confirm it lists all 11 notes.
- [ ] **Step 6: Run the full gate**: `npm run verify`. Expected: passes (lint, typecheck, coverage, guard, build).
- [ ] **Step 7: Commit**: `git add src/lib/prose-lint scripts/prose-lint.mjs package.json && git commit -m "feat(prose-lint): cli and npm script for warning-only prose checks"`

---

### Task 6: The `writing-voice` skill: core, voice, examples, diagrams, glossary

**Files:**
- Create: `.claude/skills/writing-voice/SKILL.md`, `voice.md`, `examples.md`, `diagrams.md`, `glossary.md`

**Interfaces:**
- Consumes: `src/lib/prose-lint/wordlists.ts` (linked from `voice.md`, never copied into it), `npm run prose-lint -- <file>`.
- Produces: file names and section headings that Tasks 7–8 reference:
  - `SKILL.md`: frontmatter `name: writing-voice` and a description that triggers on drafting/editing any note, blog post or course lesson. Body ≤ 80 lines: who the reader is (B1–B2 English, programming learner); the 6–8 rules that matter most; a "Load when" table (`voice.md` always; `examples.md` when there is code; `diagrams.md` when a concept has runtime state; `course.md` + `courses/<course>.md` for lessons; `blog.md` for posts; `glossary.md` always); the lint command; "never invent output; never draw ASCII/SVG".
  - `voice.md`: `## Countable rules (checked by prose-lint)`, `## Judgment rules (checked by prose-reviewer)`, `## Person and stance`, `## Before / after`. It copies each rule's values verbatim from the spec section "Voice". It adds at least 5 before/after pairs from the research (pronoun, noun stack, -ing phrase, negative question, phrasal verb).
  - `examples.md`: `## Order`, `## Worked example and practice`, `## Subgoal labels`, `## Runnable code and real output`, `## Predict first`, `## Wrong, then right`, `## Beginner-safe code`, `## Running example`. It uses the spec's "Examples" values. Runnable form, `run` command and version are course parameters. It shows one generic example in pseudo-language-neutral Java-like code.
  - `diagrams.md`: `## When to draw`, `## How to draw runtime state`, `## Clarity limits`, `## Component map`, `## When nothing fits`. The component map is a table built from `src/system-design/REGISTRY.md` rows `Figure`, `FlowDiagram`, `ArchitectureDiagram`, `CompareStacks`, each with its props. The fallback uses the exact marker format `{/* NEEDS-DIAGRAM(<kind>, #24): <what it must show> */}`.
  - `glossary.md`: a table `| Use | Not | Short definition |` of language-neutral terms (method/function, argument/parameter, value, variable, object, type, compile, run, output, error/exception, ...). It states that course-specific terms live in the course file.

- [ ] **Step 1: Write the five files** with the contents and headings listed above.
- [ ] **Step 2: Check structure**: `grep -c '^## ' .claude/skills/writing-voice/{voice,examples,diagrams}.md` and `wc -l .claude/skills/writing-voice/SKILL.md`. Expected: 4, 8 and 5 sections; SKILL.md ≤ 80 lines (plus frontmatter).
- [ ] **Step 3: Check neutrality**: `grep -inE 'jdk|java [0-9]|BankAccount' .claude/skills/writing-voice/{SKILL,voice,examples,diagrams,glossary}.md`. Expected: no matches.
- [ ] **Step 4: Check the samples obey the lint**: copy every "after" sample from `voice.md` into a scratch `.mdx` and run `npm run prose-lint -- <scratch>`. Expected: no warnings for the "after" samples.
- [ ] **Step 5: Commit**: `git add .claude/skills/writing-voice && git commit -m "feat(harness): writing-voice skill core, voice, examples, diagrams, glossary"`

---

### Task 7: Course, blog and the Java course file

**Files:**
- Create: `.claude/skills/writing-voice/course.md`, `blog.md`, `courses/java.md`

**Interfaces:**
- Consumes: section names from Task 6.
- Produces:
  - `course.md`: `## Lesson shape` (the spec's 6 numbered parts, exactly; `## Check yourself` then `## Answers`, with the #24 fallback note), `## Levels` (the spec's level table, verbatim), `## Misconceptions` (how to use the course file's list), `## Chaining lessons` (prev/next footer format `Previous: [[slug]]` / `Next: [[slug]]`; the neighbour-edit rule), `## Course file format` (the 7 parameters, by name, plus Terms / Misconceptions by level / Syllabus).
  - `blog.md`: `## Pick one type` (explanation or how-to), `## Opening`, `## Level`, `## Reference voice`. The last section says `how-the-garden-ships.mdx` models stance and structure only, because it breaks contraction rules. It includes one original 3–4 sentence sample paragraph that passes prose-lint.
  - `courses/java.md`: a parameter block with the 7 keys from the spec table. `version` holds the current Java LTS, with the note "Leonard edits". `runnable` matches that version. `run` is `java Main.java`, `toolchain_check` is `java -version`, `topic` is `java-course`, `running_example` is `BankAccount`. Then `## Terms`, `## Misconceptions by level` (the spec's list), and `## Syllabus`: 15–25 entries, each with slug (no numbers), title, level, concepts, prerequisites (slugs), target misconception, running-example step. The beginner entries come first.

- [ ] **Step 1: Write the three files.**
- [ ] **Step 2: Check the syllabus**: `grep -cE '^\| *[a-z0-9-]+ *\|' .claude/skills/writing-voice/courses/java.md` (or the count of entries in whatever list form is used). Expected: 15–25. Also `grep -E '[a-z]-[0-9]{2}-|^\| *[0-9]' …/java.md`. Expected: no numbered slugs.
- [ ] **Step 3: Check the blog sample**: put the `blog.md` sample paragraph in a scratch `.mdx`, run `npm run prose-lint -- <scratch>`. Expected: no warnings.
- [ ] **Step 4: Commit**: `git commit -m "feat(harness): course and blog shapes plus the java course file"`

---

### Task 8: Commands, reviewer agent, CLAUDE.md

**Files:**
- Create: `.claude/commands/draft-note.md`, `.claude/commands/draft-lesson.md`, `.claude/agents/prose-reviewer.md`
- Modify: `CLAUDE.md` (one line each under Agents, Skills and Commands in "The harness in `.claude/`")

**Interfaces:**
- Consumes: skill files from Tasks 6–7, `/new-note` rules, `npm run prose-lint`.
- Produces:
  - `draft-note.md`: frontmatter `description`, `argument-hint: "<title or topic>"`. Steps: read `SKILL.md` → `voice.md` → `blog.md` (+ `examples.md`/`diagrams.md` when needed) → scaffold the file per `/new-note` (stop if the slug exists) → write the draft → run any complete code example and paste real output (if the language/version is unclear, mark it unverified) → `npm run prose-lint -- <file>` → fix countable warnings → run again → dispatch the `prose-reviewer` agent on the file → stop and report the draft path, the lint stats and the review findings. Keep `draft: true`.
  - `draft-lesson.md`: `argument-hint: "<course> [slug]"`. Same flow, using `course.md` + `courses/<course>.md`. With no slug, it takes the first syllabus entry without a `content/notes/<slug>.mdx`. Before running code it runs `toolchain_check` and compares it with `version`; on a mismatch or a missing toolchain, it adds the MDX comment `{/* OUTPUT-UNVERIFIED: <reason> */}` above each output block and says so in the report. It edits only the footer line of existing neighbour lessons. It never edits the course file.
  - `prose-reviewer.md`: frontmatter `name: prose-reviewer`, `tools: Read, Grep, Glob, Bash`, `model: sonnet`, and a description stating it is read-only and runs after `/draft-note` or `/draft-lesson`. Lens: run `npm run prose-lint -- <file>` and include its output; judgment rules from `voice.md`; examples rules (runnable, real output present or marked unverified, level-appropriate per `course.md`); diagram rules (a required diagram is present or has a `NEEDS-DIAGRAM` marker; list every marker); glossary consistency. Output: findings CRITICAL/HIGH/MEDIUM/LOW with `file:line`, then the list of `NEEDS-DIAGRAM` markers. Never edits.

- [ ] **Step 1: Write the three files and the CLAUDE.md lines.**
- [ ] **Step 2: Check references resolve**: for every `.claude/skills/writing-voice/...` path and agent/command name mentioned in the three files, `test -e` the path. Expected: all exist.
- [ ] **Step 3: Commit**: `git commit -m "feat(harness): draft-note and draft-lesson commands with prose-reviewer agent"`

---

### Task 9: End-to-end run, manual check, PR

**Files:**
- Create (not committed unless Leonard asks): `content/notes/<first-java-syllabus-slug>.mdx`

- [ ] **Step 1: Follow `/draft-lesson java`** exactly as the command file says, in a fresh context. Expected: a draft lesson with `draft: true`. It has the 6-part shape and real or `OUTPUT-UNVERIFIED`-marked output. The lint runs clean or with only reviewed warnings, and there is a prose-reviewer report.
- [ ] **Step 2: Validate content**: `npm run content`. Expected: Velite strict build passes (the frontmatter is valid).
- [ ] **Step 3: Manual visual check (Leonard's standing request: run it, record it, send the recording)**: locally set `draft: false` on the lesson (do not commit), run `npm run dev`, open `/notes/<slug>` in Chrome, and record a GIF scrolling the lesson in light and dark mode with the `gif_creator` tool. Revert to `draft: true` and stop the dev server.
- [ ] **Step 4: Review pass**: dispatch `nextjs-reviewer` on the branch diff for `src/lib/prose-lint` and `scripts/prose-lint.mjs`. Fix CRITICAL/HIGH findings, then rerun `npm run verify`.
- [ ] **Step 5: PR**: run `/verify-build`, then `/pr`. The PR body links the spec, the plan and issue #24, and includes the prose-lint output on the drafted lesson. No AI attribution lines. Send Leonard the GIF, the drafted lesson path and the PR link.
