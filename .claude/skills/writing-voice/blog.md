# Blog — the shape of a blog post

Load this file when you write or edit a blog post. A blog post uses the same voice as a course lesson (`voice.md`, `glossary.md`), so the garden reads as one author. Only the shape, the person and the level differ. This file is language-neutral, and a blog post has no course file of its own.

## Pick one type

A blog post is one Diátaxis type, never two. Decide the type before you write the first line.

- **Explanation (why):** helps the reader understand a design, a trade-off or a decision. It gives reasons and context. It may compare options. It does not walk the reader through steps.
- **How-to (a goal):** helps a reader who already knows the basics reach one goal. It is a numbered list of steps in the imperative, with the result of each step. It does not teach the basics, and it keeps the "why" to one sentence per step.

Never mix the two in one post. When a how-to needs a longer "why", or an explanation needs steps, link to another post or lesson with a `[[wiki-link]]`. If that piece does not exist yet, say so in your draft report. Do not write it inside this post.

A blog post is never a tutorial. Step-by-step teaching for a learner belongs in a course lesson (`course.md`).

## Opening

- **First person ("I").** Open with what I do or what I saw: a concrete action, a problem I met, or a decision I made.
- **A lead of 1–2 sentences** says what the reader will get from the post. Put it in the first paragraph, before the first heading.
- Follow one concrete thing through the whole post (one request, one file, one bug). A blog post has no running example, so this one thing does that job.
- Give the reason before the mechanism: say why the thing exists or why I chose it, then how it works.

## Level

- For examples and diagrams, treat every blog post as **advanced** (the level table in `course.md`): problem first, one concise example, no subgoal labels, and diagrams only when they show runtime state that the code hides.
- The voice does not change. The reader is still a programming learner with B1–B2 English. Keep the sentence and word rules, and define every technical term at its first use in the post.
- **Spell out each acronym at its first use in each post**, even when an earlier post defined it.
- When the post needs a fact that the reader may not know, link to a course lesson or another post with a `[[wiki-link]]` instead of teaching it in place.

## Code and real output

A blog post has no course file of its own, so the post itself carries what a course file would hold:

- **Name the language and the version in the text whenever the post has a runnable example.** For example: "The examples use <language> <version>." A post whose code is only shell, config or data blocks needs no language or version.
- **Run every complete example** with the local toolchain for the language that the post names, and paste its real output in its own block, right after the code. Only a block in a programming language counts as an example: shell, config and data blocks are never run. The rules in `examples.md` apply, except the level rules above.
- **When the local toolchain is missing** or has a different version from the one the post names, you may use the `toolchain_fallback` of a course file in `courses/` with the same `language`, if one exists. Use it only when its `toolchain_fallback_check` prints the version that the post names.
- **When you cannot run an example** (neither toolchain works), write the output you expect from reading the code. Put `{/* OUTPUT-UNVERIFIED: <reason> */}` directly above that output block, and list every unverified block in your draft report, so it is run before publishing.
- **Never present guessed output as real.** That rule covers error messages, versions and timings, too.

## Sources

- **Which claims need a source:** every claim about a language rule (what compiles, what an operator does), a version (in which version a feature became final) or an API (what a library method returns). Put a marker `[n]` at the end of that claim, before the full stop.
- **What `[n]` points to:** the n-th URL in the frontmatter `citations` list, counting from 1. The page renders that list under "Citations", so write no `## Sources` heading and no list of sources in the body.
- **Which URLs:** a page of the language's official specification, reference or API docs for the version that the post names (the `doc_roots` of a course file with the same `language`, when one exists). Use the page that states the claim, not the start page, and never a blog or a Q&A site. List each URL once, and reuse its number for a second claim.
- **No source, no claim:** when you cannot find a claim in those docs, leave the claim out, or say only what the example shows. Report the claim in your draft report.
- What an example prints needs no marker. The real output block is the evidence.

## Reference voice

`content/notes/how-the-garden-ships.mdx` is the model for **stance and structure only**: it opens with what I do, follows one concrete path at a time through the post (first one request, then one new version), and gives the reason before the mechanism. Do not copy its sentences. The note predates these rules, so it breaks the contraction rules (`don't`, `doesn't`, `can't`, `they're`, `I'd`), and one heading uses an idiom ("caught me out").

Use this sample paragraph as the model for the sentence voice. It follows every rule in `voice.md` and passes prose-lint. It is a model, not text to paste:

> I keep every note in this garden as one file. When I add a file, the build reads its frontmatter (the block of data at the top of the file) and checks every field. I chose this design because a missing field should stop the build, not hide a broken page. So when a build fails, I read the error message first, because it names the file and the field.
