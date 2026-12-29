# Voice — English for B1–B2 readers

The reader is a programming learner whose English is CEFR B1–B2. At B1 a reader follows "straightforward factual texts" and "clearly written, straightforward instructions". At B2 they read on their own but "may experience some difficulty with low-frequency idioms" (CEFR Companion Volume). Every rule below serves that reader.

The word lists (banned words, allowed contractions, phrasal verbs and idioms, vague-start verbs) live in one data file: [`src/lib/prose-lint/wordlists.ts`](../../../src/lib/prose-lint/wordlists.ts). prose-lint reads that file, and this page points to it, so the rules and the lint cannot disagree. Do not copy the lists into a skill file. When you need the full current list, read that file. When this page and that file disagree, the file is right.

## Countable rules (checked by prose-lint)

prose-lint checks these rules outside code blocks, frontmatter and MDX component tags. Run `npm run prose-lint -- <file>`. It only warns and always exits 0.

- **Sentence length:** average 15–20 words; warn above 25 words.
  Why: comprehension is about 90% at an average of 14 words and under 10% at 43 words. GOV.UK splits sentences above 25 words.
- **Paragraph length:** warn above 6 sentences or 150 words.
  Why: ASD-STE100 sets 6 sentences, and the Federal Plain Language Guidelines set 150 words.
- **Banned fillers and abbreviations:** `just`, `simply`, `easy`/`easily`, `obviously`, `e.g.`, `i.e.`, `etc.`
  Why: the fillers add nothing and sound condescending when the reader is stuck. Write "for example" and "that is" in full. Instead of `etc.`, name the items.
- **Contractions use an allow-list:** `it's`, `you're`, `you'll`, `let's`, `I'm`, `we're`, `I'll`. Every other contraction is a warning, including all negatives (`don't`, `can't`, `isn't`, `won't`: write `do not`, `cannot`), all `'d` and `'ve` forms (`I'd`, `should've`), and any noun + verb contraction.
  Why: non-native readers misread negative contractions as the opposite (GOV.UK, UK Home Office). The lint cannot tell a possessive (`the method's name`) from a noun + "is", so it flags only a short list of `'s` forms. The reviewer catches the rest.
- **Sentence starts with a bare `This`/`It` followed by a verb** (`This means…`): warn. `This method…` is fine.
  Why: the reader must guess what "this" or "it" points to. Name the thing.
- **Common phrasal verbs and idioms** from a starter list (`find out`, `carry out`, `come up with`, `out of the box`, `piece of cake`, …): warn with the plain replacement.
  Why: a phrasal verb means something different from its two words, and B2 readers struggle with idioms. Standard technical phrases such as "set up" and "log in" are fine.
- **Flesch Reading Ease** is reported as information (target 60–80), never a warning on its own.
  Why: the formula is built for native readers. Treat it as a smoke alarm, not a gate.

## Judgment rules (checked by prose-reviewer)

The lint cannot count these rules. The `prose-reviewer` agent checks them, so follow them while you write.

- **General words stay at Oxford 3000 level (B2 and below):** `use` not `utilize`, `start` not `commence`, `help` not `facilitate`, `buy` not `purchase`.
- **One idea per sentence; at most 2 clauses joined by and/or/but.** A third clause starts a new sentence.
- **Active voice and simple present by default; imperative for steps.** The passive is fine when the actor does not matter: "The file is saved."
- **Keep `that`/`which` and articles; do not drop them.** Write "Select each file that you want to compile", not "Select each file you want to compile".
- **No more than 2 nouns stacked before a noun.** Unpack longer stacks with "of", "for" or "about".
- **`because`, not `as`/`since`, for reasons.** "As" and "since" also mean time, so the reader has to guess.
- **No humor, sarcasm, cultural references, or negative questions.** Jokes and cultural references do not translate, and a negative question makes the reader work out the answer backwards.
- **Every technical term is defined at first use in each piece:** "An **object** (a value that holds data and methods)…". Acronyms are spelled out at first use per lesson. Use the definition from `glossary.md` or the course file; see `glossary.md` for terms that a later lesson teaches.
- **One term per concept, as listed in `glossary.md`.** Keep the same spelling and capitals every time. Use code format only for literal identifiers (`Object` the class vs. "object" the concept).

## Person and stance

- **Blog posts:** first person ("I"). `how-the-garden-ships.mdx` is the model for **stance and structure only**: open with what I do or saw, follow one concrete thing through, give the reason before the mechanism. That note predates these rules and breaks some of them (`don't`, `can't`, `I'd`), so do not copy its sentences. `blog.md` gives a short sample paragraph that follows the rules.
- **Course lessons:** address the learner as "you"; "we" only while building the running example together.
- **In both:** speak to the reader as a capable adult who is new to the topic. Explain, do not praise or cheer. Never write that something is easy.

## Before / after

Each pair shows one rule. Every "after" sample passes prose-lint and follows the judgment rules. Use the pairs as models, not as text to paste.

### A pronoun with no clear noun

- Before: "Call `close()` on the stream after the reader finishes. It releases the file."
- After: "Call `close()` on the stream after the reader finishes. The `close()` call releases the file."
- Why: "It" could mean the stream, the reader or the call. Repeat the noun.

### A stack of nouns

- Before: "Check the database connection pool timeout error message."
- After: "Check the error message about the timeout in the database connection pool."
- Why: six nouns in a row hide which word is the main one. Keep at most 2 nouns before a noun.

### An -ing phrase as the subject

- Before: "Installing the dependencies is required before running the tests."
- After: "You must install the dependencies before you run the tests."
- Why: an -ing phrase hides who does the action. A finite verb with a subject says it.

### A negative question

- Before: "Isn't it better not to skip the null check?"
- After: "Always check whether the value is null."
- Why: the reader has to undo two negatives to find the advice. State the advice directly.

### A phrasal verb

- Before: "Run the tests to find out which part broke."
- After: "Run the tests to learn which part broke."
- Why: "find out" does not mean "find" plus "out". A single plain verb is easier to look up and to translate.

### A filler word

- Before: "Just add the flag and the build simply works."
- After: "Add the flag. The build now passes."
- Why: "just" and "simply" add no meaning, and they make a stuck reader feel slow.

### A negative contraction

- Before: "You can't call a method on a value that doesn't exist."
- After: "You cannot call a method on a value that does not exist."
- Why: a reader can miss the short "n't" and read the opposite meaning.

### "Since" for a reason

- Before: "Since the list is empty, the loop never runs."
- After: "The loop never runs because the list is empty."
- Why: "since" can also mean "from that time". "Because" has one meaning.

### A bare "This" at the start

- Before: "This means the program stops at the first error."
- After: "The early return means that the program stops at the first error."
- Why: "This" could point to anything in the last paragraph. Name the thing it points to.

### A long sentence with many clauses

- Before: "The function reads the file, and it skips empty lines, and then it counts the other lines, but it stops at the first line that starts with `#`, so the count can be lower than the number of lines in the file."
- After: "The function reads the file and skips empty lines. Then it counts the other lines. The function stops at the first line that starts with `#`, so the count can be lower than the number of lines in the file."
- Why: one idea per sentence, and at most 2 clauses joined by and/or/but.

### A term with no definition

- Before: "Pass the callback to the timer."
- After: "Pass the **callback** (a function that another function calls later) to the timer."
- Why: the reader meets the word for the first time here. Define it in place, so the reader does not need a dictionary.
