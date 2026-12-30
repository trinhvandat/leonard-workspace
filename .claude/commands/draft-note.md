---
description: Draft a blog post in the garden's writing voice, lint it, run prose-reviewer and fact-checker in parallel, fix their findings in at most 3 rounds, then stop with draft true.
argument-hint: "<title or topic>"
---

Draft a new blog post from: **$ARGUMENTS**

A blog post is one `.mdx` file at `content/notes/<slug>.mdx`. Follow the `writing-voice` skill for every sentence and the `content-model` skill for the frontmatter. Work through the steps in order, and stop at the end with the report. Never publish: the draft keeps `draft: true`.

## 1. Read the rules

Read these files, in this order, before you write anything:

1. `.claude/skills/writing-voice/SKILL.md`
2. `.claude/skills/writing-voice/voice.md`
3. `.claude/skills/writing-voice/glossary.md`
4. `.claude/skills/writing-voice/blog.md`
5. `.claude/skills/writing-voice/examples.md`, when the post has code.
6. `.claude/skills/writing-voice/diagrams.md`, when a concept has runtime state (values change, references, aliasing, recursion, calls).
7. `.claude/skills/writing-voice/rubric.md`, because steps 7 and 8 run the review and the fix loop.

Decide the post's one type (explanation or how-to) as `blog.md` says, before the first line.

## 2. Scaffold the file

Follow the `/new-note` rules (`.claude/commands/new-note.md`):

- If `$ARGUMENTS` is a topic, not a title, write a short title for it first.
- Derive a kebab-case `slug` from the title. The file is `content/notes/<slug>.mdx`.
- **If `content/notes/<slug>.mdx` already exists, stop and report it.** Do not change that file.
- Frontmatter: `title`, `slug`, `maturity: seedling`, `planted` and `tended` set to today's date, `confidence: low`, `citations` when the post makes a claim that needs a source (step 4), `draft: true`. For `topics`, reuse the existing topic tags that fit (look at the other notes in `content/notes/`). If none fits, leave `topics: []` and say so in the report.

## 3. Pick the toolchain

Do this before you write any output block, when the post has a runnable example: a block whose fence names a programming language. Shell commands, config files, data and plain `text` blocks are never run, and they need no output block. Decide the language and the version that the post names. Then use the first step in this order that works (`blog.md` "Code and real output"), and read both output streams of every check (`2>&1`):

1. **Local:** check the local toolchain of that language and its version. When the version matches the one the post names, the path is `local`.
2. **Fallback:** when the local toolchain is missing or its version differs, look for a course file in `.claude/skills/writing-voice/courses/` with the same `language`. When one exists, run its `toolchain_fallback_check`, and compare its version with the version the post names. When they match, the path is `fallback`: run each example with that course file's `toolchain_fallback`, and read its notes on how to read the output.
3. **None:** when neither step works (no local toolchain at that version, no course file for the language, the fallback tool is not installed, does not start or does not answer, or the check prints a different version), the path is `none`. Write down what failed in steps 1 and 2: that is the reason in every `OUTPUT-UNVERIFIED` marker.

Note the path, each check command and the first line of its version output: the hand-off in step 7 and the report need them. A post with no runnable example has no path: say so. Never install a toolchain, and never change the code to fit a different version.

## 4. Write the draft

- Write the post in the shape that `blog.md` gives: one type only, first person, a lead of 1–2 sentences before the first heading, one concrete thing followed through, the reason before the mechanism, and advanced level for examples and diagrams.
- Name the language and the version in the text whenever the post has a runnable example.
- Define every technical term at its first use, with the term from `glossary.md`. Do not edit `glossary.md`. Note each general term that it lacks for the report.
- Put a `[n]` marker on every claim about a language rule, a version or an API, and list its URL as the n-th entry of `citations` (`blog.md` "Sources"). The URL is a page of the language's official docs for that version (the `doc_roots` of a course file with the same `language`, when one exists), and it is the page that states the claim. Write no `## Sources` heading. When you cannot find a claim in those docs, leave the claim out, and note it for the report.
- For a diagram, use only the components in `diagrams.md`. When none fits, insert `{/* NEEDS-DIAGRAM(<kind>, #24): <what it must show> */}` at that spot. Never draw ASCII art or raw SVG.
- When the post needs a piece that does not exist yet (a `[[wiki-link]]` target, or a how-to that an explanation points to), do not write it inside this post. Note it for the report.

## 5. Run the code

- **Path `local` or `fallback`:** run every complete runnable example with that path's command, in a scratch folder outside the repo, one folder per example. `cd` into the example's own folder first, because a fallback may read the current folder. Paste the real output in its own block, right after the code.
- **Path `none`:** write the output you expect from reading the code. Put `{/* OUTPUT-UNVERIFIED: <reason> */}` directly above each output block, with the reason from step 3. Leave out every Common error (`examples.md` "Common error"): its message must come from a real run.

Never present guessed output, versions, error messages or timings as real.

## 6. Lint, fix, lint again

```bash
npm run prose-lint -- content/notes/<slug>.mdx
```

- The lint only warns and always exits 0, so read its output. If it prints `prose-lint: cannot read <path>`, the file was not linted: fix the path and run it again.
- Fix every countable warning in the prose. Then run the lint again.
- If a warning stays on purpose, note the line and the reason for the hand-off.

## 7. Review: both reviewers in parallel

**If this session cannot dispatch agents** (for example, you run as a subagent yourself), stop here. Do not review the draft yourself. Go to step 9, and report that both reviews were not run and must be run separately, by `prose-reviewer` and `fact-checker`, as round 1.

Otherwise, dispatch `prose-reviewer` and `fact-checker` **in parallel**: both agent calls in one message. Give each agent the same inputs, as their "Inputs" sections define them:

1. the file path, `content/notes/<slug>.mdx`, and nothing else to review;
2. the kind, `blog`, and the post type (explanation or how-to);
3. the round number: 1 in the first round;
4. the kept-warning reasons and known gaps: the toolchain path from step 3 (`local`, `fallback` or `none`, with the language and version, each check command and the first line of its output), or that the post has no runnable example; each `OUTPUT-UNVERIFIED` block with its line and reason; each lint warning that stays, with its line and reason; each claim left out for lack of a source; each rule that you could not meet, with its line and reason; and, from round 2 on, each `repeated` finding (step 8).

Never review your own draft in this context. When both reports are back, read the first two lines of each:

- `prose-reviewer`: `VERDICT: PASS|FAIL`, then `Rubric: n/8` (the `lesson` items pass as not applicable).
- `fact-checker`: `VERDICT: PASS|FAIL`, then `Runs: m/t matched`.

The draft passes only when **both** verdicts are `PASS`. A report that does not start with its two verdict lines counts as `FAIL`: quote it in the report as it came back.

## 8. Fix loop: at most 3 rounds

One round is: both reviews (step 7), then, when a verdict is `FAIL`, one pass of fixes. The loop runs 3 rounds at most:

- **Both verdicts `PASS`:** stop the loop, and go to step 9.
- **A verdict is `FAIL` in round 3:** stop the loop, and go to step 9 with the findings still open. Never start a 4th round.
- **A verdict is `FAIL` in round 1 or 2:**
  1. Fix every CRITICAL, HIGH and MEDIUM finding from both reports, in the new file only. LOW findings do not fail a verdict: fix them only when the fix is plain, and list the rest in the report. Every fix keeps all the rules of steps 4–6 and `draft: true`.
  2. When a finding gives the real output to paste, run that example yourself with the path from step 3, and paste the output of your own run.
  3. A finding that you cannot fix (for example, an `OUTPUT-UNVERIFIED` block when the path is `none`) stays: hand it on as a known gap, with its reason.
  4. A finding that comes back in a later round with the same rule and the same quoted words from the draft is `repeated`. Compare the quoted words, not the line number, because line numbers move after a fix. Do not try a different workaround for a `repeated` finding: leave it, hand it on as a known gap, and list it as `repeated` in the report.
  5. **A fix pass that changes nothing:** when you changed nothing in the file, because every open CRITICAL, HIGH and MEDIUM finding is a known gap or `repeated`, stop the loop and go to step 9. A new review of the same revision gives the same verdicts, so do not dispatch the reviewers again.
  6. Run step 6 again: lint, fix, lint again.
  7. Dispatch both reviewers again, in parallel, as in step 7, with the next round number and the updated known gaps.

## 9. Stop and report

Stop here. Report:

- the draft path, the post type (explanation or how-to), and that `draft: true` stays;
- the toolchain path used (`local`, `fallback` or `none`), the language and version, each check command and the first line of its version output, and whether the output is real or unverified (or that the post has no runnable example);
- the lint stats line (average sentence length and Flesch) from the last run, and each warning that stays, with its reason;
- for each round: the round number and both verdict lines of each reviewer (`VERDICT` with `Rubric: n/8`, and `VERDICT` with `Runs: m/t matched`); then the number of rounds run and why the loop stopped (both `PASS`, round 3, or a fix pass that changed nothing), or that the reviews were not run (step 7);
- the findings still open after the last round, as the agents returned them, with each `repeated` finding marked, and the LOW findings that you did not fix;
- every `OUTPUT-UNVERIFIED` block, with its line and reason (there should be none; each one must be run before the post is published);
- every `NEEDS-DIAGRAM` marker, with its line, kind and what it must show;
- every general term that `glossary.md` lacks, each claim left out for lack of a source, and every missing piece that the post links to or needs.

Never set `draft: false`. Leonard approves and publishes.
