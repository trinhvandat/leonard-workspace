# Course — lesson shape, levels and chaining lessons

Load this file, together with the course file `courses/<course>.md`, when you write or edit a course lesson. This file is language-neutral. Everything specific to one course (language, version, run commands, documentation roots, lesson length, running example, terms, misconceptions and the lesson order) lives in the course file. Never put a language or a version into this file.

A course lesson is a Diátaxis **tutorial**: it leads the reader to a working result, one step at a time. Show the destination first, stay concrete, give one way to do each thing (no alternatives), keep explanation short, and make sure every step works when the reader runs it. Explanation and how-to belong in blog posts (`blog.md`); link to them instead of mixing them in.

## Lesson shape

Every lesson has these eight parts, in this order:

1. **Frontmatter:** per the `content-model` skill. `topics` include the course's `topic` parameter plus concept topics. New lessons start as `draft: true`, `maturity: seedling`. The `title` and `slug` come from the lesson's syllabus entry in the course file. `citations` lists the sources that the `[n]` markers point to (see "Sources").
2. **Opening:** four parts before the first `##` heading, in this order (see "The opening"):
   1. a situation of 2–3 sentences from the running example;
   2. 2–4 numbered objectives;
   3. a key-terms table;
   4. the prerequisites.
3. **Body:** concept sections. Cover the concepts that the syllabus entry lists, in that order, with one `##` section for each main concept (small related concepts can share a section). Each section follows the order in `examples.md`: concept framing, worked example, explanation, an optional Common error, then the practice task. Teach every objective in the body. Do not teach a topic that the entry's `Out of scope` cell names: the lesson named there owns it. The lesson's target misconception gets the "wrong, then right" sequence.
4. **`## Summary`:** 3–6 bullets. Each bullet states one point from the body in one sentence. A bullet adds no new fact, term or code.
5. **`## Check yourself`:** 3–5 numbered questions (predict-the-output, spot-the-bug, short explain). Each question starts with `(Objective N)`, where N is the number of the objective that the question checks. Every objective has at least one question. At least one question revisits a concept from 2 or more lessons back in the syllabus, when the syllabus has 2 or more lessons before this one. That question still tags one objective of this lesson.
6. **`## Answers`:** a separate section below `## Check yourself`, numbered to match the questions. Each answer gives the answer and one sentence that says why. Code output in an answer follows the same real-output rule as the body. This section is a fallback until [issue #24](https://github.com/trinhvandat/leonard-workspace/issues/24) adds a hidden-answer component. Until that component exists, never hide answers another way (no HTML `<details>`, no invented component).
7. **`## Practice`:** 2–3 numbered tasks, from easy to harder, with task types from the level table (see "Levels"). Each task has a `Hint:` line: a paragraph inside the task's list item that starts with `Hint:` and gives one step toward the solution, not the solution. A practice task has no entry in `## Answers`, because the reader checks it by running their own code. So a task with one fixed answer, such as a Parsons-style reorder task, goes in `## Check yourself` instead. A `## Practice` task differs from the practice task at the end of each body section (`examples.md`). A section task changes one feature of that section's worked example. A `## Practice` task combines two or more concepts of the lesson, so it never repeats a section task. A section task needs no `Hint:` line, because the worked example right above it shows the way. Like a `## Practice` task, a section task has no entry in `## Answers`. No `<details>` and no quiz component: those wait for issue #24.
8. **Footer:** `Previous: [[<previous-slug>]]` and `Next: [[<next-slug>]]`, each only when that lesson file exists (see "Chaining lessons"). When neither file exists, the footer is empty: write nothing, not even a heading.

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
citations:
  - '<URL of source [1], under one of the course doc_roots>'
  - '<URL of source [2]>'
draft: true
---
```

Use today's date for `planted` and `tended`. A concept topic is a short kebab-case name of the lesson's main concept. Reuse an existing topic tag when one fits. Leave out `citations` only when the lesson makes no claim that needs a source.

### The opening

- **Situation:** 2–3 sentences about one moment in the running example that the lesson changes. Show the destination: say what the reader will build or fix. In the first lesson of a course, the situation introduces the running example. Do not open with a definition.
- **Objectives:** the line `You will be able to:`, then a numbered list of 2–4 objectives. Each one starts with an observable verb (write, predict, trace, fix). The numbers are the `N` in the `(Objective N)` tags.
- **Key-terms table:** the line `Key terms:`, then a table with the columns `| Term | Plain meaning | Example |` and 3–8 rows. Take the terms from `glossary.md` and the course file's `## Terms`, and put the term's short definition from there in the `Plain meaning` cell. Never write a different definition. The `Example` cell holds a short piece of code or a short phrase from this lesson. The table is a preview, not the first use: still bold and define each term at its first use in the body (`glossary.md`).
- **Prerequisites:** the prerequisites from the syllabus entry as `[[wiki-links]]`.

An opening, as a model (replace the situation, the verbs, the terms and the concept):

```mdx
A shop keeps the prices of one order in a list. We want the program to add the prices and print the total. The first version prints a total that is too small, and you will see why.

You will be able to:

1. predict the output of a loop that adds numbers.
2. fix a loop that skips the first item.
3. write a loop that counts the items in a list.

Key terms:

| Term | Plain meaning | Example |
|---|---|---|
| loop | code that runs the same steps again while a condition is true | `for (int i = 0; i < prices.length; i++)` |
| condition | an expression that is true or false and decides what runs next | `i < prices.length` |
| variable | a name that holds a value | `totalPrice` |

Before this lesson, read [[<prerequisite-slug>]].
```

When the syllabus entry's prerequisites are `none`, write one sentence that says the lesson needs no earlier lesson, and name any tool that the reader must install first. Spell out the tool's acronym and point to the section that defines it; like the key-terms table, this sentence is a preview, not the first use.

### The closing parts

A model of the closing parts (replace the content; keep the headings, the tags and the `Hint:` lines):

```mdx
## Summary

- A loop runs the same steps again while its condition is true.
- The first index of a list is 0, so a loop that adds every price starts at 0.
- A variable such as `totalPrice` keeps the running total between the passes of the loop.

## Check yourself

1. (Objective 1) The list holds the prices 10, 20 and 30. What total does the loop compute?
2. (Objective 2) A loop starts at index 1. Which price does the total leave out?
3. (Objective 3) Which variable must the loop change to count the items?

## Answers

1. The total is 60. The loop adds all three prices, from index 0 to index 2.
2. The first price. Index 0 holds the first price, and the loop never reads index 0.
3. A counter variable, such as `count`. The loop adds 1 to `count` once for each item.

## Practice

1. Write a loop that adds only the prices above 100, and print that total.

   Hint: put the line that adds a price to the total inside an `if` that compares the price with 100.

2. Write a program that prints both the total and the number of the prices above 100. Use one loop for both.

   Hint: keep two variables, a total and a counter, and change both of them inside the same `if`.
```

## Length

- Count the words of prose only. Leave out the frontmatter, code blocks, output blocks and MDX component tags.
- The lesson's prose stays inside the course's `lesson_words` band.
- A lesson that needs more words than the band allows teaches too much for one lesson. Do not cut a part of the lesson shape to fit. Propose a split into two lessons in your draft report. Do not edit the course file.

## Sources

- **Which claims need a source:** every claim about a language rule (what compiles, what an operator does), a version (in which version a feature became final) or an API (what a library method returns). Put a marker `[n]` at the end of that claim, before the full stop: "The compiler checks the whole file before any line runs [1]."
- **What `[n]` points to:** the n-th URL in the frontmatter `citations` list, counting from 1. The page renders that list with the same numbers under "Citations" (the `CitationList` component), so write no `## Sources` heading and no list of sources in the body.
- **Which URLs:** a page under one of the course's `doc_roots`, as close to the claim as possible (the page that states the rule, not the start page). List each URL once. When a second claim uses the same page, reuse its number.
- **No source, no claim:** when you cannot find a claim in those docs, leave the claim out, or say only what the example shows. Report the claim in your draft report.
- What an example prints needs no marker. The real output block is the evidence.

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

- **One target per lesson:** the one that the syllabus entry names. Do not pick a different one, and do not add a second one. A Common error (`examples.md`) is not a second target: it shows a message from the compiler or the runtime, not a wrong belief.
- **Teach the target in three places:** a predict-first question that a reader with the misconception gets wrong; the "wrong, then right" sequence from `examples.md`; and one spot-the-bug question in `## Check yourself`. At beginner level, add a misconception callout as well. Like every question, the spot-the-bug question starts with `(Objective N)`, so one objective covers the target misconception.
- **Use the list, not your own guess.** Teachers predict badly which mistakes learners make most, so the list comes from research on real learner errors. If you notice another mistake while you draft, mention it in one sentence at most, and report it in your draft report. Do not edit the course file.
- **Show the real result.** The wrong version's output or error follows the same real-output rule as any other output (`SKILL.md` rule 7): from a real run, or marked `OUTPUT-UNVERIFIED`.

## Chaining lessons

The course file's `## Syllabus` is the only source for lesson order and level. Slugs carry no numbers, so the order can change without breaking a link or a slug. The syllabus order is all stage tables read top to bottom.

- A lesson's **neighbours** are the syllabus entries directly before and after it, across stage headings when the syllabus groups entries into stages. Do not skip over a neighbour that has no file yet.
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

Each course is one file, `courses/<course>.md`. A new course is one new file and needs no change to this file or to any other harness file. The course file has a parameter block at the top, then three sections, and an optional fourth.

The parameter block holds these 11 parameters, by name:

| Parameter | What it holds |
|---|---|
| `language` | the language; also the code-fence language |
| `version` | the version that every example must run on. Leonard picks it and edits it |
| `toolchain_check` | the command that prints the local version of the toolchain |
| `run` | the command that runs one example file |
| `toolchain_fallback` | the command that runs one example file when the local toolchain is missing or its version differs from `version`, for example in a container that holds the right version |
| `toolchain_fallback_check` | the command that prints the version that `toolchain_fallback` runs; compare it with `version` |
| `runnable` | what a complete example looks like in this language and version |
| `topic` | the topic tag that every lesson of the course shares |
| `running_example` | the domain that grows across the lessons |
| `doc_roots` | the official documentation roots that the sources of a lesson come from (see "Sources") |
| `lesson_words` | the band of prose words for one lesson, with code left out (see "Length") |

Below the parameters:

- **`## Terms`:** course-specific glossary entries, in the same `| Use | Not | Short definition |` form as `glossary.md`. They add to the general terms. A course term may also say which of two general terms its language uses. A short definition is one phrase that fits inside brackets at first use; a usage note goes in the `Not` column, never in the definition.
- **`## Misconceptions by level`:** the misconceptions for this language, grouped as beginner, intermediate and advanced. Each one says what the learner believes, what is true, and which lesson targets it.
- **`## Syllabus`:** the single source for lesson order and level. The entries are in teaching order. A course file may group them under `### Stage N — <name>` headings, numbered from 1, where each stage may follow an outside curriculum that the course file names. The level belongs to each entry; it controls the help a lesson gives, not its place, so the levels need not rise from stage to stage. Each entry has: slug, title, level, the concept(s) it adds, what is out of scope, prerequisites (as syllabus slugs), the misconception it targets, and what it adds to the running example. The `Out of scope` cell names the topics that this lesson must not teach, because another lesson owns them. Each topic is followed by the slug of the lesson that owns it in brackets, or by "(not in this course)" when no lesson owns it.
- **`## Run forms` (optional):** named run commands for the lessons that cannot run with `run`. Each form is a `### <name>` heading, then the line ``Lessons: `<slug>`, …``, then its exact `setup` (optional), `run`, `fallback` and `teardown` (optional) commands. A form writes these commands in one `yaml` block with the keys `setup`, `run`, `fallback` and `teardown`; a value of more than one line is a YAML `|` block. A lesson is in at most one form. A lesson in no form uses `run` / `toolchain_fallback`. A form may state that its lessons feed fixed standard input from the lesson's `Input` block: a `text` block, below a plain line `Input:`, that comes right after the code and right before the output block. The form names the file that the block is saved in, byte for byte, in the example's own folder, and its commands read standard input from that file. That block is data, never a command: no part of it goes into a command line. The form also says what an example with no `Input` block reads (for example, empty standard input). A form may name a file-path comment: a comment on the first line of a code block that gives the path at which the block is saved. Consecutive code blocks that each start with that comment, with no other block between them, form one example.

`npm run syllabus-lint` checks these rules.

Slug rules for syllabus entries:

- kebab-case, with no numbers, so the order can change without changing a slug;
- start with the course file's name and a hyphen (`<course>-`), so two courses never share a slug;
- different from every existing note slug in `content/notes/`.

Leonard owns the course file. A drafting command reads it and never edits it. If the syllabus needs a change, say so in the draft report.
