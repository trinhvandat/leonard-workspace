# Rubric — the pass/fail items of a review

Load this file when you review a blog post or a course lesson, or when you run the fix loop. `prose-reviewer` scores every item and prints the `Rubric: n/N` line. `fact-checker` runs the code and checks the claims, and its `Runs: n/n matched` line is the second half of R4. This file is language-neutral: the values it names (`lesson_words`, `doc_roots`) come from the course file.

## Items

| Id | Applies to | Pass when |
|---|---|---|
| R1 | lesson | The objectives are numbered, and there are 2–4 of them. |
| R2 | lesson | Every objective is taught in the body and tagged by ≥ 1 `(Objective N)` question. |
| R3 | all | All shape parts are present: the lesson shape for a lesson, the blog shape for a blog post. |
| R4 | all | Every output block is real, with no `OUTPUT-UNVERIFIED` marker, and the fact-checker `Runs` line shows that all runs matched. |
| R5 | all | prose-lint is clean, or every kept warning is justified. |
| R6 | lesson | The one target misconception is taught in its three places. |
| R7 | lesson | The lesson does not overlap with another lesson's `Out of scope` or owned topics. |
| R8 | lesson | The prose word count is inside the course's `lesson_words` band. |

## How to score

- Each item passes or fails. There is no half pass.
- An item that cannot apply (for example, no earlier lesson) passes, with the reason given.
- A blog post has no course file, so each `lesson` item cannot apply to it. Each one passes with the reason `not applicable: blog post`. So N is always 8, and every report has eight rubric lines.
- A failed item is a finding at MEDIUM or higher, so a failed item always makes the verdict FAIL. The reviewer's severity list gives the exact level.
- Print one line per item, in id order, after the two verdict lines: `R1 PASS — <reason>` or `R1 FAIL — <reason>`. A reason is one short sentence with the evidence: a count, a line number or the words that fail.
- `Rubric: n/N` counts the items that pass.

## How to check each item

- **R1:** under `You will be able to:` in the opening, count the items of the numbered list. A bullet list, or fewer than 2 or more than 4 items, fails. Each objective starts with an observable verb (write, predict, trace, fix); a vague verb such as "understand" or "know about" fails.
- **R2:** for each objective, name the body section and the lines that teach it. Then build the map from the `(Objective N)` tags in `## Check yourself` to the objectives. The item fails when an objective has no section, an objective has no question, a question has no tag, or a tag names an objective that does not exist.
- **R3:** for a lesson, check the eight parts of "Lesson shape" in `course.md`, in order, with the exact headings: the frontmatter; the opening (situation, numbered objectives, the `| Term | Plain meaning | Example |` table, prerequisites); the body sections; `## Summary`; `## Check yourself`; `## Answers`; `## Practice`; the footer. A missing part or a part out of order fails. A `<details>` element or a `## Sources` heading fails too. For a blog post, check the shape in `blog.md`: one type only, first person, a lead of 1–2 sentences before the first heading, one concrete thing followed through, the reason before the mechanism, and `draft: true`.
- **R4:** two halves, and both must hold. First half (prose-reviewer): an output block follows each complete example in the body and each code answer (`examples.md`) in `## Answers`, and the file has no `OUTPUT-UNVERIFIED` marker. Second half (fact-checker): every run matched, so its line reads `Runs: n/n matched` with the same number on both sides. prose-reviewer scores R4 on the first half, because the two reviewers run in parallel. The piece passes the review only when both verdicts are PASS. A piece with no code passes R4, with the reason given.
- **R5:** run `npm run prose-lint -- <file>`. The item passes when the lint prints no warnings, or when the drafter gave a reason for each warning that stays and the reason holds.
- **R6:** the lesson's target misconception is the one that its syllabus entry names. Find its three places (`course.md` "Misconceptions"): a predict-first question that a reader with the misconception gets wrong; the "wrong, then right" sequence (`examples.md`); and one spot-the-bug question in `## Check yourself`. A missing place, or a different misconception, fails.
- **R7:** read the lesson's syllabus entry. The item fails when the lesson teaches a topic that its `Out of scope` cell gives to another lesson, or a concept that another syllabus entry lists as its own. One sentence that names a topic and points to the lesson that owns it ("A later lesson explains …") is not teaching. In a course with only one lesson, the item cannot apply: it passes with that reason.
- **R8:** count the prose words with the command below, and compare the number with the course's `lesson_words` band. A number outside the band fails. A lesson that is too long needs a split, not a cut part (`course.md` "Length").

## Word count

This is the one count of prose words for R8. Use it, not another counter:

```bash
awk 'NR == 1 && /^---$/ { fm = 1; next }
fm { if (/^---$/) fm = 0; next }
/^[[:space:]]*```/ { code = !code; next }
code { next }
tag { if (/>[[:space:]]*$/) tag = 0; next }
/^[[:space:]]*<\/?[A-Za-z]/ { if (!/>[[:space:]]*$/) tag = 1; next }
/^[[:space:]]*\{\/\*/ { next }
/^[[:space:]]*\|[-:| ]+\|[[:space:]]*$/ { next }
{ gsub(/\|/, " "); print }' <file> | wc -w
```

It leaves out the frontmatter, the fenced code and output blocks, the MDX component tags (also the ones over several lines), the MDX comments and the table divider rows. It counts the words in headings, lists and table cells. Report the number in the R8 line.

## Calibration

calibration: none yet — when Leonard approves a lesson, put its slug here; a changed rubric or reviewer must still PASS on it.

When the slot names a lesson, every change to this file, `prose-reviewer.md` or `fact-checker.md` is checked on that lesson: run both reviewers on it, and both must print `VERDICT: PASS`. If one of them prints FAIL, fix the change, not the approved lesson.
