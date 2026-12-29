---
name: writing-voice
description: The writing voice for Leonard's Garden — plain English for B1–B2 programming learners, plus the rules for code examples, diagrams and terms. Read before drafting, editing or reviewing any note, blog post or course lesson (including /draft-note and /draft-lesson), and before changing the prose of an existing note.
---

# Writing voice — plain English for programming learners

Every blog post and course lesson in the garden uses this one voice, so the garden reads as one author. This file holds the core rules. The details live in the files listed under "Load when". Load only the files the piece needs.

## The reader

- A programming learner. In a course lesson, assume the reader knows only the earlier lessons.
- English is not their first language. Most readers are Vietnamese, and their English is CEFR B1–B2. They read clear, factual text well. Idioms, rare words and long sentences stop them.
- They read to learn. Respect them: short sentences are a means, not the goal. Never talk down to the reader, and never make the text so flat that it loses meaning.

## The rules that matter most

1. **Short sentences.** Average 15–20 words, never more than 25. One idea per sentence.
2. **Plain words.** Use general words at Oxford 3000 level (`use`, not `utilize`). No fillers, no idioms, and no phrasal verbs from the lint's list.
3. **Few contractions.** Use only the allow-list in `voice.md`. Write every negative in full: `do not`, `cannot`, `is not`.
4. **Define every term at first use**, and use one term per concept, as `glossary.md` lists it.
5. **Name the subject.** Use active voice and the simple present. Use the imperative for steps. Do not start a sentence with a bare "This is…" or "It means…".
6. **Show, then explain.** Frame the concept in one sentence, show a worked example, then explain it by pointing back to its lines.
7. **Never present guessed output as real.** Run the code and paste its real output. Use the local toolchain when its version matches; otherwise use the course's `toolchain_fallback` when its version matches (the order is in `examples.md`). Only when neither works, write the output you expect from reading the code, put `{/* OUTPUT-UNVERIFIED: <reason> */}` directly above that output block, and list every unverified block in your draft report so it is run before publishing.
8. **Never draw ASCII or SVG diagrams.** Use a design-system component, or leave a `NEEDS-DIAGRAM` marker.

## Person

- **Blog post:** first person ("I").
- **Course lesson:** "you" for the learner; "we" only while you build the running example together.

## Load when

| File | Load when |
|---|---|
| `voice.md` | always |
| `glossary.md` | always |
| `examples.md` | the piece has code |
| `diagrams.md` | a concept has runtime state (values change, references, aliasing, recursion, calls) |
| `course.md` + `courses/<course>.md` | you write or edit a course lesson |
| `blog.md` | you write or edit a blog post |
| `rubric.md` | you review, or you run the fix loop |

`courses/<course>.md` holds everything specific to one course: language, version, run commands (local and fallback), runnable form, documentation roots, lesson length, topic tag, running example, terms, misconceptions and the syllabus. The other files stay language-neutral. Never put a language or a version into them.

## Check with the lint

Run the lint on the draft, fix the countable warnings, then run it again:

```bash
npm run prose-lint -- content/notes/<slug>.mdx
```

- The lint only warns and always exits 0, so read its output; the exit code tells you nothing.
- It checks the countable rules only. Flesch Reading Ease is information, not a warning.
- A clean lint is not approval. The `prose-reviewer` agent checks the judgment rules in a separate pass. Never review your own draft in the same context.

## Never

- Never present guessed output, versions or error messages as real.
- Never draw ASCII art or raw SVG. Use the components in `diagrams.md`.
- Never publish a draft. New pieces keep `draft: true` and `maturity: seedling`.
