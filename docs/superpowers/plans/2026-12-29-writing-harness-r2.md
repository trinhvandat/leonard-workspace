# Writing Harness Revision 2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Adopt the chapter-forge lessons into the writing harness. Lessons get real output through a `fact-checker` agent and a Docker toolchain fallback. Reviews end in a rubric verdict and a fix loop. Lessons gain the richer structure from Revision 2.

**Architecture:** Only Markdown harness files change; `prose-lint` code does not. The course file gains parameters and Java gains values; the skill's lesson shape, examples and a new rubric define the rules. Two read-only reviewers (`prose-reviewer`, new `fact-checker`) share one verdict contract. The two draft commands orchestrate a fix loop of at most 3 rounds.

**Tech Stack:** Claude Code skills/commands/agents (Markdown), Docker (`eclipse-temurin:25`), existing `npm run prose-lint`.

**Spec:** `docs/superpowers/specs/2026-12-29-writing-harness-design.md`, section "Revision 2 (2026-12-29): lessons from chapter-forge" (binding). The original sections still hold where R2 does not override them.

## Global Constraints

- Branch `feat/writing-harness` (already checked out). Conventional Commits, no AI attribution lines. Never stage `next-env.d.ts`.
- The harness stays language-neutral. Java values appear only in `.claude/skills/writing-voice/courses/java.md`. Check: `grep -inE 'jdk|java [0-9]|BankAccount|temurin|docker' .claude/skills/writing-voice/{SKILL,voice,examples,diagrams,glossary,course,blog,rubric}.md .claude/agents/{prose-reviewer,fact-checker}.md .claude/commands/draft-{note,lesson}.md` gives no matches. The one exception is a generic word "container" in prose.
- `SKILL.md` body ≤ 80 lines.
- New course parameters (exact names): `toolchain_fallback`, `toolchain_fallback_check`, `doc_roots`, `lesson_words`.
- Java values (verified on this machine 2026-12-29):
  - `toolchain_fallback: docker run --rm -v "$PWD":/w -w /w eclipse-temurin:25 java Main.java`
  - `toolchain_fallback_check: docker run --rm eclipse-temurin:25 java -version`. Its first line is `openjdk version "25.0.5.1" 2026-11-17 LTS`.
  - `doc_roots`: `https://docs.oracle.com/javase/specs/`, `https://openjdk.org/jeps/`, `https://docs.oracle.com/en/java/javase/25/docs/api/`
  - `lesson_words: 1500–3500`
- Toolchain order (spec R2.1): local toolchain if its version matches `version` → `toolchain_fallback` → only then `OUTPUT-UNVERIFIED`.
- Verdict contract (spec R2.2), the first two lines of each reviewer report:
  - `prose-reviewer`: `VERDICT: PASS|FAIL`, then `Rubric: n/N`.
  - `fact-checker`: `VERDICT: PASS|FAIL`, then `Runs: n/n matched`.
  - Then come findings as `- [SEV] file:line — issue → fix`.
  - The verdict is FAIL if there is any CRITICAL/HIGH/MEDIUM finding.
- Fix loop: at most **3 rounds**. In each round the drafter fixes every CRITICAL/HIGH/MEDIUM finding, runs prose-lint again, and dispatches both reviewers in parallel. The draft stays `draft: true`, and Leonard approves.
- Lesson shape order (spec R2.3, exact headings): Opening (situation → numbered objectives → key-terms table `| Term | Plain meaning | Example |` → prerequisites), body sections, `## Summary`, `## Check yourself` (each question starts `(Objective N)`), `## Answers`, `## Practice` (2–3 tasks, each with a `Hint:` line), footer. No `<details>`.
- Sources: `[n]` markers point to frontmatter `citations` (rendered by `CitationList`). There is no `## Sources` heading.

## Review Focus

1. **Docker missing or the daemon not running.** The commands and fact-checker must fall back to `OUTPUT-UNVERIFIED`, with the reason, instead of failing or inventing output. Task 3 covers this with a "toolchain unavailable" branch in both commands. Task 2 adds the same branch to fact-checker.
2. **`$PWD` mounting the wrong folder.** The fallback run must happen in the scratch folder that holds `Main.java`. Task 1's java.md note and Task 2's fact-checker steps say "cd into the scratch folder first".
3. **A fix round that makes things worse.** It might add a new HIGH finding, or loop on the same finding. Task 3: after round 3 the command stops and reports what is still open. It never loops a 4th time.
4. **Blog posts with no course file.** Task 2's fact-checker uses the language and version the post names. If the post names none, it reports that as MEDIUM. Task 3's `/draft-note` dispatches fact-checker too.
5. **Rubric items that cannot apply.** Examples: the first lesson has no earlier lesson to overlap with; a blog post has no objectives. Task 2's rubric marks each item `lesson` or `all`. An item that does not apply counts as pass, with the reason given.

---

### Task 1: Course structure (lesson shape, parameters, Java values)

**Files:**
- Modify: `.claude/skills/writing-voice/course.md` (lesson shape, parameter table, syllabus format)
- Modify: `.claude/skills/writing-voice/examples.md` (Common error pattern; toolchain order)
- Modify: `.claude/skills/writing-voice/courses/java.md` (4 new parameters; `Out of scope` column for all 24 rows)
- Modify: `.claude/skills/writing-voice/SKILL.md` (load table row for `rubric.md`; toolchain order in the output rule)

**Interfaces:**
- Produces (for Tasks 2–3), exact names:
  - Parameters `toolchain_fallback`, `toolchain_fallback_check`, `doc_roots`, `lesson_words`.
  - Headings `## Summary`, `## Check yourself`, `## Answers`, `## Practice`.
  - The question tag `(Objective N)`, the `Hint:` line, a "Common error" block, and the `Out of scope` syllabus column.

- [ ] **Step 1: Edit `course.md`.**
  - Rewrite "Lesson shape" to the R2.3 order (Global Constraints). The parts that already exist keep their rules: one target misconception in three places, the first-lesson exemptions, the `## Answers` fallback note.
  - Add the 4 parameters to the parameter table, with one-line meanings.
  - Add the `Out of scope` column to the syllabus format.
  - Add a "Length" rule: prose words only, code excluded, stay inside `lesson_words`, and split a lesson that needs more.
  - Add a "Sources" rule: `[n]` points to the n-th entry of frontmatter `citations`. Use it for every claim about language rules, versions or APIs.
- [ ] **Step 2: Edit `examples.md`.**
  - Add a `## Common error` section (0–1 per body section): the wrong line, the real message in its own block, how to read the message, the fix. The message must come from a real run. State that it is separate from the lesson's target misconception.
  - Replace the toolchain sentence with the 3-step order from Global Constraints.
- [ ] **Step 3: Edit `courses/java.md`.**
  - Add the 4 parameters with the exact values from Global Constraints.
  - Add a note: "run the fallback from the folder that holds `Main.java`; `$PWD` is mounted as `/w`".
  - Add an `Out of scope` cell to all 24 syllabus rows, naming the later lesson slug that owns each excluded topic.
- [ ] **Step 4: Edit `SKILL.md`.** Add `rubric.md` to the "Load when" table ("you review, or you run the fix loop"). Make the output rule follow the 3-step toolchain order.
- [ ] **Step 5: Verify.**
  - `grep -c '^| ' .claude/skills/writing-voice/courses/java.md`: the syllabus still has 24 data rows, each with an `Out of scope` cell.
  - Run the Global Constraints neutrality grep (no matches) and check SKILL.md body length (≤ 80).
  - Lint every new learner-facing sample: `npm run prose-lint -- <scratch.mdx>` gives no warnings.
- [ ] **Step 6: Commit** `feat(harness): richer lesson shape and toolchain fallback parameters` (stage the four files).

---

### Task 2: Rubric, fact-checker, reviewer contract

**Files:**
- Create: `.claude/skills/writing-voice/rubric.md`
- Create: `.claude/agents/fact-checker.md`
- Modify: `.claude/agents/prose-reviewer.md`

**Interfaces:**
- Consumes: Task 1 parameter and heading names.
- Produces (for Task 3):
  - Rubric ids `R1`–`R8`.
  - Agent name `fact-checker`, with `tools: Read, Grep, Glob, Bash, WebFetch` and `model: sonnet`.
  - Both reviewers' report contract (Global Constraints).
  - Each reviewer takes as input the file path, the kind (`lesson <course>` or `blog`), the round number, and the drafter's kept-warning reasons.

- [ ] **Step 1: Write `rubric.md`.**
  - A table `| Id | Applies to | Pass when |` with exactly these 8 items, in this order:
    - R1 objectives numbered 2–4 (lesson)
    - R2 every objective taught in the body and tagged by ≥ 1 `(Objective N)` question (lesson)
    - R3 all shape parts present: lesson shape for a lesson, blog shape for a blog (all)
    - R4 every output block real, with no `OUTPUT-UNVERIFIED`; fact-checker `Runs` all matched (all)
    - R5 prose-lint clean, or every kept warning justified (all)
    - R6 one target misconception taught in its three places (lesson)
    - R7 no overlap with another lesson's `Out of scope` or owned topics (lesson)
    - R8 prose word count inside `lesson_words` (lesson)
  - Add a rule: "An item that cannot apply (for example, no earlier lesson) passes, with the reason given."
  - Add a slot: `calibration: none yet — when Leonard approves a lesson, put its slug here; a changed rubric or reviewer must still PASS on it.`
- [ ] **Step 2: Write `fact-checker.md`.** It is read-only on the lesson and writes only to a scratch folder. Steps:
  - Read the course file, or for a blog post the language and version the post names.
  - Run the toolchain order. If nothing is available, every run is reported as unverified, which is a HIGH finding.
  - Extract every complete code block to its own scratch folder, cd into it, and run it.
  - Diff the real output against the lesson's block. A mismatch is CRITICAL; a Common error message that differs is CRITICAL.
  - Check every claim about language rules, versions or APIs against `doc_roots` with WebFetch. A wrong claim is CRITICAL. A claim with no `[n]` is MEDIUM. An `[n]` that points past the `citations` list is HIGH.
  - Output follows the contract, with `Runs: n/n matched`. Never edit.
- [ ] **Step 3: Edit `prose-reviewer.md`.**
  - Change the output to the contract with `Rubric: n/N`, and add a line per rubric id that says pass or fail.
  - Add checks for the new shape parts: situation, key-terms table, `(Objective N)` tags, Summary 3–6 bullets, Practice with `Hint:` lines, Common error blocks, overlap with `Out of scope`, and the word band.
  - Leave output correctness to fact-checker: prose-reviewer only checks that an output block is present.
- [ ] **Step 4: Verify.**
  - Every path, parameter, heading and rubric id named in the three files exists in Task 1's files: `grep` each name.
  - Run the neutrality grep.
- [ ] **Step 5: Commit** `feat(harness): rubric verdicts and a fact-checker that runs every example`.

---

### Task 3: Commands — parallel reviewers and fix loop

**Files:**
- Modify: `.claude/commands/draft-lesson.md`, `.claude/commands/draft-note.md`
- Modify: `CLAUDE.md` (Agents list: one line for `fact-checker`; the `/draft-*` lines mention "fix loop")

**Interfaces:**
- Consumes: Task 1 parameters and headings, and Task 2's agent names, input contract and verdict contract.

- [ ] **Step 1: Edit `draft-lesson.md`.**
  - Toolchain step: use the 3-step order. When Docker or the toolchain is unavailable, mark the output `OUTPUT-UNVERIFIED` and give the reason.
  - Drafting step: write the R2.3 shape.
  - Review step: dispatch `prose-reviewer` and `fact-checker` **in parallel** with the input contract.
  - Then the loop: if either verdict is FAIL, fix every CRITICAL/HIGH/MEDIUM finding, run prose-lint again, and dispatch both reviewers again, up to round 3. Stop at PASS/PASS or after round 3.
  - Final report: both verdict lines from each round, the round count, the findings still open, the markers, missing glossary terms, and `draft: true`.
  - Keep the neighbour-footer rule.
- [ ] **Step 2: Edit `draft-note.md`** the same way, using the blog shape and both reviewers.
- [ ] **Step 3: Edit `CLAUDE.md`.** Add one Agents line for `fact-checker`, and adjust the two command descriptions. Change nothing else.
- [ ] **Step 4: Verify.** Check each agent, file and heading the commands name with `test -e` / `grep`. Both commands contain the strings `in parallel` and `3 rounds`. Run the neutrality grep.
- [ ] **Step 5: Commit** `feat(harness): run both reviewers in parallel with a three-round fix loop`.

---

### Task 4: Validation — redraft the first lesson

**Files:**
- Replace (uncommitted dry-run file): `content/notes/java-first-program.mdx`

- [ ] **Step 1: Delete the old uncommitted dry-run lesson.** Then follow `/draft-lesson java` exactly. The controller runs the reviewer dispatches and the loop, because subagents cannot spawn agents.
  - Expected: the Docker fallback path is used.
  - The lesson has every R2.3 part and 0 `OUTPUT-UNVERIFIED` markers.
  - The final round reports fact-checker `VERDICT: PASS` with `Runs: n/n matched` and prose-reviewer `VERDICT: PASS` with `Rubric: 8/8`. If round 3 still fails, the open findings are reported.
- [ ] **Step 2: Run `npm run content`.** Expected: pass.
- [ ] **Step 3: Visual check.**
  - Set `draft: false` locally, rebuild the content, and open `/notes/java-first-program` on the running dev server.
  - Record a GIF in light and dark mode.
  - Revert to `draft: true` and rebuild.
- [ ] **Step 4: Whole-branch review** of the Revision 2 diff (opus), one fix wave, then `npm run verify`.
