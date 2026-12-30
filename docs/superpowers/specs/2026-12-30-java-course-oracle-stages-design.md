# Java course, restructured into Oracle Tutorial stages — design

Date: 2026-12-30 · Status: draft for Leonard's review

## Intent and why

Leonard wants one Java course that teaches Java in detail, readable by a complete beginner and still useful to junior and middle developers. The course must follow the **stages** of the Oracle Java Tutorial ([reallybigindex](https://docs.oracle.com/javase/tutorial/reallybigindex.html)), so a reader can see a familiar, complete map of Java. The **content** must be the latest Java (Java 25, the course's `version`), not the JDK 8 that the Oracle Tutorial was written for.

## What exists today

- `.claude/skills/writing-voice/courses/java.md`: the Java course file. Java 25, running example `BankAccount`, 24 lessons in strict level order (beginner → intermediate → advanced), each lesson with one target misconception.
- `.claude/skills/writing-voice/course.md` line 194: a language-neutral rule that the syllabus lists all beginner entries first, then intermediate, then advanced.
- `content/notes/java-first-program.mdx`: lesson 1, drafted (`draft: true`), not committed.
- `/draft-lesson java [slug]` drafts one lesson from the syllabus; `fact-checker` and `prose-reviewer` review it. They read `run` / `toolchain_fallback` from the course file, and assume one runnable form per course.

## Goals

1. Re-order and extend the Java syllabus so it follows the Oracle trails as **stages**, with lesson order inside each stage taken from the Oracle lessons.
2. Cover the core Oracle trails at Java 25 level, so the course reaches middle-developer depth (about 51 lessons, up from 24).
3. Keep one running example (`BankAccount`, Garden Bank) through the whole course.
4. Keep the harness working: `/draft-lesson java` must still pick the next lesson and draft it with no manual wiring.

## Non-goals

- Drafting the lessons. This work changes the course file and the harness rules only; lessons are drafted later, one at a time, with `/draft-lesson java`.
- Any UI for stages or a course table of contents. Lessons stay flat notes in `content/notes/`, linked by Previous/Next footers.
- Translating the course. Lessons stay in plain English for B1–B2 readers (`writing-voice`), although the conversation was in Vietnamese.
- Linking or citing the Oracle Tutorial pages in lessons. They describe JDK 8; citations still come only from the Java 25 `doc_roots`.

## Anti-goals (a failure even if it "works")

- Teaching a removed or deprecated API because the Oracle Tutorial has it (applets, Web Start, Extension Mechanism, Security Manager, JAXB, `Date`/`Calendar` as the main date API, `URLConnection` as the main HTTP API).
- Teaching a preview feature of Java 25 (for example structured concurrency) as if it were final.
- A lesson that uses a concept that only a later lesson teaches. Following the Oracle order must not break the prerequisite chain.

## Constraints

- Java 25 only, verified by real runs (`examples.md`, `SKILL.md` rule 7).
- The beginner form (compact source file, `void main()`) switches to the full class form at `java-static-members`, before `java-encapsulation-and-this` (the `private` reason in `java.md` still holds).
- Slugs carry no numbers; the syllabus is the only source of order and level (`course.md` line 154).
- Money stays a whole-number `int` until `java-numbers-and-bigdecimal`, which introduces `BigDecimal` and says why.

## Approaches

| | Approach | Trade-off |
|:--|:--|:--|
| **A (picked)** | Each Oracle trail is a stage. Lesson order inside a stage follows the Oracle lessons. Each entry keeps its own level, so the level can go up and down between stages. | Faithful to the Oracle map. Needs one rule change in `course.md`. A beginner may meet a harder lesson (generics) before the end of the language basics. |
| B | Oracle stages, but levels stay monotonic: harder lessons move to later stages. | No rule change, but it departs from the Oracle order, which is what Leonard wants to keep. |
| C | One course file per Oracle trail. | Supported by the harness, but splits `BankAccount` and the reading path from beginner to middle. |

Leonard picked **A**.

## Decisions

### D1. The order rule

- The order follows Oracle at the **stage** level (trail) and the **Oracle-lesson** level (for example Language Basics → Classes and Objects → Annotations → …).
- Inside one Oracle lesson, course lessons may be re-ordered so that prerequisites come first (for example, loops come before arrays, although Oracle puts Arrays under Variables).
- A course lesson may move to a different Oracle lesson only when it would otherwise depend on a later lesson. Every such move is listed in D4.

### D2. Trails kept, replaced or dropped

| Oracle trail | In the course |
|:--|:--|
| Getting Started | kept (stage 1) |
| Learning the Java Language | kept (stage 2), with Java 9–25 language features placed where they belong |
| Essential Java Classes | kept (stage 3); Concurrency adds virtual threads |
| Collections | kept (stage 4); Aggregate Operations becomes streams |
| Date Time | kept (stage 5), `java.time` only |
| The Reflection API | kept (stage 6) |
| JDBC Database Access | kept (stage 7): basics, prepared statements, transactions; RowSet and the advanced data types are dropped |
| Custom Networking | kept (stage 8): `HttpClient` replaces `URLConnection`; sockets kept; datagrams, network interfaces and cookies dropped |
| Deployment | only "Packaging Programs in JAR Files" and "Self-Contained Applications" survive (stage 9), as JAR + modules + `jlink`/`jpackage` |
| Swing, 2D Graphics, Sound, JavaBeans, JMX, JAXP, RMI, Security, Extension Mechanism, Internationalization, JNDI, Sockets Direct Protocol, JAXB, Bonus | dropped (not in this course) |

### D3. Levels

The existing three levels stay, mapped to Leonard's audience: **beginner** = a complete newcomer, **intermediate** = junior, **advanced** = middle. The level controls the amount of help (`course.md` "Levels"), not the position.

### D4. The stage outline

`(new)` marks a lesson that is not in today's syllabus; `(split)` marks a lesson made from part of an existing one. The Oracle column names the Oracle lesson it maps to.

**Stage 1 — Getting Started**

| Slug | Oracle | Level |
|:--|:--|:--|
| java-first-program | Hello World, A Closer Look, Common Problems | beginner (already drafted, unchanged) |

Oracle's "Object-Oriented Programming Concepts" is pure explanation with no runnable result, so it is not a lesson of its own (a lesson is a Diátaxis tutorial). Each of its five ideas becomes the concept framing of the lesson that teaches it: object and class in `java-classes-and-objects`, inheritance in `java-inheritance-and-overriding`, interface in `java-interfaces-and-polymorphism`, package in `java-packages-and-imports`. No separate blog post, so no link needs manual wiring. *(My call.)*

**Stage 2 — Learning the Java Language**

| Slug | Oracle | Level |
|:--|:--|:--|
| java-variables-and-types | Language Basics › Variables (+ `var`) | beginner |
| java-arithmetic-and-integer-division | Language Basics › Operators | beginner |
| java-conditions-and-if | Language Basics › Control Flow | beginner |
| java-short-circuit-conditions | Language Basics › Operators (conditional operators, `? :`) — **moved here** from after encapsulation; its `null` guard moves to `java-null-and-references` | beginner |
| java-switch (new) | Control Flow › `switch`, as switch expressions with `->` and `yield` | beginner |
| java-loops | Control Flow | beginner |
| java-arrays | Variables › Arrays (after loops, per D1) | beginner |
| java-methods-and-return-values | Classes and Objects › Defining Methods | beginner |
| java-classes-and-objects | Classes and Objects › Classes, Objects | beginner |
| java-null-and-references | Classes and Objects › Objects | beginner |
| java-pass-by-value | Classes and Objects › Passing Information to a Method | beginner |
| java-static-members | More on Classes › Class Members (switch to full class form) | intermediate |
| java-encapsulation-and-this | More on Classes › `this`, Access Control | intermediate |
| java-nested-classes (new) | Nested Classes: static nested, inner, local classes | intermediate |
| java-enums (new) | Enum Types | intermediate |
| java-inheritance-and-overriding | Interfaces and Inheritance › Inheritance (+ abstract classes) | intermediate |
| java-interfaces-and-polymorphism | Interfaces and Inheritance › Interfaces (+ `default` methods) | intermediate |
| java-lambda-expressions (split) | Nested Classes › anonymous classes, lambda expressions, method references — **moved** after interfaces, because a lambda needs a functional interface | intermediate |
| java-annotations (new) | Annotations: basics, predefined types (`@Override`, `@Deprecated`, `@FunctionalInterface`), declaring a type, repeating — **moved** after interfaces and lambdas, because `@Override`, `@FunctionalInterface` and `@interface` need them | intermediate |
| java-numbers-and-bigdecimal (new) | Numbers and Strings › Numbers: `Math`, formatting, `BigDecimal` for money | intermediate |
| java-wrappers-and-autoboxing (split) | Numbers and Strings › Autoboxing and Unboxing; takes the **Integer cache** misconception from `java-collections` | intermediate |
| java-strings | Numbers and Strings › Characters, Strings (+ `StringBuilder`, text blocks) — **moved here** from the beginner block; level stays beginner | beginner |
| java-equality | Numbers and Strings › Strings (comparing strings) — follows `java-strings` | beginner |
| java-records-and-immutability | Classes and Objects (records are the Java 16 addition to classes) — **moved** to the end of Numbers and Strings, because a record's generated `equals` needs `java-equality`. Its compact-constructor check prints or uses no exception (exceptions come in stage 3); `List.copyOf` moves to `java-choosing-collections`; the `final` misconception is shown with a `final` field that points to a `BankAccount` that still changes | intermediate |
| java-sealed-types-and-pattern-matching | Interfaces and Inheritance (`sealed`, `permits`, `instanceof` and record patterns, pattern `switch`) — **moved** after records, because record patterns need records | advanced |
| java-generic-types (split) | Generics › Why, Generic Types, Generic Methods, Bounded Type Parameters, Type Inference; uses a course-made generic class, not `List` | intermediate |
| java-generics-wildcards-and-erasure (split) | Generics › Subtypes, Wildcards, Type Erasure, Restrictions | advanced |
| java-packages-and-imports (new) | Packages (+ `import module`, multi-file source programs) | intermediate |

**Stage 3 — Essential Java Classes**

| Slug | Oracle | Level |
|:--|:--|:--|
| java-exceptions | Exceptions | intermediate |
| java-io-streams (new) | Basic I/O › I/O Streams, console input, try-with-resources | intermediate |
| java-files-nio2 (new) | Basic I/O › File I/O (NIO.2): `Path`, `Files` | intermediate |
| java-threads-and-synchronization (split) | Concurrency › Processes and Threads … Immutable Objects (race conditions, `synchronized`, deadlock) | advanced |
| java-executors-and-virtual-threads (split) | Concurrency › High Level Concurrency Objects: executors, virtual threads, locks, atomic variables, concurrent collections | advanced |
| java-platform-environment (new) | Platform Environment: `String[] args`, system properties, environment variables, `Properties`, class path | intermediate |
| java-regular-expressions (new) | Regular Expressions | intermediate |

**Stage 4 — Collections**

| Slug | Oracle | Level |
|:--|:--|:--|
| java-collections | Introduction, Interfaces › Collection, List, Set, Map | intermediate |
| java-object-equals-and-hashcode (new) | Inheritance › Object as a Superclass: `equals`, `hashCode`, `toString` — **moved** here from stage 2, because `hashCode` matters only once `HashMap` and `HashSet` exist, and overriding `equals` needs `java-equality` | intermediate |
| java-queues-and-deques (new) | Interfaces › Queue, Deque (+ sequenced collections, Java 21) | intermediate |
| java-sorting-and-comparators (new) | Interfaces › Object Ordering, SortedSet, SortedMap; Algorithms | intermediate |
| java-streams (split) | Aggregate Operations: pipelines, reduction, collectors, a note on parallelism | advanced |
| java-choosing-collections (new) | Implementations, Interoperability: choosing an implementation, unmodifiable vs immutable (`List.of`, `List.copyOf`), API design | advanced |

**Stage 5 — Date Time**

| Slug | Oracle | Level |
|:--|:--|:--|
| java-dates-and-periods (new) | Overview; Standard Calendar › Date classes, `Period`, parsing and formatting | intermediate |
| java-instants-and-time-zones (new) | Standard Calendar › Time Zone and Offset, `Instant`, `Duration`, `Clock` | advanced |

**Stage 6 — The Reflection API**

| Slug | Oracle | Level |
|:--|:--|:--|
| java-reflection (new) | Classes, Members, Arrays and Enumerated Types; reads the annotation from `java-annotations` | advanced |

**Stage 7 — JDBC Database Access**

| Slug | Oracle | Level |
|:--|:--|:--|
| java-jdbc-basics (new) | JDBC Introduction; Basics › connection, statements, result sets, prepared statements, `SQLException` | advanced |
| java-jdbc-transactions (new) | Basics › Using Transactions (a transfer that must not half-happen) | advanced |

**Stage 8 — Custom Networking**

| Slug | Oracle | Level |
|:--|:--|:--|
| java-http-client (new) | Working with URLs, as `URI` + `HttpClient`, against a local `HttpServer` in the same program so the output does not depend on the internet | advanced |
| java-sockets (new) | All About Sockets, with one virtual thread per client | advanced |

**Stage 9 — Deployment**

| Slug | Oracle | Level |
|:--|:--|:--|
| java-jar-files (new) | Packaging Programs in JAR Files: `jar`, manifest, `Main-Class`, `java -jar` | advanced |
| java-modules-and-jlink (new) | Deploying Self-Contained Applications, as `module-info.java`, `jlink`, `jpackage` | advanced |

Total: 1 + 28 + 7 + 6 + 2 + 1 + 2 + 2 + 2 = **51 lessons**.

### D5. Harness changes

1. **`course.md`:** replace the rule "all beginner entries first, then intermediate, then advanced" with: the syllabus is in teaching order; a course file may group it into stages (`### Stage N — <name>` headings under `## Syllabus`), each naming the outside curriculum it follows; the level belongs to each entry and need not rise monotonically. Keep the file language-neutral.
2. **`courses/java.md` syllabus:** one table per stage under `### Stage N — <Oracle trail>` headings, same columns as today plus an `Oracle` column (trail › lesson), every entry fully filled: concepts, out of scope with owning slugs, prerequisites, target misconception, running-example step.
3. **`courses/java.md` misconceptions:** each new lesson gets one target misconception, marked **(proposed)** unless a research row fits; moved rows keep their text with the new lesson slug.
4. **Runnable forms:** `java.md` keeps one default `run`, plus a **closed** list of named run forms. Each form gives its exact local command and its exact Docker fallback command:
   - `java-packages-and-imports`: several files in package folders, still `java Main.java` (multi-file source launcher);
   - `java-io-streams`: console input fed from a fixed text, `printf '…' | java Main.java` (fallback adds `docker run -i`);
   - `java-platform-environment`: fixed arguments, `-D` properties and environment variables (fallback adds `-e`);
   - `java-jdbc-basics`, `java-jdbc-transactions`: see D6;
   - `java-jar-files`, `java-modules-and-jlink`: a fixed sequence of `javac`, `jar`, `jlink` commands.

   `fact-checker` runs **only the commands of the course file**, never a command it reads in the draft, so its safety boundary stays. A lesson with a named form must show exactly those commands to the reader; the fact-checker reports any other command as a finding. `draft-lesson.md` steps 4 and 6 and `fact-checker.md` read "the entry's run form, or the default" instead of assuming one `run`. *(My call.)*
6. **Output that changes between runs:** prefer output that is the same every run (`Clock.fixed`, an overridden `toString`, counters). Where it cannot be (the lost-update demo, thread order, socket timing), the lesson pastes one real run and puts `{/* OUTPUT-VARIES: <what varies> */}` above the block, and says in the text that the reader's numbers will differ. `fact-checker` then checks the lines that do not vary exactly and the varying lines only for their shape. Rule added to `examples.md`, `fact-checker.md` and `draft-lesson.md`. *(My call.)*
5. **`draft-lesson.md` step 2:** "walk the syllabus from the top" must walk all stage tables in order. "Neighbours" cross stage boundaries.

## Left to the builder

- The running-example step of every lesson, rewritten so each step uses only what earlier lessons taught (for example, `findAccount` in `java-null-and-references` matches by account number with `==`, because `.equals()` now comes in stage 2's Numbers and Strings part).
- The `Out of scope` and `Prerequisites` cells of every entry, consistent with the new order.
- The proposed misconception for each new lesson.
- New entries in `## Terms` for words the new lessons need (annotation, enum, package, module, stream source, connection, transaction, …).
- Lesson titles for new slugs.
- Whether `java-first-program`'s Next link needs any change (expected: no, `java-variables-and-types` stays next).

### D6. JDBC database

Leonard picked **PostgreSQL** (his production stack) over an in-memory H2.

- **Database:** PostgreSQL in Docker, one pinned image tag (the current major at build time; Leonard edits it in `java.md`). The lesson shows the reader the one `docker run` command that starts it, with a fixed database name, user and password for the course.
- **Driver:** the PostgreSQL JDBC driver, one pinned version, downloaded as a single JAR from Maven Central into the scratch folder. Downloading this file is not "installing a toolchain".
- **Run form:** `java -cp postgresql-<ver>.jar Main.java` locally; the fallback runs the same command in `eclipse-temurin:25` on the same Docker network as the database.
- **Same output every run:** each example creates its own tables from scratch (drop, then create and fill), so a second run prints the same lines.
- **When Docker is missing or the database does not start:** the output blocks get `OUTPUT-UNVERIFIED` with the reason, as for every other lesson.
- **Sources:** JDBC API claims cite the `java.sql` pages of the Java 25 API docs. Stage 7 adds two doc roots, used only by its lessons: the PostgreSQL JDBC driver docs (`https://jdbc.postgresql.org/documentation/`) for the connection URL and driver behaviour, and the PostgreSQL manual (`https://www.postgresql.org/docs/`) for SQL. The builder checks that `fact-checker` can read both; if not, those claims are left out, per `course.md` "Sources".

## Addendum (2026-12-30): Stage 1 split into 4 lessons

Leonard wants Stage 1 to follow the 4 lessons of Oracle's "Getting Started" trail, so the one merged `java-first-program` entry of D4 becomes four entries. D4 above stays as the record of the earlier decision.

| Slug | Oracle | Level |
|:--|:--|:--|
| java-setup-jdk (new) | The Java Technology Phenomenon | beginner |
| java-first-program (split) | The "Hello World!" Application | beginner |
| java-closer-look (new) | A Closer Look at the "Hello World!" Application | beginner |
| java-common-problems (new) | Common Problems (and Their Solutions) | beginner |

`java-setup-jdk` has no Java code; it runs with the new `jdk-check` run form. The **compile before run** misconception moves to `java-common-problems`, and `java-variables-and-types` now needs `java-common-problems`. The drafted `content/notes/java-first-program.mdx` still teaches compile errors, so it is redrafted against the new entry.

Total: 4 + 28 + 7 + 6 + 2 + 1 + 2 + 2 + 2 = **54 lessons**.
