# Java Course in Oracle Stages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restructure the Java course file into the 9 Oracle-trail stages (51 lessons, Java 25), and teach the harness (`course.md`, `examples.md`, `/draft-lesson`, `fact-checker`) about stages, named run forms and output that varies between runs.

**Architecture:** Mostly Markdown harness files change. One new piece of code: `syllabus-lint`, a small TypeScript checker (same layout as `src/lib/prose-lint/`). It makes the syllabus invariants deterministic: prerequisites come earlier, owners exist, one misconception per lesson, run forms name real lessons. Without it, a 51-entry table cannot be checked by eye. The Java syllabus is rewritten against that checker. The named run forms are proven with real Docker runs before any lesson uses them.

**Tech Stack:** Markdown (skills, commands, agents), TypeScript on Node 22.23 (native type stripping, no build), Vitest, Docker (`eclipse-temurin:25`, `postgres:<major>`), PostgreSQL JDBC driver from Maven Central.

**Spec:** `docs/superpowers/specs/2026-12-30-java-course-oracle-stages-design.md` (binding). D4 is the lesson list and order; D5 and D6 are the harness changes.

## Global Constraints

- Branch `feat/java-course-oracle-stages` (checked out). Conventional Commits, no AI attribution lines. Never stage `next-env.d.ts` or `content/notes/java-first-program.mdx`.
- The harness stays language-neutral: no Java, JDK, `BankAccount`, `temurin`, `postgres` or Oracle word in `course.md`, `examples.md`, `SKILL.md`, `draft-lesson.md`, `fact-checker.md`, `prose-reviewer.md`. Check: `grep -inE 'java|jdk|BankAccount|temurin|postgres|oracle' .claude/skills/writing-voice/{SKILL,examples,course}.md .claude/agents/{prose-reviewer,fact-checker}.md .claude/commands/draft-lesson.md` prints nothing new compared with `main`.
- Syllabus: exactly the 51 slugs of spec D4, in D4's order, under 9 headings `### Stage N — <Oracle trail name>` (N = 1…9, em dash).
- Levels: `beginner` | `intermediate` | `advanced` only; each entry keeps the level D4 gives it.
- `java-first-program` entry and its file are unchanged.
- Money is a whole-number `int` until `java-numbers-and-bigdecimal`.
- No Java 25 preview feature in any syllabus entry (structured concurrency, primitive patterns, stable values, …).
- Citations still come only from `doc_roots`; the two PostgreSQL roots are for stage 7 only.
- `npm run verify` passes at the end, including the coverage threshold of 80%.

## Review Focus

1. **A prerequisite that hides in the running-example step.** An entry can list a correct `Prerequisites` cell but its running-example step can still use a later concept (for example `.equals()` before `java-equality`, an exception before `java-exceptions`, `List` before `java-collections`). Task 4 Step 4 has the reviewer check every step against the "taught so far" list.
2. **Port 5432 already in use.** Leonard runs PostgreSQL locally, so the course database must not bind 5432. Task 3 pins port `55432` and proves it with a real run while nothing else is on that port.
3. **A Docker container left running after a failed JDBC check.** The run form ends with a teardown that runs even when the example fails. Task 3 Step 3 proves the teardown with a failing example.
4. **An `OUTPUT-VARIES` block used to dodge a real mismatch.** The marker is allowed only for the reasons the run form or the rule names. Task 2's rule says so, and Task 5's fact-checker reports a marker on deterministic output as HIGH.
5. **Escaped pipes in table cells (`\|\|`).** `syllabus-lint` must not split a cell on `\|`. Task 1 has a test for it.

---

### Task 1: `syllabus-lint` checker

**Files:**
- Create: `src/lib/syllabus-lint/types.ts`, `parse.ts`, `check.ts`, `cli.ts`, `index.ts`
- Create: `src/lib/syllabus-lint/parse.test.ts`, `check.test.ts`, `cli.test.ts`
- Create: `scripts/syllabus-lint.mjs` (copy the shape of `scripts/prose-lint.mjs`)
- Modify: `package.json` (`"syllabus-lint": "node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/syllabus-lint.mjs"`, and add `npm run syllabus-lint &&` to `verify` right after `npm run content`)

**Interfaces:**
- Produces:
  ```ts
  type Level = "beginner" | "intermediate" | "advanced";
  type SyllabusEntry = { slug: string; level: string; stage: number | null; prerequisites: string[]; outOfScopeOwners: string[]; misconception: string; line: number };
  type MisconceptionRow = { name: string; level: Level; lesson: string; line: number };
  type RunForm = { name: string; lessons: string[]; line: number };
  type CourseFile = { entries: SyllabusEntry[]; misconceptions: MisconceptionRow[]; runForms: RunForm[]; stages: { number: number; line: number }[] };
  type Problem = { line: number; rule: string; message: string };
  parseCourseFile(source: string): CourseFile;
  checkCourse(course: CourseFile): Problem[];
  runCli(args: string[], deps: CliDeps): number; // CliDeps as in prose-lint; returns 1 when any problem, else 0
  ```
- Parsing rules:
  - Columns are found by header name (`Slug`, `Level`, `Prerequisites`, `Out of scope`, `Target misconception`), not position.
  - Cells split on `|` but never on `\|`.
  - `none` means no prerequisites; otherwise split on commas.
  - Owners are every `(<slug-with-a-hyphen>)` or `(not in this course)` in `Out of scope`.
  - The misconception name is the first bold span with `(proposed)` and `**` removed.
  - Names are compared after trim.
  - A misconception row's level is the `### Beginner|Intermediate|Advanced` heading above it.
  - Stage is the number of the nearest `### Stage N —` heading under `## Syllabus`, or `null` when the syllabus has none.
  - Run forms are `### <name>` headings under `## Run forms`, each followed by a line `Lessons: \`a\`, \`b\``.

- [ ] **Step 1: Write the failing tests** (inline fixture strings, no files)
  - `parse.test.ts`:
    - `reads entries from one table with no stages` (stage `null`);
    - `reads entries under Stage headings with their stage number`;
    - `does not split a cell on an escaped pipe` (a Concepts cell with `` `\|\|` `` keeps the column count);
    - `finds columns by header name when an Oracle column is added`;
    - `reads owners and ignores other brackets` (`(+ \`var\`)` is not an owner);
    - `reads misconception rows with their level heading`;
    - `reads run forms and their lessons`.
  - `check.test.ts`, one test per rule. Each test asserts the `rule` id and the `line`:
    - `duplicate-slug`;
    - `bad-level`;
    - `prerequisite-not-earlier` (later slug, and unknown slug);
    - `unknown-owner`;
    - `self-owner`;
    - `missing-misconception`;
    - `duplicate-misconception`;
    - `misconception-mismatch`;
    - `orphan-misconception`;
    - `misconception-level` (row under `### Intermediate` for a `beginner` entry);
    - `stage-order` (headings 1, 3);
    - `run-form-unknown-lesson`;
    - `run-form-duplicate-lesson`;
    - plus `a valid course has no problems`.
  - `cli.test.ts`:
    - `returns 1 and prints file:line rule message for each problem`;
    - `returns 0 for a clean file`;
    - `lists every courses/*.md when no args`;
    - `reports an unreadable path on stderr and returns 1`.
- [ ] **Step 2: Run** `npx vitest run src/lib/syllabus-lint`. Expected: FAIL (modules missing).
- [ ] **Step 3: Implement** `parse.ts`, `check.ts`, `cli.ts` and `index.ts` to the interfaces above. The output line format is `<file>:<line> <rule> <message>`. `scripts/syllabus-lint.mjs` lists `.claude/skills/writing-voice/courses/*.md` sorted.
- [ ] **Step 4: Run** `npx vitest run src/lib/syllabus-lint`. Expected: PASS.
- [ ] **Step 5: Run on today's file:** `npm run syllabus-lint`. Expected: exit 0 on the current 24-entry `java.md`, which has no stages and no run forms. If it reports problems in today's file, show them to the controller before you change the checker or the file.
- [ ] **Step 6: Run** `npm run test:coverage`. Expected: thresholds still pass.
- [ ] **Step 7: Commit** `feat(harness): add syllabus-lint for course file invariants`.

### Task 2: Language-neutral rules — stages, run forms, varying output

**Files:**
- Modify: `.claude/skills/writing-voice/course.md` ("Chaining lessons" and "Course file format", lines ~152–200)
- Modify: `.claude/skills/writing-voice/examples.md` ("Runnable code and real output", lines 54–70)

- [ ] **Step 1: `course.md` "Course file format":**
  - Replace the sentence "Entries are in teaching order: all beginner entries first, then intermediate, then advanced." with this text: the entries are in teaching order. A course file may group them under `### Stage N — <name>` headings, numbered from 1, where each stage may follow an outside curriculum that the course file names. The level belongs to each entry; it controls the help a lesson gives, not its place, so the levels need not rise from stage to stage.
  - Add the optional fourth section **`## Run forms`**: named run commands for the lessons that cannot run with `run`. Each form is a `### <name>` heading, then the line ``Lessons: `<slug>`, …``, then its exact `setup` (optional), `run`, `fallback` and `teardown` (optional) commands. A lesson is in at most one form. A lesson in no form uses `run` / `toolchain_fallback`. A form may state that its lessons feed fixed standard input from the lesson's `Input` block (a `text` block that comes right before the output block). That block is data, never a command.
  - Change "then three sections" to "then three sections, and an optional fourth".
  - Add one line that says `npm run syllabus-lint` checks these rules.
- [ ] **Step 2: `course.md` "Chaining lessons":** neighbours and "walk from the top" cross stage headings. The syllabus order is all stage tables read top to bottom.
- [ ] **Step 3: `examples.md`, after the `OUTPUT-UNVERIFIED` bullet,** add the `OUTPUT-VARIES` rule (spec D5.6):
  - Prefer output that is the same on every run.
  - When the program's nature makes it vary (thread scheduling, timing, the current time or a hash code that the lesson must show), paste one real run.
  - Put `{/* OUTPUT-VARIES: <what varies> */}` directly above the block, and say in the text that the reader's lines will differ.
  - The marker never replaces a run, and it never covers a line that is the same on every run.
- [ ] **Step 4: Verify:**
  - Run the neutrality grep from Global Constraints. Expected: no new match.
  - Run `grep -n "OUTPUT-VARIES" .claude/skills/writing-voice/examples.md`. Expected: ≥1 match.
  - Run `grep -n "all beginner entries first" .claude/skills/writing-voice/course.md`. Expected: no match.
- [ ] **Step 5: Commit** `docs(harness): allow syllabus stages, run forms and varying output`.

### Task 3: Java run forms and doc roots, proven by real runs

**Files:**
- Modify: `.claude/skills/writing-voice/courses/java.md` (parameter block `doc_roots`, the "How to read the parameters" list, a new `## Run forms` section after `## Terms`)

**Interfaces:**
- Produces: the form names `multi-file`, `stdin`, `platform-env`, `jdbc-postgres`, `jar`, `jlink`. Task 4's syllabus and Task 5's agents rely on these names.

Pinned values:

| Form | Lessons | Local run | Notes |
|:--|:--|:--|:--|
| `multi-file` | `java-packages-and-imports` | `java Main.java` | Several files; each code block's first line is `// File: <path>`, and the file is saved at that path. |
| `stdin` | `java-io-streams` | `printf '<Input block>' \| java Main.java` | Fallback adds `-i` to `docker run`. |
| `platform-env` | `java-platform-environment` | `BANK_NAME="Garden Bank" java -Dbank.currency=EUR Main.java Alice 100` | Fallback adds `-e BANK_NAME="Garden Bank"`. |
| `jdbc-postgres` | `java-jdbc-basics`, `java-jdbc-transactions` | `java -cp postgresql-<driver>.jar Main.java` | See the details below the table. |
| `jar` | `java-jar-files` | `javac -d out Main.java && jar --create --file bank.jar --main-class Main -C out . && java -jar bank.jar` | Fallback runs the same line through `sh -c` in `eclipse-temurin:25`. |
| `jlink` | `java-modules-and-jlink` | `javac -d out --module-source-path src -m garden.bank && jlink --module-path out --add-modules garden.bank --output runtime --launcher bank=garden.bank/garden.bank.Main && runtime/bin/bank` | Same fallback as `jar`. `jpackage` is explained with no runnable example, because its output needs platform packaging tools. |

`jdbc-postgres` details:
- **Database container:**
  - name `garden-course-pg`;
  - database, user and password all `garden`;
  - started with `docker run -d --rm --name garden-course-pg -e POSTGRES_DB=garden -e POSTGRES_USER=garden -e POSTGRES_PASSWORD=garden -p 55432:55432 postgres:<major> -p 55432`;
  - the setup waits with `until docker exec garden-course-pg pg_isready -U garden -d garden -p 55432; do sleep 1; done`.
- **Driver:** `curl -fsSLo postgresql-<driver>.jar https://repo1.maven.org/maven2/org/postgresql/postgresql/<driver>/postgresql-<driver>.jar` into the example's folder.
- **Connection:** the program connects to `jdbc:postgresql://localhost:55432/garden`.
- **Fallback:** `docker run --rm --network container:garden-course-pg -v "$PWD":/w -w /w eclipse-temurin:25 java -cp postgresql-<driver>.jar Main.java`. It shares the database's network, so `localhost:55432` still works.
- **Teardown:** `docker stop garden-course-pg`. It runs even when the run fails.

- [ ] **Step 1: Pin the versions.**
  - `<major>` is the newest PostgreSQL major on Docker Hub's `postgres` image today.
  - `<driver>` is the newest `org.postgresql:postgresql` release on Maven Central today (`curl -s https://repo1.maven.org/maven2/org/postgresql/postgresql/maven-metadata.xml`).
  - Write both into `java.md` with the date, like the existing `toolchain_fallback_check` note.
- [ ] **Step 2: Prove each form.** In a scratch folder outside the repo, write one tiny program per form that prints a fixed line, and run it with the form's fallback command. Paste the commands and the outputs into the task report:
  - `multi-file`: `Main` imports `garden.bank.BankAccount` from `garden/bank/BankAccount.java`;
  - `stdin`: reads one line with `IO.readln()`;
  - `platform-env`: prints `args`, `System.getProperty("bank.currency")` and `System.getenv("BANK_NAME")`;
  - `jdbc-postgres`: creates, fills and reads one table;
  - `jar`;
  - `jlink`.

  Expected: each prints its fixed line. Running the `jdbc-postgres` program twice prints the same lines both times.
- [ ] **Step 3: Prove the JDBC teardown.** Run an example that throws, then run `docker ps --filter name=garden-course-pg -q`. Expected: empty.
- [ ] **Step 4: Doc roots.**
  - Add `https://jdbc.postgresql.org/documentation/` and `https://www.postgresql.org/docs/` to `doc_roots`, each with a comment that it is for stage 7 only.
  - WebFetch one page of each root. If either cannot be read, keep the root out and write in "How to read the parameters" that those claims are left out.
- [ ] **Step 5: Write `## Run forms`** in `java.md` in the Task 2 format, with the pinned values above and the proven commands copied exactly.
- [ ] **Step 6: Run** `npm run syllabus-lint`. Expected: exit 0, or only `run-form-unknown-lesson` problems for slugs that Task 4 adds. List them in the task report.
- [ ] **Step 7: Commit** `docs(course): add java run forms for multi-file, stdin, env, jdbc, jar and jlink`.

### Task 4: The 9-stage Java syllabus, misconceptions and terms

**Files:**
- Modify: `.claude/skills/writing-voice/courses/java.md` (`## Syllabus`, `## Misconceptions by level`, `## Terms`, the opening line "from beginner to advanced", the `runnable` note if a slug in it moved)

- [ ] **Step 1: Write the syllabus.**
  - Use 9 `### Stage N — <trail>` tables with the columns `Slug | Title | Oracle | Level | Concepts | Out of scope | Prerequisites | Target misconception | Running-example step`.
  - The slugs, their order, their Oracle cell and their level come from spec D4 exactly.
  - Moved lessons keep today's row content wherever D4 does not change it.
  - Every cell is filled. An `Out of scope` owner is a slug from the new list, or `(not in this course)`.
- [ ] **Step 2: Running-example steps.** Write each step so that it uses only what the entries above it teach. Keep a "taught so far" list as you go. Fixed points from the spec:
  - `java-null-and-references` finds an account by account number with `==`.
  - `java-records-and-immutability` checks in a compact constructor without throwing, and leaves `List.copyOf` to `java-choosing-collections`.
  - Money is an `int` until `java-numbers-and-bigdecimal`.
  - The full class form starts at `java-static-members`.
- [ ] **Step 3: Misconceptions.**
  - Move each existing row to the table of its lesson's new level, with the new slug for split lessons:
    - Integer cache → `java-wrappers-and-autoboxing`;
    - lazy streams → `java-streams`;
    - one-step update → `java-threads-and-synchronization`;
    - generic subtypes → `java-generics-wildcards-and-erasure`;
    - `&`/`&&` → the Beginner table.
  - Add one **(proposed)** row per new lesson. Use these, and reword only to fit the table:

| Lesson | The learner believes | What is true |
|:--|:--|:--|
| java-switch | a `case ->` falls through to the next case like `case:` without `break` | an arrow case runs only its own code |
| java-nested-classes | an inner class object can exist without an outer object | a non-`static` inner class needs an outer object |
| java-enums | `==` is unsafe for enum values | each enum constant is one object, so `==` is correct |
| java-lambda-expressions | a lambda can change a local variable it uses | a local variable used in a lambda must be effectively final |
| java-annotations | an annotation changes what the code does by itself | an annotation is data; only a tool, the compiler or reflection that reads it acts |
| java-numbers-and-bigdecimal | `new BigDecimal("2.0").equals(new BigDecimal("2.00"))` is `true` | `equals` also compares the scale; use `compareTo` |
| java-generic-types | `Box<int>` works | a type argument must be a reference type; use `Box<Integer>` |
| java-packages-and-imports | `import` copies code into the file | `import` only lets you use a short name |
| java-io-streams | data is in the file as soon as `write` returns | a buffered writer holds it until `flush` or `close` |
| java-files-nio2 | `Path.of("x")` creates a file | a `Path` is only a name; `Files.writeString` creates the file |
| java-executors-and-virtual-threads | virtual threads make computing faster | they help code that waits, not code that computes |
| java-platform-environment | `args[0]` is the program's name | `args[0]` is the first argument after the file name |
| java-regular-expressions | `matches()` finds the pattern anywhere in the text | `matches()` checks the whole text; `find()` searches |
| java-queues-and-deques | `remove()` and `poll()` act the same on an empty queue | `remove()` throws; `poll()` returns `null` |
| java-sorting-and-comparators | a comparator can safely return `a - b` | the subtraction can overflow; use `Integer.compare` |
| java-choosing-collections | `Collections.unmodifiableList(list)` is a copy that never changes | it is a view, so changes to `list` show through; `List.copyOf` copies |
| java-object-equals-and-hashcode | overriding `equals` is enough for `HashSet` and `HashMap` | equal objects must have equal `hashCode` values too |
| java-dates-and-periods | adding one month to 31 January gives 3 March | `plusMonths` keeps the date valid and gives the last day of February |
| java-instants-and-time-zones | a day always has 24 hours | a day with a time-zone change has 23 or 25 hours |
| java-reflection | `getMethods()` returns the private methods | it returns public methods, inherited ones too; `getDeclaredMethods()` returns the class's own, private too |
| java-jdbc-basics | building SQL by joining strings is safe for trusted input | it allows SQL injection; use a `PreparedStatement` |
| java-jdbc-transactions | the statements in one method run as one unit | with auto-commit on (the default), each statement commits alone |
| java-http-client | a 404 response throws an exception | `send` returns the response; only a failed connection throws |
| java-sockets | a server talks to a second client while it is busy with the first | without a thread per client, the second client waits |
| java-jar-files | `java -jar` uses the `-cp` class path | `-jar` ignores `-cp`; the manifest's `Class-Path` counts |
| java-modules-and-jlink | a `public` class in a module is open to every module | only packages that `module-info.java` exports are |

- [ ] **Step 4: Terms.** Add `## Terms` rows for the words that the new lessons need. Use the same `Use | Not | Short definition` form. At least: annotation, enum, package, module, functional interface, method reference, autoboxing, buffer, path, regular expression, comparator, connection, prepared statement, transaction, JAR file.
- [ ] **Step 5: Verify.**
  - Run `npm run syllabus-lint`. Expected: exit 0.
  - Run `grep -c '^| java-' .claude/skills/writing-voice/courses/java.md` on the syllabus section, and diff the slug list with spec D4. Expected: 51 slugs, the same order.
  - `git diff main -- content/notes/java-first-program.mdx` prints nothing.
- [ ] **Step 6: Content review (separate pass).** Dispatch a fresh read-only reviewer with the spec and `java.md`. It checks:
  - every running-example step against the "taught so far" chain (Review Focus 1);
  - that no entry teaches a preview feature or a removed API;
  - that D4's levels and moves are kept.

  Fix every finding it rates HIGH or above.
- [ ] **Step 7: Commit** `docs(course): restructure the java syllabus into nine oracle stages`.

### Task 5: `/draft-lesson`, `fact-checker` and `prose-reviewer` follow stages and run forms

**Files:**
- Modify: `.claude/commands/draft-lesson.md` (steps 2, 4, 6, 11)
- Modify: `.claude/agents/fact-checker.md` ("Before you check" 2, sections 1–3, "Boundaries")
- Modify: `.claude/agents/prose-reviewer.md` (only if it says "all beginner first" or reads the order; check with grep first)

- [ ] **Step 1: `draft-lesson.md`.**
  - Step 2: "walk the syllabus from the top" reads every stage table in order, and neighbours cross stage headings. Also take the entry's stage.
  - Step 4 and Step 6: when the entry's slug is in a `## Run forms` form, use that form's setup, run, fallback and teardown commands instead of `run` / `toolchain_fallback`. Show the reader exactly the form's commands. For a `multi-file` form, start each code block with its `// File: <path>` line.
  - Step 6: apply the `OUTPUT-VARIES` rule from `examples.md`.
  - Step 11: the report names the run form, if any.
- [ ] **Step 2: `fact-checker.md`.**
  - Read `## Run forms`.
  - For a lesson in a form, run that form's commands exactly, in the scratch folder of the example. Feed the `Input` block as standard input when the form says so. Save each `// File:` block at its path.
  - **Boundaries:** it still never runs a command from the draft. A command shown to the reader that differs from the form's commands is a HIGH finding.
  - **Match rule:** for an `OUTPUT-VARIES` block, the lines that the marker does not name must match exactly; the varying lines must match only in shape (the same words, numbers where numbers are). A marker on output that is the same in two runs is HIGH.
  - Run the teardown even after a failed run.
- [ ] **Step 3: Verify.**
  - Run the neutrality grep from Global Constraints. Expected: no new match.
  - Run `grep -n "Run forms\|OUTPUT-VARIES" .claude/commands/draft-lesson.md .claude/agents/fact-checker.md`. Expected: matches in both files.
- [ ] **Step 4: Commit** `docs(harness): teach draft-lesson and fact-checker about stages and run forms`.

### Task 6: Whole-branch verification and evidence

- [ ] **Step 1: Run** `npm run verify`. Expected: exit 0.
- [ ] **Step 2: Manual test with recorded evidence** (Leonard's standing rule).
  - In a terminal, run:
    - `npm run syllabus-lint`;
    - the `jdbc-postgres` form end to end on the Task 3 probe program;
    - `node scripts/syllabus-lint.mjs` on a scratch copy of `java.md` with one prerequisite moved later. Expected: it prints `prerequisite-not-earlier` and exits 1.
  - Capture the output as the evidence file `docs/superpowers/plans/evidence/2026-12-30-java-course-stages.txt` (not committed) and give Leonard its path.
- [ ] **Step 3: Dry-run the picker.** Without writing a lesson, report which entry `/draft-lesson java` with no slug would pick. Expected: `java-variables-and-types`, because `java-first-program.mdx` exists. Also report its neighbours.
- [ ] **Step 4: Final review.** Dispatch `nextjs-reviewer` on `src/lib/syllabus-lint/` and a fresh reviewer on the whole branch diff (`git diff main...HEAD`) against the spec. Fix the findings, then run `npm run verify` again.
- [ ] **Step 5:** Stop. Report to Leonard, and wait for him to ask for `/pr`.
