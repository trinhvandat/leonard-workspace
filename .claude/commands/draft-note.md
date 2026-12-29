---
description: Draft a blog post in the garden's writing voice, lint it, hand it to prose-reviewer, then stop with draft true.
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

Decide the post's one type (explanation or how-to) as `blog.md` says, before the first line.

## 2. Scaffold the file

Follow the `/new-note` rules (`.claude/commands/new-note.md`):

- If `$ARGUMENTS` is a topic, not a title, write a short title for it first.
- Derive a kebab-case `slug` from the title. The file is `content/notes/<slug>.mdx`.
- **If `content/notes/<slug>.mdx` already exists, stop and report it.** Do not change that file.
- Frontmatter: `title`, `slug`, `maturity: seedling`, `planted` and `tended` set to today's date, `confidence: low`, `draft: true`. For `topics`, reuse the existing topic tags that fit (look at the other notes in `content/notes/`). If none fits, leave `topics: []` and say so in the report.

## 3. Write the draft

- Before you write any output block, check the local toolchain and its version (step 4), so you know whether each output block is real or `OUTPUT-UNVERIFIED`.
- Write the post in the shape that `blog.md` gives: first person, a lead of 1–2 sentences before the first heading, one concrete thing followed through, the reason before the mechanism, and advanced level for examples and diagrams.
- Define every technical term at its first use, with the term from `glossary.md`. Do not edit `glossary.md`. Note each general term that it lacks for the report.
- For a diagram, use only the components in `diagrams.md`. When none fits, insert `{/* NEEDS-DIAGRAM(<kind>, #24): <what it must show> */}` at that spot. Never draw ASCII art or raw SVG.
- When the post needs a piece that does not exist yet (a `[[wiki-link]]` target, or a how-to that an explanation points to), do not write it inside this post. Note it for the report.

## 4. Run the code

- Name the language and the version in the text when the code, the output or an error message depends on them.
- Run every complete example with the local toolchain, in a scratch folder outside the repo, and paste its real output in its own block, right after the code.
- If the language or the version is unclear, or the local toolchain is missing or has a different version, write the output you expect from reading the code. Put `{/* OUTPUT-UNVERIFIED: <reason> */}` directly above that output block. Never present guessed output, versions, error messages or timings as real.

## 5. Lint, fix, lint again

```bash
npm run prose-lint -- content/notes/<slug>.mdx
```

- The lint only warns and always exits 0, so read its output. If it prints `prose-lint: cannot read <path>`, the file was not linted: fix the path and run it again.
- Fix every countable warning in the prose. Then run the lint again.
- If a warning stays on purpose, note the line and the reason for the report.

## 6. Hand off to prose-reviewer

Dispatch the `prose-reviewer` agent on `content/notes/<slug>.mdx`, and give it: the post type (a blog post, explanation or how-to); the local toolchain result (so it expects the `OUTPUT-UNVERIFIED` markers); each lint warning that stays, with its line and reason; and each rule that you could not meet, with its line and reason. Never review your own draft in this context. Do not fix its findings in this run: they go into the report.

## 7. Stop and report

Stop here. Report:

- the draft path, the post type (explanation or how-to), and that `draft: true` stays;
- the lint stats line (average sentence length and Flesch) from the last run, and each warning that stays, with its reason;
- the `prose-reviewer` findings, as the agent returned them;
- every `OUTPUT-UNVERIFIED` block, with its line and reason (each one must be run before the post is published);
- every `NEEDS-DIAGRAM` marker, with its line, kind and what it must show;
- every general term that `glossary.md` lacks, and every missing piece that the post links to or needs.

Never set `draft: false`. Leonard publishes.
