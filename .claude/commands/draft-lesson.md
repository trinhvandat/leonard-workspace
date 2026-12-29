---
description: Draft the next course lesson from a course file's syllabus, lint it, hand it to prose-reviewer, then stop with draft true.
argument-hint: "<course> [slug]"
---

Draft a course lesson from: **$ARGUMENTS**

The first argument is the course name: the course file is `.claude/skills/writing-voice/courses/<course>.md`. The optional second argument is the slug of one syllabus entry. A lesson is one `.mdx` file at `content/notes/<slug>.mdx` (the same flat folder as every other note).

Follow the `writing-voice` skill for every sentence and the `content-model` skill for the frontmatter. Work through the steps in order, and stop at the end with the report. Never publish: the draft keeps `draft: true`.

## 1. Read the rules

Read these files, in this order, before you write anything:

1. `.claude/skills/writing-voice/SKILL.md`
2. `.claude/skills/writing-voice/voice.md`
3. `.claude/skills/writing-voice/glossary.md`
4. `.claude/skills/writing-voice/course.md`
5. `.claude/skills/writing-voice/courses/<course>.md`. **If it does not exist, stop** and report the course files that do exist in `.claude/skills/writing-voice/courses/`.
6. `.claude/skills/writing-voice/examples.md`, when the lesson has code.
7. `.claude/skills/writing-voice/diagrams.md`, when a concept has runtime state (values change, references, aliasing, recursion, calls).

## 2. Pick the syllabus entry

The course file's `## Syllabus` is the only source for lesson order and level. A syllabus entry has no file yet when `content/notes/<slug>.mdx` does not exist.

- **With a slug:** use that syllabus entry. If the slug is not in the syllabus, stop and report it. If `content/notes/<slug>.mdx` already exists, stop and report it. Do not change that file.
- **With no slug:** walk the syllabus from the top and take the first entry whose `content/notes/<slug>.mdx` does not exist. If every entry has a file, stop and report that the course is complete.

From the entry, take the title, level, concepts, prerequisites, target misconception (and its row in `## Misconceptions by level`) and running-example step.

Find the entry's neighbours: the syllabus entries directly before and after it. Check whether each neighbour's `content/notes/<neighbour-slug>.mdx` exists. When the previous lesson exists, read it, so the running example continues from its last state.

## 3. Scaffold the file

Create `content/notes/<slug>.mdx` with the frontmatter from `course.md`: `title` and `slug` from the syllabus entry, `maturity: seedling`, `topics` with the course's `topic` parameter plus a concept topic (reuse an existing tag when one fits), `planted` and `tended` set to today's date, `confidence: low`, `draft: true`.

## 4. Write the draft

- Before you write any output block, run step 5.1 (`toolchain_check` against `version`). Its result decides whether each output block is pasted from a real run or written as expected output with `OUTPUT-UNVERIFIED` above it.
- Write the six parts of the lesson shape in `course.md`, in order: frontmatter, opening, body, `## Check yourself`, `## Answers`, footer.
- Give the help that the entry's level asks for, per the level table in `course.md`.
- Teach the target misconception in the three places that `course.md` names (and add the misconception callout at beginner level). Do not pick a different one or add a second one.
- Grow the running example by the entry's step, and mark each new line `// NEW`.
- Write each example in the course's `runnable` form and fence it with the course's `language`.
- Define every term at its first use, with the terms from `glossary.md` and the course file's `## Terms`. Do not edit `glossary.md`. Note each general term that it lacks for the report.
- For a diagram, use only the components in `diagrams.md`. When none fits, insert `{/* NEEDS-DIAGRAM(<kind>, #24): <what it must show> */}` at that spot. Never draw ASCII art or raw SVG.
- Footer: write `Previous: [[<previous-slug>]]` only when the previous lesson's file exists, and `Next: [[<next-slug>]]` only when the next lesson's file exists. Each link sits on its own line, with a blank line between them.

## 5. Run the code

1. Run the course's `toolchain_check` command, and compare the version it prints with the course's `version` parameter. Read the course file's notes on how to read that output.
2. **If the versions match:** run every complete example with the course's `run` command, in a scratch folder outside the repo, and paste its real output in its own block, right after the code. Run a fragment inside the full earlier file that it names. The wrong version in "wrong, then right" and every output in `## Answers` follow the same rule.
3. **If the toolchain is missing or the versions differ:** write the output you expect from reading the code. Put `{/* OUTPUT-UNVERIFIED: <reason> */}` directly above each output block, and say so in the report. Do not change the code to fit a different version.

Never present guessed output, versions, error messages or timings as real.

## 6. Update the neighbours' footers

These two footer lines are the only edits outside the new file:

- If the previous lesson's file exists, add or replace its one `Next:` line so it reads `Next: [[<slug>]]`.
- If the next lesson's file exists, add or replace its one `Previous:` line so it reads `Previous: [[<slug>]]`.

Keep the footer format from `course.md`. Change nothing else in a neighbour, and leave its `draft` value as it is. Never edit the course file, its syllabus or `glossary.md`. If the syllabus needs a change, say so in the report.

## 7. Lint, fix, lint again

```bash
npm run prose-lint -- content/notes/<slug>.mdx
```

- The lint only warns and always exits 0, so read its output. If it prints `prose-lint: cannot read <path>`, the file was not linted: fix the path and run it again.
- Fix every countable warning in the prose of the new file. Then run the lint again.
- If a warning stays on purpose, note the line and the reason for the report.

## 8. Hand off to prose-reviewer

Dispatch the `prose-reviewer` agent on the new file only, `content/notes/<slug>.mdx`, and give it: the course name; the `toolchain_check` result (so it expects the `OUTPUT-UNVERIFIED` markers); each lint warning that stays, with its line and reason; and each rule that you could not meet, with its line and reason. Never review your own draft in this context. Do not fix its findings in this run: they go into the report.

## 9. Stop and report

Stop here. Report:

- the draft path, the syllabus entry (slug, title, level) and that `draft: true` stays;
- the `toolchain_check` result compared with `version`, and whether the output is real or unverified;
- the neighbour files whose footer line you changed, and the line you wrote in each;
- the lint stats line (average sentence length and Flesch) from the last run, and each warning that stays, with its reason;
- the `prose-reviewer` findings, as the agent returned them;
- every `OUTPUT-UNVERIFIED` block, with its line and reason (each one must be run before the lesson is published);
- every `NEEDS-DIAGRAM` marker, with its line, kind and what it must show;
- every general term that `glossary.md` lacks, any other learner mistake you noticed, and any change the syllabus needs.

Never set `draft: false`. Leonard publishes lessons in syllabus order.
