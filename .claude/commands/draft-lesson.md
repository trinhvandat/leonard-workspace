---
description: Draft the next course lesson from a course file's syllabus, lint it, run prose-reviewer and fact-checker in parallel, fix their findings in at most 3 rounds, then stop with draft true.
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
8. `.claude/skills/writing-voice/rubric.md`, because steps 9 and 10 run the review and the fix loop.

## 2. Pick the syllabus entry

The course file's `## Syllabus` is the only source for lesson order and level. A syllabus entry has no file yet when `content/notes/<slug>.mdx` does not exist.

- **With a slug:** use that syllabus entry. If the slug is not in the syllabus, stop and report it. If `content/notes/<slug>.mdx` already exists, stop and report it. Do not change that file.
- **With no slug:** walk the syllabus from the top — every stage table, in order, top to bottom, when the course file groups the syllabus into stages — and take the first entry whose `content/notes/<slug>.mdx` does not exist. If every entry has a file, stop and report that the course is complete.

From the entry, take the title, level, stage (when the course file has stages), concepts, out of scope, prerequisites, target misconception (and its row in `## Misconceptions by level`) and running-example step.

Find the entry's neighbours: the syllabus entries directly before and after it, across stage headings when the syllabus groups entries into stages. Check whether each neighbour's `content/notes/<neighbour-slug>.mdx` exists. When the previous lesson exists, read it, so the running example continues from its last state.

## 3. Scaffold the file

Create `content/notes/<slug>.mdx` with the frontmatter template from `course.md` "Lesson shape": `title` and `slug` from the syllabus entry, `maturity: seedling`, `topics` with the course's `topic` parameter plus a concept topic (reuse an existing tag when one fits), `planted` and `tended` set to today's date, `confidence: low`, `citations` (the URLs that the `[n]` markers point to, filled in step 5), `draft: true`. Leave out `citations` only when the lesson makes no claim that needs a source.

## 4. Pick the toolchain

Do this before you write any output block. Use the first step in this order that works (`examples.md` "Runnable code and real output"). Read both output streams of every check (`2>&1`), and read the course file's notes on how to read the output.

Read the course file's `## Run forms`, when it has one. When the entry's slug is in a form, that form's commands replace `run` and `toolchain_fallback` for this lesson: note the form's name now, for the hand-off in step 9 and the report (step 11).

1. **Local:** run the course's `toolchain_check`, and compare the version it prints with `version`. When they match, the path is `local`: run each example with `run` (the form's `run`, when the entry is in a form).
2. **Fallback:** when the local toolchain is missing or its version differs, run `toolchain_fallback_check`, and compare its version with `version`. When they match, the path is `fallback`: run each example with `toolchain_fallback` (the form's `fallback`, when the entry is in a form). The first fallback run may download the image or tool that the command names, so it takes longer.
3. **None:** when neither step works (the command is missing, the fallback tool is not installed, does not start or does not answer, or the check prints a different version), the path is `none`. Write down what failed in steps 1 and 2: that is the reason in every `OUTPUT-UNVERIFIED` marker.

When the entry is in a form that has a `setup`, run the `setup` once, from the scratch root (one folder outside the repo, made once for this lesson, with one sub-folder per example), before the first example (step 6), and the `teardown`, if any, once from the scratch root, after the last example — also when `setup`, `run` or `fallback` fails. Give `setup` its own time limit of at least 5 minutes, because it can pull an image and wait for it to answer; the per-run time limit (step 6) applies to `run`/`fallback`. **If the form's `setup` fails,** run the `teardown` anyway, and treat the path as `none` for this lesson: the setup's failure is the reason in every `OUTPUT-UNVERIFIED` marker.

Note the path, the form's name (if any), each check command and the first line of its version output: the hand-off in step 9 and the report need them. Never install a toolchain, never use a version other than `version`, and never change the code to fit a different version.

## 5. Write the draft

Write the eight parts of the lesson shape in `course.md`, in this order, with these exact headings:

1. Frontmatter (step 3).
2. The opening, before the first `##` heading: a situation of 2–3 sentences from the running example; the line `You will be able to:` and 2–4 numbered objectives with observable verbs; the line `Key terms:` and a table `| Term | Plain meaning | Example |` with 3–8 rows from `glossary.md` and the course file's `## Terms`; the prerequisites as `[[wiki-links]]` (or one sentence that says the lesson needs none).
3. The body: one `##` section per main concept, in syllabus order. Each section has concept framing, then a worked example, then an explanation, then an optional **Common error** (0–1 per section, never in the section with "wrong, then right"), then the section's practice task.
4. `## Summary`: 3–6 bullets, with no new fact, term or code.
5. `## Check yourself`: 3–5 numbered questions, each starting `(Objective N)`, and every objective tagged at least once.
6. `## Answers`, numbered to match.
7. `## Practice`: 2–3 numbered tasks, from easy to harder, each with a `Hint:` line.
8. The footer.

Write no `<details>` element, no quiz component and no `## Sources` heading. Also:

- Teach every objective in the body. Do not teach a topic that the entry's `Out of scope` cell gives to another lesson.
- Give the help that the entry's level asks for, per the level table in `course.md`.
- Teach the target misconception in the three places that `course.md` names (and add the misconception callout at beginner level). Do not pick a different one or add a second one.
- Grow the running example by the entry's step, and mark each new line `// NEW`.
- Write each example in the course's `runnable` form and fence it with the course's `language`.
- Define every term at its first use in the text, with the terms from `glossary.md` and the course file's `## Terms`. The key-terms table and the prerequisites sentence are a preview: they do not count as the first use. Do not edit `glossary.md`. Note each general term that it lacks for the report.
- Put a `[n]` marker on every claim about a language rule, a version or an API, and list its URL (a page under the course's `doc_roots`) as the n-th entry of `citations` (`course.md` "Sources"). When you cannot find a claim in those docs, leave the claim out, and note it for the report.
- Keep the prose inside the course's `lesson_words` band, counted with the command in `rubric.md` "Word count". When the lesson needs more, do not cut a part: propose a split in the report.
- For a diagram, use only the components in `diagrams.md`. When none fits, insert `{/* NEEDS-DIAGRAM(<kind>, #24): <what it must show> */}` at that spot. Never draw ASCII art or raw SVG.
- Footer: write `Previous: [[<previous-slug>]]` only when the previous lesson's file exists, and `Next: [[<next-slug>]]` only when the next lesson's file exists. Each link sits on its own line, with a blank line between them.

## 6. Run the code

- **Path `local` or `fallback`:** run every complete example with that path's command, inside the scratch root (step 4), one sub-folder per example. `cd` into the example's own folder first, because the fallback reads the current folder. Give each `run`/`fallback` a time limit of 2 minutes: this is the per-run time limit that step 4 names. A run that hits it does not finish: fix the example, because a lesson example must stop on its own. Paste the real output in its own block, right after the code. Run a fragment inside the full earlier file that it names. The wrong version in "wrong, then right", the wrong code of each Common error and every output in `## Answers` follow the same rule.
- **An entry in a run form:** use that form's `setup` (if any), `run` or `fallback` (whichever the path from step 4 picks) and `teardown` (if any), never `run` / `toolchain_fallback`. Show the reader exactly the form's commands. Run `setup` once from the scratch root, before the first example, and `teardown` once from the scratch root, after the last one (step 4). Before each example's `run`/`fallback`, copy every file that `setup` wrote into the scratch root into that example's own folder; `run`/`fallback` still run inside the example's folder. **Several files in one example:** in any form whose course file names a file-path comment, start each code block of the example with that comment. Consecutive code blocks that each start with it, with no other block between them, form one example: its folder is `line-<n>` inside the scratch root, where `<n>` is the line of the first block's opening fence; each block is saved at its path inside that folder; and its output block (or its `Input` block, then its output block) follows the last one. **Standard input:** for a form that feeds standard input, write the input as a `text` block right after the code and right before the output block, with a plain line `Input:` right above it, so the reader sees what the program reads. Save that block, byte for byte, in the example's folder under the file name that the form gives, and let the form's commands read it: it is data, never a command, and no part of it goes into a command line. An example with no `Input` block reads what the form says (for example, empty standard input). Say in the report that the form feeds the `Input` block as standard input.
- **Path `none`:** write the output you expect from reading the code. Put `{/* OUTPUT-UNVERIFIED: <reason> */}` directly above each output block, with the reason from step 4, and say so in the report. Leave out every Common error (`examples.md` "Common error"): its message must come from a real run.
- **Output that varies between runs** (timing, thread order, the current time, a hash code): paste one real run, put `{/* OUTPUT-VARIES: <what varies> */}` directly above the block (`examples.md`), and say in the text that the reader's own run will differ. Name what varies in the marker (for example, for thread order, `{/* OUTPUT-VARIES: the order of the lines */}`), because the name decides whether the lines may swap order or only differ in shape. Use this marker only for a line that truly varies, never in place of a run.

Never present guessed output, versions, error messages or timings as real.

## 7. Update the neighbours' footers

These two footer lines are the only edits outside the new file:

- If the previous lesson's file exists, add or replace its one `Next:` line so it reads `Next: [[<slug>]]`.
- If the next lesson's file exists, add or replace its one `Previous:` line so it reads `Previous: [[<slug>]]`.

Keep the footer format from `course.md`. Change nothing else in a neighbour, and leave its `draft` value as it is. Never edit the course file, its syllabus or `glossary.md`. If the syllabus needs a change, say so in the report.

## 8. Lint, fix, lint again

```bash
npm run prose-lint -- content/notes/<slug>.mdx
```

- The lint only warns and always exits 0, so read its output. If it prints `prose-lint: cannot read <path>`, the file was not linted: fix the path and run it again.
- Fix every countable warning in the prose of the new file. Then run the lint again.
- If a warning stays on purpose, note the line and the reason for the hand-off.

## 9. Review: both reviewers in parallel

**If this session cannot dispatch agents** (for example, you run as a subagent yourself), stop here. Do not review the draft yourself. Go to step 11, and report that both reviews were not run and must be run separately, by `prose-reviewer` and `fact-checker`, as round 1.

Otherwise, dispatch `prose-reviewer` and `fact-checker` **in parallel**: both agent calls in one message. Give each agent the same inputs, as their "Inputs" sections define them:

1. the file path, `content/notes/<slug>.mdx`, and nothing else to review;
2. the kind, `lesson <course>`;
3. the round number: 1 in the first round;
4. the kept-warning reasons and known gaps: the toolchain path from step 4 (`local`, `fallback` or `none`, with each check command and the first line of its output); each `OUTPUT-UNVERIFIED` block with its line and reason; each lint warning that stays, with its line and reason; each claim left out for lack of a source; each rule that you could not meet, with its line and reason; and, from round 2 on, each `repeated` finding (step 10).

Never review your own draft in this context. When both reports are back, read the first two lines of each:

- `prose-reviewer`: `VERDICT: PASS|FAIL`, then `Rubric: n/8`.
- `fact-checker`: `VERDICT: PASS|FAIL`, then `Runs: m/t matched`.

The draft passes only when **both** verdicts are `PASS`. A report that does not start with its two verdict lines counts as `FAIL`: quote it in the report as it came back.

## 10. Fix loop: at most 3 rounds

One round is: both reviews (step 9), then, when a verdict is `FAIL`, one pass of fixes. The loop runs 3 rounds at most:

- **Both verdicts `PASS`:** stop the loop, and go to step 11.
- **A verdict is `FAIL` in round 3:** stop the loop, and go to step 11 with the findings still open. Never start a 4th round.
- **A verdict is `FAIL` in round 1 or 2:**
  1. Fix every CRITICAL, HIGH and MEDIUM finding from both reports, in the new file only. LOW findings do not fail a verdict: fix them only when the fix is plain, and list the rest in the report. Every fix keeps all the rules of steps 5–7, `draft: true` and the neighbour-edit rule.
  2. When a finding gives the real output to paste, run that example yourself with the path from step 4, and paste the output of your own run.
  3. A finding that you cannot fix (for example, an `OUTPUT-UNVERIFIED` block when the path is `none`) stays: hand it on as a known gap, with its reason.
  4. A finding that comes back in a later round with the same rule and the same quoted words from the draft is `repeated`. Compare the quoted words, not the line number, because line numbers move after a fix. Do not try a different workaround for a `repeated` finding: leave it, hand it on as a known gap, and list it as `repeated` in the report.
  5. **A fix pass that changes nothing:** when you changed nothing in the file, because every open CRITICAL, HIGH and MEDIUM finding is a known gap or `repeated`, stop the loop and go to step 11. A new review of the same revision gives the same verdicts, so do not dispatch the reviewers again.
  6. Run step 8 again: lint, fix, lint again.
  7. Dispatch both reviewers again, in parallel, as in step 9, with the next round number and the updated known gaps.

## 11. Stop and report

Stop here. Report:

- the draft path, the syllabus entry (slug, title, level) and that `draft: true` stays;
- the toolchain path used (`local`, `fallback` or `none`), each check command and the first line of its version output, compared with `version`, and whether the output is real or unverified;
- the run form's name, when the entry was in one, and whether its `setup` ran (and, if it failed, that the path was treated as `none` for this lesson);
- the neighbour files whose footer line you changed, and the line you wrote in each;
- the lint stats line (average sentence length and Flesch) from the last run, each warning that stays with its reason, and the prose word count against `lesson_words`;
- for each round: the round number and both verdict lines of each reviewer (`VERDICT` with `Rubric: n/8`, and `VERDICT` with `Runs: m/t matched`); then the number of rounds run and why the loop stopped (both `PASS`, round 3, or a fix pass that changed nothing), or that the reviews were not run (step 9);
- the findings still open after the last round, as the agents returned them, with each `repeated` finding marked, and the LOW findings that you did not fix;
- every `OUTPUT-UNVERIFIED` block, with its line and reason (there should be none; each one must be run before the lesson is published);
- every `NEEDS-DIAGRAM` marker, with its line, kind and what it must show;
- every general term that `glossary.md` lacks, each claim left out for lack of a source, any other learner mistake you noticed, any split that the length needs, and any change the syllabus needs.

Never set `draft: false`. Leonard approves and publishes lessons, in syllabus order.
