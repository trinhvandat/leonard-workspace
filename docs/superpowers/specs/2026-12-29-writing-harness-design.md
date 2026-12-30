# Writing harness — design

Date: 2026-12-29 · Status: draft, awaiting approval

## Intent and why

Leonard wants AI to write blog posts and course lessons for the garden. The first
course is **Java, from beginner to advanced**, written in **English** for
programming learners whose English is **CEFR B1–B2** (mostly Vietnamese
non-native speakers).

The harness is **runtime guidance**: the AI reads it every time it writes. That
means the rules must be concrete enough to follow and to check. "Write in a
friendly tone" is not a rule. "Average sentence length is 15–20 words" is.
The harness covers three things:

1. **Voice**: English a B1–B2 reader can follow without a dictionary.
2. **Examples**: how and when to show code.
3. **Diagrams**: when a picture earns its place, and how to draw it.

It lives in `.claude/` of this repo and is committed and pushed, like the
existing `content-model`, `design-system` and `git-flow` skills.

## Goals

- One shared voice for blog posts and course lessons, so the garden reads as
  one author.
- Course lessons follow a fixed, research-backed lesson shape that adapts to
  the learner's level (beginner / intermediate / advanced).
- Measurable rules are measured by a script, not self-reported by the AI.
- Writing and review are separate passes (repo rule: never self-approve).
- Adding a lesson stays "one `.mdx` file": no schema change, no app code.
- The harness is language-neutral. Language, version and run command are
  parameters of each course file; a new course is one new file.

## Non-goals

- New UI components (quiz block, Java runtime diagrams). Tracked in
  [issue #24](https://github.com/trinhvandat/leonard-workspace/issues/24). The
  harness uses fallbacks until then (see Diagrams and Lesson shape).
- A course data model (course pages, prev/next navigation, progress). The PRD
  (`docs/PRD.md:94`) says a course is a topic or a chain of linked notes in
  Phase 1.
- Rewriting the 11 existing notes to the new voice.
- Vietnamese translations or glosses.
- Making prose-lint a build gate.

## Anti-goals (would be a failure even if it "works")

- Text that passes the lint but talks down to the reader, or is so flat it
  loses meaning. Short sentences are a means, not the goal.
- Rules so long the AI cannot hold them all. `SKILL.md` stays short; details
  live in files it loads only when needed.
- Hand-drawn ASCII or raw SVG diagrams in notes. They break the design-system
  contract ("no hardcoded UI").
- The two writing modes (blog, course) drifting into two different voices.

## Constraints

- Content model is fixed: frontmatter schema in the `content-model` skill;
  slugs are stable identities (Phase 2 relies on them). Lessons must not use
  numbered slugs that would change if the order changes.
- MDX may only use components in `src/system-design/mdx/mdxComponents.tsx`.
- Repo conventions: Conventional Commits, branch `<type>/<desc>`, small files,
  pure logic tested at ≥80% coverage under `vitest` (`src/lib/**` is already
  in the coverage include list).
- Node 22 in the toolchain; existing scripts are plain `.mjs` in `scripts/`.

## Approaches

| | Approach | Trade-off |
|---|---|---|
| A | One `writing-voice` skill + draft commands + reviewer agent | Least work. Every rule is self-checked by the AI, which drifts on countable rules (sentence length, contractions) while reporting "compliant". |
| **B (picked)** | A, plus a warning-only `prose-lint` script for the countable rules | More work (script + tests). The reviewer gets real numbers and spends its judgment on what only judgment can check. Matches the repo's "measure, don't trust" habit (`design-lint`, `structural-guard`). |
| C | Separate skills for blog and course | Rejected. The voice rules would be duplicated and drift; the reader is the same person. |

Leonard picked **B**.

## The design

### File layout

```
.claude/skills/writing-voice/
  SKILL.md          core rules (≤ ~80 lines) + which file to load when
  voice.md          English for B1–B2 readers
  examples.md       code-example rules
  diagrams.md       diagram rules + component map + fallback
  course.md         lesson shape, level progression, chaining lessons
  blog.md           blog post shape (Diátaxis explanation / how-to)
  glossary.md       one approved term per general concept (language-neutral)
  courses/java.md   course file: parameters + syllabus (first course)
.claude/commands/
  draft-note.md     write a blog post draft
  draft-lesson.md   write the next (or a named) course lesson draft
.claude/agents/
  prose-reviewer.md separate review pass: runs prose-lint + judgment checks
scripts/prose-lint.mjs   thin CLI
src/lib/prose-lint/      pure, tested rule logic
```

`CLAUDE.md` gets one line each in the Skills, Agents and Commands lists.

### Voice (`voice.md`): rules from the research

Countable rules (checked by prose-lint, outside code blocks, frontmatter and
MDX component tags):

- Sentence length: average 15–20 words; warn above 25 words.
- Paragraph length: warn above 6 sentences or 150 words.
- Banned fillers and abbreviations: `just`, `simply`, `easy`/`easily`,
  `obviously`, `e.g.`, `i.e.`, `etc.`
- Contractions use an **allow-list** (our call): `it's`, `you're`, `you'll`,
  `let's`, `I'm`, `we're`, `I'll`. Every other contraction is a warning,
  including all negatives (`don't`, `can't`, `isn't`, `won't`: write
  `do not`, `cannot`), all `'d` and `'ve` forms (`I'd`, `should've`), and any
  noun + verb contraction.
- Sentence starts with a bare `This`/`It` followed by a verb (`This means…`):
  warn. `This method…` is fine.
- Common phrasal verbs and idioms from a starter list (`find out`, `carry out`,
  `come up with`, `out of the box`, `piece of cake`, …): warn with the plain
  replacement.
- Flesch Reading Ease reported as information (target 60–80), never a warning
  on its own. The formula is built for native readers.

Judgment rules (checked by the reviewer):

- General words stay at Oxford 3000 level (B2 and below); `use` not
  `utilize`.
- One idea per sentence; at most 2 clauses joined by and/or/but.
- Active voice and simple present by default; imperative for steps.
- Keep `that`/`which` and articles; do not drop them.
- No more than 2 nouns stacked before a noun.
- `because`, not `as`/`since`, for reasons.
- No humor, sarcasm, cultural references, or negative questions.
- Every technical term is defined at first use in each piece:
  "An **object** (a value that holds data and methods)…". Acronyms spelled
  out at first use per lesson.
- One term per concept, as listed in `glossary.md`. Code format only for
  literal identifiers (`Object` the class vs. "object" the concept).

Person and stance:

- **Blog posts:** first person ("I"). `how-the-garden-ships.mdx` is the model
  for **stance and structure only** (our call): open with what I do or saw,
  follow one concrete thing through, give the reason before the mechanism.
  It predates these rules and breaks some of them (`don't`, `can't`, `I'd`),
  so `blog.md` says so explicitly and gives its own short rule-compliant
  sample paragraph instead of quoting that note's sentences.
- **Course lessons:** address the learner as "you"; "we" only while building
  the running example together.

### Examples (`examples.md`)

- **Concept framing → worked example → explanation** that points back to the
  example's lines. (The research has no settled order; this is our call.)
- Each new concept: one fully worked example, then one practice task that
  differs in one feature.
- **Subgoal labels** inside examples: 2–5 comments like `// 1. Read input`,
  reusing the same labels across lessons.
- **Runnable**: in the course's runnable form (course parameter `runnable`,
  for example "a full class with `main`"), or clearly marked as a fragment of
  a named earlier file. ≤ 25 lines; one new concept per snippet.
- **Always show the real output** in its own block right after the code.
- **Predict first** at least once per lesson: "What will this print?" before
  the output (PRIMM: predict → run → investigate → modify → make).
- **Wrong, then right** for the lesson's target misconception: the buggy code
  marked `// ❌ compiles, but wrong`, its actual output or error, one-sentence
  cause, then the fix.
- **No "atoms of confusion"** at beginner level: no `x++` inside expressions,
  no ternaries, no brace-less `if`, no chained assignment, no clever
  one-liners.
- Full English identifiers (`totalPrice`, not `tp`).
- **One running example** across the course (defined in the course file);
  each lesson marks new lines with `// NEW`.
- Code must actually compile and run. The drafting command checks the local
  toolchain against the course's `version` parameter, then runs every complete
  example with the course's `run` command and pastes the real output. If the
  toolchain is missing or the version differs, it says so in its report and
  marks the output as unverified in an MDX comment. Never invent output.
- Blog posts have no course file: the post states its language and version in
  the text when it matters, and the same run-and-paste rule applies.

### Diagrams (`diagrams.md`)

- Draw what the machine does at runtime, not syntax.
- **Required** when the lesson involves aliasing, references, recursion, or
  mutation through a method parameter. **Skip** when code plus output already
  shows everything (syntax, naming, formatting).
- Primitives are boxes holding a value; references are arrows to heap
  objects; an object is never drawn inside a variable's box. State over time
  is 3–6 numbered steps.
- ≤ ~7 labelled elements; labels on the diagram; colour (component `tone`)
  only for the one thing that changed; the caption says what to notice in 1–2
  sentences and does not repeat the labels.
- **Component map:** which existing component fits which concept
  (`FlowDiagram` for control flow and pipelines, `ArchitectureDiagram` for
  systems, `CompareStacks` for side-by-side comparisons, `Figure` as the
  shell).
- **Fallback when nothing fits:** do not draw ASCII or SVG. Insert an MDX
  comment at the spot:
  `{/* NEEDS-DIAGRAM(memory-model, #24): a and b point to the same Dog; b.name = "Max" changes both */}`
  so it is easy to find later. The reviewer lists every `NEEDS-DIAGRAM`.

### Lesson shape (`course.md`)

A course lesson is a Diátaxis **tutorial**:

1. Frontmatter: per the content model; topics include the course's `topic`
   parameter (e.g. `java-course`) plus concept topics. New lessons start as
   `draft: true`, `maturity: seedling`.
2. Opening: 2–4 objectives as "You will be able to…" with an observable verb
   (write, predict, trace, fix) and prerequisites as `[[wiki-links]]`.
3. Body: concept sections, each following the Examples rules.
4. `## Check yourself`: 3–5 questions (predict-the-output, spot-the-bug,
   short explain). At least one revisits a concept from 2+ lessons back.
5. `## Answers`: a separate section below (fallback until #24 adds a
   hidden-answer component).
6. Footer: `Next: [[next-lesson-slug]]` and `Previous: [[…]]` when they exist.

Level progression (from expertise-reversal research):

| Level | Examples | Diagrams | Tasks |
|---|---|---|---|
| Beginner | full worked examples, subgoal labels, output always shown, a misconception callout | every state change | predict, modify |
| Intermediate | faded examples (some lines blanked), Parsons-style reorder tasks | only new runtime ideas | modify, make |
| Advanced | problem first, reader reasons, one concise example; no subgoal comments | rarely | trade-off tables, design questions |

`course.md` describes how to use the misconception list; the list itself
lives in each course file.

### Course file (`courses/<course>.md`): the parameters

The harness knows nothing about any one language. Everything specific to a
course is a parameter in its course file, so a second course (Kotlin, Spring
Boot, SQL…) is one new file and no harness change. Leonard's rule: the Java
version is course knowledge, not harness knowledge.

Parameters (a small block at the top of the file):

| Parameter | Java course value (first version) |
|---|---|
| `language` | `java` (code-fence language too) |
| `version` | the target version; Leonard leaves the choice open, the builder proposes one in the first version of the file and he edits it |
| `toolchain_check` | command that prints the local version, e.g. `java -version` |
| `run` | how to run one example file, e.g. `java Main.java` |
| `runnable` | what a complete example looks like in this language/version |
| `topic` | the shared topic tag, e.g. `java-course` |
| `running_example` | the domain grown across lessons, e.g. `BankAccount` |

Below the parameters:

- **Terms**: course-specific glossary entries (added to `glossary.md`'s
  general ones).
- **Misconceptions by level**: for Java, from the research. Beginner: integer
  division, `=` vs `==`, String immutability, ignored return values, `null`,
  reference vs value, pass-by-value, `==` vs `.equals()`. Intermediate:
  `static`, `this`, `&`/`&&`, overriding vs overloading, Integer cache.
- **Syllabus**: the single source for lesson order and level, so slugs stay
  number-free. Each entry: slug, title, level, the concept(s) it adds,
  prerequisites, the misconception it targets, and what it adds to the
  running example. The first version holds a proposed outline (about 15–25
  lessons) that Leonard edits.

### Blog shape (`blog.md`)

A blog post is a Diátaxis **explanation** (why) or **how-to** (a goal, for a
reader who knows the basics); never both in one post, link instead. Same voice
rules; level is treated as "advanced" for examples and diagrams. Opening in
first person; 1–2 sentence lead that says what the reader will get.

### Commands

- **`/draft-note <title or topic>`**: reads `SKILL.md` + `voice.md` + `blog.md`
  (+ `examples.md`/`diagrams.md` as needed), scaffolds via the `/new-note`
  rules, writes the draft, runs prose-lint on it, fixes the countable
  warnings, then hands off to `prose-reviewer`. Stops with the draft and the
  review findings; does not publish (`draft: true` stays).
- **`/draft-lesson <course> [slug]`**: same, using `course.md` +
  `courses/<course>.md`. With no slug it drafts the first syllabus entry that
  has no `.mdx` file yet.
  It writes `Previous:` / `Next:` links in the new lesson for neighbours that
  already exist, and adds or updates the one `Next:` (or `Previous:`) footer
  line in each existing neighbour lesson (our call; this is the only edit it
  makes outside the new file). It does not edit the syllabus. The reviewer
  reviews the new file only.

### Reviewer agent (`prose-reviewer`)

Read-only like `nextjs-reviewer`. Runs `npm run prose-lint -- <file>`, then
checks the judgment rules, the examples rules (runnable, output present,
level-appropriate) and the diagram rules (required diagram present or
`NEEDS-DIAGRAM` marker). Reports severity-ranked findings with line numbers;
does not edit.

### prose-lint (script)

- Pure logic in `src/lib/prose-lint/` (tested, ≥80% coverage per repo rule):
  strip frontmatter, code blocks, inline code and MDX/JSX tags; split
  sentences and paragraphs; run each rule; return findings
  `{ line, rule, message, suggestion? }` plus stats (avg sentence length,
  Flesch).
- Thin CLI `scripts/prose-lint.mjs`, `npm run prose-lint -- <files…>`.
  With no files: all of `content/notes/**/*.mdx`.
- **Always exits 0** (warning-only); prints findings grouped by file and a
  stats line. Not part of `npm run verify` or the build.
- Word lists (banned, phrasal verbs, idioms) live in one data file the skill
  also points to, so the prose rules and the lint cannot disagree.

## Left to the builder

- How the `.mjs` CLI reaches the TypeScript logic (Node 22 type stripping,
  a build step, or writing the logic in JS with JSDoc types and testing it),
  as long as the logic is unit-tested and covered.
- Sentence-splitting details (abbreviations, list items, headings).
- Exact starter word lists, seeded from the research.
- The proposed Java syllabus, version and running example in the first
  version of `courses/java.md` (Leonard edits them after).
- Exact wording of the skill files, within the rules above.

## Sources (research summary)

CEFR descriptors (Council of Europe); Oxford 3000/5000; Google developer
documentation style guide (global audience, contractions, jargon, word list);
Microsoft Writing Style Guide (global communications); Federal Plain Language
Guidelines; GOV.UK and UK Home Office guidance for non-native readers;
ASD-STE100; Sweller (cognitive load); Margulieux et al. 2012 (subgoal labels);
Sentance (PRIMM); Hou & Ericson, Weinman et al. (Parsons problems); Sorva,
Dagstuhl 19281 (notional machines); Guo 2013 (Python Tutor); Hermans et al.
(variable metaphors); Ma et al. (reference assignment); Altadmri & Brown
(Blackbox mistakes); Langhout & Aniche (atoms of confusion in Java); Mayer
(multimedia principles); Diátaxis; Kalyuga (expertise reversal); Karpicke
(retrieval practice).

## Revision 2 (2026-12-29): lessons from chapter-forge

Status: approved 2026-12-29.

### Why

Leonard compared the harness with `chapter-forge`, whose Java course run
(`Onward-playbook/.chapter-forge/training/`: 8 merged lessons, profile,
syllabus, review guide) he rates highly. The comparison
(`.superpowers/sdd/2026-12-29-writing-harness/chapter-forge-comparison.md`)
found that its edge is the **pipeline**, not the voice: every code block is
re-run by an independent checker, a fixed rubric gives a pass/fail verdict,
findings are fixed in a loop, and lessons have more scaffolding. Leonard
picked all four groups to adopt. Everything in the original design stays;
this section adds to it and overrides it only where it says so.

### Changes

**R2.1 Real output: `fact-checker` agent + toolchain fallback.**
- New course parameter `toolchain_fallback`: the command that runs one
  example when the local toolchain is missing or its version differs from
  `version`. Java: a container run of the pinned JDK, e.g.
  `docker run --rm -v "$PWD":/w -w /w eclipse-temurin:25 java Main.java`
  (plus the matching version check). Order: local toolchain if it matches →
  `toolchain_fallback` → only then `OUTPUT-UNVERIFIED`.
- New course parameter `doc_roots`: official documentation roots used to
  check language claims (Java: JLS, the Java Language Updates guide, JDK docs
  on docs.oracle.com).
- New read-only agent `.claude/agents/fact-checker.md`, language-neutral. It
  extracts every complete code block to scratch files, runs each with the
  course's `run` / `toolchain_fallback`, and diffs the real output with the
  lesson's output block (mismatch = CRITICAL). It checks every claim about
  language rules, versions and APIs against `doc_roots`; a wrong claim is
  CRITICAL, a claim with no `[n]` source is MEDIUM. It writes scratch files
  only, never the lesson.
- `/draft-lesson` and `/draft-note` dispatch `fact-checker` and
  `prose-reviewer` in parallel (a blog post gets fact-checker too; with no
  course file it uses the language/version the post names).

**R2.2 Rubric, verdict and fix loop.** *Overrides "Stops with the draft and
the review findings" in Commands.*
- New `.claude/skills/writing-voice/rubric.md`: about 8 pass/fail items, each
  with an id. Lesson items: objectives numbered (2–4); every objective taught
  in the body and tagged by ≥ 1 question; all lesson-shape parts present;
  every output block real (no `OUTPUT-UNVERIFIED`); lint clean or every kept
  warning justified; one target misconception taught in its three places;
  no overlap with another lesson's scope; length inside the course band.
  Blog posts use the items marked "all".
- Both reviewers end with the same contract: line 1 `VERDICT: PASS|FAIL`,
  line 2 `Rubric: n/N` (prose-reviewer) or `Runs: n/n matched`
  (fact-checker), then `- [SEV] file:line — issue → fix`. FAIL iff any
  CRITICAL/HIGH/MEDIUM.
- The commands now loop: after both reviews, the drafter fixes every
  CRITICAL/HIGH/MEDIUM finding, re-runs the lint and dispatches both
  reviewers again on the new revision. At most 3 rounds, then stop. The
  draft still stays `draft: true`; **Leonard is the approver** (no approver
  agent). Writing and review stay separate passes: the drafter never
  reviews its own draft.
- Calibration: `rubric.md` has a `calibration:` slot. When Leonard approves a
  lesson, its slug goes there; any later change to the rubric or reviewers
  must still give PASS on that lesson.

**R2.3 Lesson structure.** *Extends "Lesson shape".* New order:
1. Frontmatter (unchanged).
2. Opening: a 2–3 sentence situation from the running example; numbered
   objectives (2–4, "You will be able to…"); a key-terms table
   `| Term | Plain meaning | Example |` (3–8 rows, from glossary + course
   terms; each term is still defined at first use); prerequisites.
3. Body sections (concept framing → worked example → explanation →
   optional **Common error** → practice task). A Common error (0–1 per
   section) shows the wrong line, the real compiler/runtime message, how to
   read the message, and the fix. It is separate from the lesson's one target
   misconception.
4. `## Summary`: 3–6 bullets.
5. `## Check yourself`: 3–5 questions, each starting `(Objective N)`.
6. `## Answers`.
7. `## Practice`: 2–3 tasks, easy → harder, each with a `Hint:` line (no
   `<details>`; quiz components stay in #24).
8. Footer.
- Syllabus rows get an `Out of scope` column (what this lesson must not
  teach because another lesson owns it); the reviewer flags overlap as
  MEDIUM.
- Sources: facts about the language carry `[n]` markers that point to the
  note's frontmatter `citations` list (already rendered by `CitationList`),
  so no new UI and no `## Sources` heading.
- Length band (our call): beginner lessons 1,500–3,500 words of prose,
  excluding code; split a lesson that needs more. The band is a course
  parameter (`lesson_words`) so another course can change it.

### Not adopted

Vietnamese voice and banking/SDLC content; per-lesson handoff files and a
tracker (git history and the draft report do that job here); an approver
agent (Leonard approves); a 10k-word lesson length (too heavy for B1–B2
readers).

### Validation

Redraft `java-first-program` with the new harness, using the Docker
fallback, and show: fact-checker `Runs: n/n matched` with 0
`OUTPUT-UNVERIFIED`, prose-reviewer `VERDICT: PASS`, the loop round count,
and a light + dark recording of the page.
