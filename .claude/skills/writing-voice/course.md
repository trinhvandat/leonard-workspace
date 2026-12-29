# Course — lesson shape, levels and chaining lessons

Load this file, together with the course file `courses/<course>.md`, when you write or edit a course lesson. This file is language-neutral. Everything specific to one course (language, version, run command, running example, terms, misconceptions and the lesson order) lives in the course file. Never put a language or a version into this file.

A course lesson is a Diátaxis **tutorial**: it leads the reader to a working result, one step at a time. Show the destination first, stay concrete, give one way to do each thing (no alternatives), keep explanation short, and make sure every step works when the reader runs it. Explanation and how-to belong in blog posts (`blog.md`); link to them instead of mixing them in.

## Lesson shape

Every lesson has these six parts, in this order:

1. **Frontmatter:** per the `content-model` skill. `topics` include the course's `topic` parameter plus concept topics. New lessons start as `draft: true`, `maturity: seedling`. The `title` and `slug` come from the lesson's syllabus entry in the course file.
2. **Opening:** 2–4 objectives as "You will be able to…" with an observable verb (write, predict, trace, fix), and the prerequisites from the syllabus entry as `[[wiki-links]]`.
3. **Body:** concept sections, each following the rules in `examples.md`. Cover the concepts that the syllabus entry lists, in that order, with one `##` section for each main concept (small related concepts can share a section). The lesson's target misconception gets the "wrong, then right" sequence.
4. **`## Check yourself`:** 3–5 questions (predict-the-output, spot-the-bug, short explain). At least one question revisits a concept from 2 or more lessons back in the syllabus, when the syllabus has 2 or more lessons before this one.
5. **`## Answers`:** a separate section below `## Check yourself`, numbered to match the questions. Each answer gives the answer and one sentence that says why. Code output in an answer follows the same real-output rule as the body. This section is a fallback until [issue #24](https://github.com/trinhvandat/leonard-workspace/issues/24) adds a hidden-answer component. Until that component exists, never hide answers another way (no HTML `<details>`, no invented component).
6. **Footer:** `Previous: [[<previous-slug>]]` and `Next: [[<next-slug>]]`, each only when that lesson file exists (see "Chaining lessons"). When neither file exists, the footer is empty: write nothing, not even a heading.

The frontmatter of a new lesson:

```yaml
---
title: '<title from the syllabus entry>'
slug: <slug from the syllabus entry>
maturity: seedling
topics: [<course topic>, <concept topic>]
planted: 'YYYY-MM-DD'
tended: 'YYYY-MM-DD'
confidence: low
draft: true
---
```

Use today's date for `planted` and `tended`. A concept topic is a short kebab-case name of the lesson's main concept. Reuse an existing topic tag when one fits.

An opening, as a model (replace the verbs and the concept):

```mdx
You will be able to:

- predict the output of a loop that adds numbers.
- fix a loop that skips the first item.
- write a loop that counts the items in a list.

Before this lesson, read [[<prerequisite-slug>]].
```

When the syllabus entry's prerequisites are `none`, write one sentence that says the lesson needs no earlier lesson, and name any tool that the reader must install first.

## Levels

Each syllabus entry has a level. The level decides how much help a lesson gives, because guidance that helps a beginner gets in the way of an advanced reader (the expertise-reversal effect, Kalyuga).

| Level | Examples | Diagrams | Tasks |
|---|---|---|---|
| Beginner | full worked examples, subgoal labels, output always shown, a misconception callout | every state change | predict, modify |
| Intermediate | faded examples (some lines blanked), Parsons-style reorder tasks | only new runtime ideas | modify, make |
| Advanced | problem first, reader reasons, one concise example; no subgoal comments | rarely | trade-off tables, design questions |

What the cells mean:

- **Faded example:** the worked example again, with 1–3 lines replaced by a comment such as `// TODO: add the price to the total`. The reader writes the missing lines.
- **Parsons-style reorder task:** the lines of a correct solution in a shuffled order. The reader puts them in the right order. Give the lines as a numbered list in a code block, and the right order in `## Answers`.
- **Misconception callout:** a Markdown blockquote (`>`), which renders as a callout card. It starts with `**Common mistake:**` and states the wrong belief and the truth in 1–2 sentences.
- **Problem first:** state the problem and let the reader think before the code. Then show one short example, without subgoal labels.
- **Predict / modify / make:** the task types from PRIMM. Predict means "say what the code prints before you run it". Modify means "change one feature of the worked example". Make means "write new code for a similar problem".
- **Diagrams:** follow `diagrams.md`. "Every state change" means a diagram (or a `NEEDS-DIAGRAM` marker) for each change of runtime state that the lesson teaches.
- The voice rules do not change with the level. An advanced lesson still uses plain English for a B1–B2 reader, defines every new term, and spells out each acronym at its first use in the lesson, even when an earlier lesson defined it.

## Misconceptions

The course file lists the common misconceptions of its language by level (`## Misconceptions by level`). Each syllabus entry names one of them as the lesson's target. Use the list like this:

- **One target per lesson:** the one that the syllabus entry names. Do not pick a different one, and do not add a second one.
- **Teach the target in three places:** a predict-first question that a reader with the misconception gets wrong; the "wrong, then right" sequence from `examples.md`; and one spot-the-bug question in `## Check yourself`. At beginner level, add a misconception callout as well.
- **Use the list, not your own guess.** Teachers predict badly which mistakes learners make most, so the list comes from research on real learner errors. If you notice another mistake while you draft, mention it in one sentence at most, and report it in your draft report. Do not edit the course file.
- **Show the real result.** The wrong version's output or error follows the same real-output rule as any other output (`SKILL.md` rule 7): from a real run, or marked `OUTPUT-UNVERIFIED`.

## Chaining lessons

The course file's `## Syllabus` is the only source for lesson order and level. Slugs carry no numbers, so the order can change without breaking a link or a slug.

- A lesson's **neighbours** are the syllabus entries directly before and after it. Do not skip over a neighbour that has no file yet.
- The footer is the last part of the lesson. Each link sits on its own line, with a blank line between them, so the lines do not join into one paragraph:

  ```mdx
  Previous: [[<previous-slug>]]

  Next: [[<next-slug>]]
  ```

- Write a `Previous:` line only when the previous lesson's `.mdx` file exists, and a `Next:` line only when the next lesson's file exists. The first lesson has no `Previous:` line; the last lesson has no `Next:` line.
- **The neighbour-edit rule:** when you add a lesson, update each neighbour that already exists. In the previous lesson, add or replace its one `Next:` line so it points to the new lesson. In the next lesson, add or replace its one `Previous:` line. These two footer lines are the only edits you make outside the new file. Do not change anything else in a neighbour, and do not edit the course file or its syllabus.
- The reviewer reviews only the new file.
- A link to a lesson that is still `draft: true` shows as plain text on the public site, until that lesson is published. Publish lessons in syllabus order.

## Course file format

Each course is one file, `courses/<course>.md`. A new course is one new file and needs no change to this file or to any other harness file. The course file has a parameter block at the top, then three sections.

The parameter block holds these 7 parameters, by name:

| Parameter | What it holds |
|---|---|
| `language` | the language; also the code-fence language |
| `version` | the version that every example must run on. Leonard picks it and edits it |
| `toolchain_check` | the command that prints the local version of the toolchain |
| `run` | the command that runs one example file |
| `runnable` | what a complete example looks like in this language and version |
| `topic` | the topic tag that every lesson of the course shares |
| `running_example` | the domain that grows across the lessons |

Below the parameters:

- **`## Terms`:** course-specific glossary entries, in the same `| Use | Not | Short definition |` form as `glossary.md`. They add to the general terms. A course term may also say which of two general terms its language uses.
- **`## Misconceptions by level`:** the misconceptions for this language, grouped as beginner, intermediate and advanced. Each one says what the learner believes, what is true, and which lesson targets it.
- **`## Syllabus`:** the single source for lesson order and level. Entries are in teaching order: all beginner entries first, then intermediate, then advanced. Each entry has: slug, title, level, the concept(s) it adds, prerequisites (as syllabus slugs), the misconception it targets, and what it adds to the running example.

Slug rules for syllabus entries:

- kebab-case, with no numbers, so the order can change without changing a slug;
- start with the course file's name and a hyphen (`<course>-`), so two courses never share a slug;
- different from every existing note slug in `content/notes/`.

Leonard owns the course file. A drafting command reads it and never edits it. If the syllabus needs a change, say so in the draft report.
