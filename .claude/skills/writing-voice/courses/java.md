# Course file — Java, from beginner to advanced

Load this file with `course.md` when you write or edit a lesson of the Java course. It is the only harness file that knows about Java. Leonard owns it and edits it; a drafting command reads it and never edits it.

## Parameters

```yaml
language: java                 # also the code-fence language
version: "25"                  # Java 25, the current LTS (released September 2025). Leonard edits.
toolchain_check: java -version
run: java Main.java
runnable: >
  One source file, Main.java, that `java Main.java` runs with no separate compile step.
  Beginner lessons: a compact source file (final in Java 25, JEP 512) with an instance
  main method `void main() { … }` and no class around it. Print with `IO.println(…)`.
  Other classes, such as BankAccount, go in the same file below `main`.
  A compact source file imports the whole `java.base` module for you, so `List`, `Map`
  and the other `java.util` classes need no `import` line.
  From java-static-members on: the full class form, `public class Main` as the first class
  in the file, with `public static void main(String[] args)`; other classes follow it in
  the same file, without `public`. The full class form does not import `java.base` for you:
  put every `import` line (for example `import java.util.List;`, or
  `import module java.base;`) at the top of the file, above `public class Main`.
  `IO.println(…)` stays the print call in both forms and needs no import.
toolchain_fallback: docker run --rm -v "$PWD":/w -w /w eclipse-temurin:25 java Main.java
toolchain_fallback_check: docker run --rm eclipse-temurin:25 java -version
topic: java-course
running_example: BankAccount
doc_roots:
  - https://docs.oracle.com/javase/specs/                        # JLS: the language rules
  - https://docs.oracle.com/en/java/javase/25/language/          # Java Language Updates: when a feature arrived or became final
  - https://docs.oracle.com/en/java/javase/25/docs/               # Java 25 API and tool docs, including specs/man/java.html
  - https://jdbc.postgresql.org/documentation/                   # stage 7 only: the PostgreSQL JDBC driver (connection URL, driver behaviour)
  - https://www.postgresql.org/docs/                             # stage 7 only: the PostgreSQL manual (SQL)
lesson_words: 1500–3500        # prose words per lesson, code left out
```

Decision: beginner lessons use the compact source file form, because it removes `public`, `static` and `String[] args` before the learner can understand them; `java-static-members`, the first intermediate lesson, switches to the full class form and explains each word.

The switch must come before `java-encapsulation-and-this`. In a compact source file, `BankAccount` is nested inside the class that Java creates for the file, so Java does not stop `main` from using a `private` field. In the full class form, `BankAccount` is its own top-level class, and `private` works as the lesson says.

How to read the parameters:

- **`toolchain_check`:** `java -version` prints to stderr, so read both output streams. Its first line looks like `openjdk version "25.0.1" 2025-10-21` (or `java version "25" …` for an Oracle JDK). Compare the first number in the quotes with `version`. A different number (for example `"21.0.9"`) or a missing `java` command means that the local toolchain cannot verify the output: go on to `toolchain_fallback`. Do not change the code to fit an older JDK.
- **`run`:** save the example as `Main.java` in a scratch folder, outside the repo, and run `java Main.java` there. A fragment ("Add these lines to `Main.java` from [[<earlier-slug>]]") runs inside the full earlier file.
- **`toolchain_fallback_check`:** runs `java -version` in the `eclipse-temurin:25` image. Read both output streams, as for `toolchain_check`. On 2026-12-29 its first line was `openjdk version "25.0.5.1" 2026-11-17 LTS`. The first run downloads the image, so it takes longer.
- **`toolchain_fallback`:** run the fallback from the folder that holds `Main.java`; `$PWD` is mounted as `/w`. So `cd` into the scratch folder of one example first, and give each example its own folder. The command prints the program's output, or the compiler's message for a compile error. The message goes to stderr, so read both output streams.
- **No fallback:** when the `docker` command is missing, the Docker daemon does not answer, or the check prints a version other than 25, the fallback cannot verify the output either. Then follow `SKILL.md` rule 7: mark each output block with `{/* OUTPUT-UNVERIFIED: <reason> */}`, and name in the reason what failed (for example, `local java is 21.0.9; docker daemon not running`).
- **`doc_roots`:** cite the page that states the rule, not the start page. Language rules come from the JLS (Java Language Specification) for Java SE 25, under `https://docs.oracle.com/javase/specs/jls/se25/html/`. When a feature arrived or became final, cite the Java Language Updates guide under `https://docs.oracle.com/en/java/javase/25/language/`; for example, compact source files became final in Java 25 per `https://docs.oracle.com/en/java/javase/25/language/java-language-changes-release.html`. What a class or method does comes from its page in the Java 25 API docs, and what the `java` launcher does comes from `https://docs.oracle.com/en/java/javase/25/docs/specs/man/java.html`. Cite docs.oracle.com pages, not openjdk.org JEP pages, because the review tools cannot read openjdk.org. The last two roots are for the stage 7 (JDBC) lessons only. JDBC API claims still cite the `java.sql` pages of the Java 25 API docs. The connection URL and what the driver does come from `https://jdbc.postgresql.org/documentation/`, for example `https://jdbc.postgresql.org/documentation/use/`. SQL claims come from the PostgreSQL manual, under `https://www.postgresql.org/docs/19/`. On 2026-12-30 the review tools could read both roots.
- **Run forms:** a lesson listed in `## Run forms` runs with its form's commands, not with `run` and `toolchain_fallback`. Check the local `java` with `toolchain_check` first, as for every lesson; when it is not 25, use the form's `fallback`.
- **Pinned versions (`jdbc-postgres`):** the database image is `postgres:19` and the driver is `org.postgresql:postgresql` 42.7.15. On 2026-12-30, 19 was the newest major of the `postgres` image on Docker Hub, and 42.7.15 was the newest driver release on Maven Central. Leonard edits both.
- **`lesson_words`:** 1,500–3,500 words of prose per lesson, counted as `course.md` "Length" says.
- **Amounts:** the running example stores money as whole numbers in an `int` (no cents). `double` never holds money in this course.

## Terms

These terms add to `glossary.md`. Use them with the same spelling and capitals every time.

| Use | Not | Short definition |
|:--|:--|:--|
| **method** | function (Java has no function outside a class; use "method" for every function) | a named block of code that belongs to a class or an object |
| **call** | invoke, fire, trigger | to make a method run |
| **JDK (Java Development Kit)** | Java SDK | the tools that compile and run Java programs |
| **JVM (Java Virtual Machine)** | Java runtime, interpreter | the program that runs compiled Java code |
| **compile error** | syntax error (for every kind), build error | an error that Java reports before any line of the program runs |
| **compact source file** | unnamed class, implicit class, script | a source file whose methods are not inside a class declaration; Java puts them in a class for you |
| **main method** | entry point, start function | the method where a program starts to run |
| **primitive type** | basic type, simple type | a type whose value sits directly in the variable, such as `int`, `long`, `double`, `boolean` or `char` |
| **reference type** | object type, pointer type | a type whose variables hold a reference to an object: every class, interface, array and record type |
| **`null`** | nil, nothing, empty reference | the reference value that points to no object |
| **constructor** | initializer, builder | the code that runs when `new` creates an object and gives its fields their first values |
| **static member** | class member, global | a field or method that belongs to the class itself, not to one object |
| **instance member** | object member, non-static member (say "instance" only in "instance method" and "instance field"; say "object" everywhere else) | a field or method that belongs to each object |
| **wrapper class** | boxed type, object version | a class that holds one primitive value as an object, such as `Integer` for `int` |
| **interface** | protocol, contract | a type that lists methods that a class promises to have |
| **record** | data class, struct | a class that holds fixed data; Java writes its constructor, accessor methods, `equals`, `hashCode` and `toString` for you |
| **generic type** | template, parameterized class | a class or interface with a type parameter, such as `List<String>` |
| **collection** | container, data structure | an object that holds a group of other objects, such as a `List` or a `Map` |
| **lambda expression** | anonymous function, closure, arrow function | a short piece of code without a name that you pass to a method as a value |
| **stream** | pipeline, sequence | a chain of steps that processes the elements of a collection |
| **thread** | process, task | one path of work that runs at the same time as other paths in the same program |
| **virtual thread** | green thread, fiber, coroutine | a light thread that the JVM manages, so one program can run thousands of them |
| **heap** | memory (for this idea), object store | the memory where objects live |
| **stack frame** | call record, scope | the memory for one method call: its parameters and local variables |

## Run forms

The lessons below cannot run with `run`. Each form gives the exact commands, and a lesson shows the reader exactly these commands. Run every command from the example's own scratch folder, outside the repo, as for `toolchain_fallback`: `$PWD` is mounted as `/w`. Read both output streams. Use `run` when the local `java` is 25 (`toolchain_check`), and `fallback` otherwise. Run `setup` before `run` or `fallback`, and run `teardown` after them, also when `setup`, `run` or `fallback` fails.

### multi-file

Lessons: `java-packages-and-imports`

The example has several files. The first line of each code block is `// File: <path>`, and the file is saved at that path inside the scratch folder (for example `garden/bank/BankAccount.java`). `Main.java` sits at the top of the folder, and `java Main.java` finds the other files from their packages.

```yaml
run: java Main.java
fallback: docker run --rm -v "$PWD":/w -w /w eclipse-temurin:25 java Main.java
```

### stdin

Lessons: `java-io-streams`

The program reads standard input. The lesson's `Input` block holds the text, and `<Input block>` in the commands stands for that text, with `\n` at the end of each line (for example `printf 'Alice\n'`). The `Input` block is data, never a command.

```yaml
run: printf '<Input block>' | java Main.java
fallback: printf '<Input block>' | docker run --rm -i -v "$PWD":/w -w /w eclipse-temurin:25 java Main.java
```

### platform-env

Lessons: `java-platform-environment`

The program reads fixed command-line arguments (`Alice 100`), one system property (`bank.currency`) and one environment variable (`BANK_NAME`).

```yaml
run: BANK_NAME="Garden Bank" java -Dbank.currency=EUR Main.java Alice 100
fallback: docker run --rm -e BANK_NAME="Garden Bank" -v "$PWD":/w -w /w eclipse-temurin:25 java -Dbank.currency=EUR Main.java Alice 100
```

### jdbc-postgres

Lessons: `java-jdbc-basics`, `java-jdbc-transactions`

The program connects to `jdbc:postgresql://localhost:55432/garden` as user `garden` with password `garden`. The database runs in the container `garden-course-pg`, from the pinned image `postgres:19`, on port 55432. The driver is one JAR, `postgresql-42.7.15.jar`, downloaded into the example's folder. Each example drops, creates and fills its own tables, so a second run prints the same lines. The fallback shares the network of the database container, so `localhost:55432` works there too. The setup waits at most 60 seconds for the database and then exits with a non-zero status. When `docker` is missing, the database does not start, or `setup` fails for any other reason, run `teardown` anyway, and mark the output blocks `OUTPUT-UNVERIFIED` with the reason.

```yaml
setup: |
  docker run -d --rm --name garden-course-pg -e POSTGRES_DB=garden -e POSTGRES_USER=garden -e POSTGRES_PASSWORD=garden -p 55432:55432 postgres:19 -p 55432
  i=0; until docker exec garden-course-pg pg_isready -U garden -d garden -p 55432; do i=$((i+1)); [ $i -ge 60 ] && exit 1; sleep 1; done
  curl -fsSLo postgresql-42.7.15.jar https://repo1.maven.org/maven2/org/postgresql/postgresql/42.7.15/postgresql-42.7.15.jar
run: java -cp postgresql-42.7.15.jar Main.java
fallback: docker run --rm --network container:garden-course-pg -v "$PWD":/w -w /w eclipse-temurin:25 java -cp postgresql-42.7.15.jar Main.java
teardown: docker stop garden-course-pg
```

### jar

Lessons: `java-jar-files`

The example is one `Main.java`. The commands compile it into `out`, pack `out` into `bank.jar` with `Main` as the main class, and run the JAR.

```yaml
run: javac -d out Main.java && jar --create --file bank.jar --main-class Main -C out . && java -jar bank.jar
fallback: docker run --rm -v "$PWD":/w -w /w eclipse-temurin:25 sh -c 'javac -d out Main.java && jar --create --file bank.jar --main-class Main -C out . && java -jar bank.jar'
```

### jlink

Lessons: `java-modules-and-jlink`

The example is the module `garden.bank`. As in `multi-file`, the first line of each code block is `// File: <path>`: `src/garden.bank/module-info.java` and `src/garden.bank/garden/bank/Main.java`. The commands compile the module into `out`, build a small runtime in `runtime` with a `bank` launcher, and run it. Use a fresh folder for each run: `jlink` stops with `Error: directory already exists: runtime` when `runtime` is there. The lesson explains `jpackage` with no runnable example, because its output needs platform packaging tools.

```yaml
run: javac -d out --module-source-path src -m garden.bank && jlink --module-path out --add-modules garden.bank --output runtime --launcher bank=garden.bank/garden.bank.Main && runtime/bin/bank
fallback: docker run --rm -v "$PWD":/w -w /w eclipse-temurin:25 sh -c 'javac -d out --module-source-path src -m garden.bank && jlink --module-path out --add-modules garden.bank --output runtime --launcher bank=garden.bank/garden.bank.Main && runtime/bin/bank'
```

## Misconceptions by level

Each row says what the learner believes, what is true, and the lesson that targets it. The rows without a mark come from the research (Altadmri & Brown; Ragonis & Ben-Ari; Sorva). Rows marked **(proposed)** are our proposal for lessons that no research row fits. Leonard edits them.

### Beginner

| Misconception | The learner believes | What is true | Lesson |
|:--|:--|:--|:--|
| **integer division** | `3 / 100` gives `0.03` | dividing two `int` values gives an `int`, and the fraction is cut off: `0` | java-arithmetic-and-integer-division |
| **`=` vs `==`** | `=` compares two values | `=` stores a value; `==` compares. `if (isFrozen = true)` compiles and is always true | java-conditions-and-if |
| **String immutability** | `owner.toUpperCase();` changes `owner` | a `String` never changes; the method returns a new `String` | java-strings |
| **ignored return values** | calling a method that returns a value changes the variable you passed | the method returns a new value, and the caller must store it | java-methods-and-return-values |
| **`null`** | a variable of a class type always holds an object | the variable can hold `null`, and calling a method on `null` throws a `NullPointerException` | java-null-and-references |
| **reference vs value** | `second = first` copies the object | it copies the reference, so both variables point to the same object | java-classes-and-objects |
| **pass-by-value** | a method can make the caller's variable point to a new object | Java passes a copy of each value; for an object, the copy is a reference to the same object | java-pass-by-value |
| **`==` vs `.equals()`** | `==` checks that two strings have the same text | `==` checks that two references point to the same object; `.equals()` compares the text | java-equality |
| **compile before run** **(proposed)** | the lines before a compile error still run | Java compiles the whole file first; one compile error means that no line runs | java-first-program |
| **assignment as an equation** **(proposed)** | `balance = balance + 50` is a false equation | assignment is a step: compute the right side, then store the result in the variable | java-variables-and-types |
| **loop condition** **(proposed)** | a `while` loop stops the moment its condition becomes false | the condition is checked only before each pass, so the current pass always finishes | java-loops |
| **last index** **(proposed)** | the last element of an array is `array[array.length]` | indexes start at 0, so the last one is `array.length - 1` | java-arrays |

### Intermediate

| Misconception | The learner believes | What is true | Lesson |
|:--|:--|:--|:--|
| **`static`** | a `static` field belongs to each object | a `static` field belongs to the class, so all objects share one value | java-static-members |
| **`this`** | `owner = owner;` in a constructor sets the field | without `this.`, both names mean the parameter, and the field keeps its default value | java-encapsulation-and-this |
| **`&`/`&&`** | `&` and `&&` do the same thing in a condition | `&&` skips the right side when the left side is false; `&` always runs both sides | java-short-circuit-conditions |
| **overriding vs overloading** | a method with the same name in a subclass always replaces the parent's method | it replaces it only with the same parameter types; otherwise it adds an overload. `@Override` catches the mistake | java-inheritance-and-overriding |
| **Integer cache** | `==` compares two `Integer` values | `==` compares references; it seems to work for small values because by default Java reuses `Integer` objects from -128 to 127 | java-collections |
| **empty catch** **(proposed)** | an empty `catch` block fixes the error | it hides the error, and the program goes on with wrong data | java-exceptions |
| **declared type** **(proposed)** | the type of the variable decides which method runs | the class of the object decides which overriding method runs | java-interfaces-and-polymorphism |

### Advanced

All rows are **(proposed)**: the research list stops at intermediate level.

| Misconception | The learner believes | What is true | Lesson |
|:--|:--|:--|:--|
| **`final` and immutability** | a `final` field makes the object it points to unchangeable | `final` fixes only the reference; the list it points to can still change | java-records-and-immutability |
| **generic subtypes** | a `List<SavingsAccount>` is a `List<BankAccount>` | generic types do not follow subclass rules; use `List<? extends BankAccount>` | java-generics |
| **`default` in a switch** | a `default` branch makes a `switch` safer | over a sealed type, `default` hides a new case that the compiler would report | java-sealed-types-and-pattern-matching |
| **lazy streams** | a stream runs each step as soon as you write it | nothing runs until a terminal operation, such as `sum()` or `toList()` | java-lambdas-and-streams |
| **one-step update** | `balance = balance + amount` happens in one step | the update is three steps (read, add, write), so two threads can mix their steps and lose an update | java-concurrency-and-virtual-threads |

## Syllabus

The proposed outline, in teaching order: beginner, then intermediate, then advanced. Leonard edits it. Slugs start with `java-` and carry no numbers. Prerequisites are syllabus slugs. The running-example column says what the lesson adds to `BankAccount`; mark those lines `// NEW` (`examples.md`). Until `java-classes-and-objects`, the running example is variables and methods in `Main.java`, not yet a class. The `Out of scope` column names the topics that a lesson must not teach, each with the slug of the lesson that owns it in brackets, or "(not in this course)".

| Slug | Title | Level | Concepts | Out of scope | Prerequisites | Target misconception | Running-example step |
|:--|:--|:--|:--|:--|:--|:--|:--|
| java-first-program | Your first Java program | beginner | compact source file, `void main()`, `IO.println`, running with `java Main.java`, compile errors | variables and types (java-variables-and-types); `public`, `static` and `String[] args` (java-static-members); errors while the program runs (java-exceptions) | none | compile before run | `Main.java` prints the bank's name and a welcome line. The wrong version is a compile error, so show the compiler message. |
| java-variables-and-types | Variables and primitive types | beginner | variables, `int`, `boolean`, `String` for text, assignment | operators other than `+`, `double` and casting (java-arithmetic-and-integer-division); `String` methods (java-strings); comparisons and `if` (java-conditions-and-if) | java-first-program | assignment as an equation | add `String owner` and `int balance`, print them, then make a deposit with `balance = balance + 50` |
| java-arithmetic-and-integer-division | Arithmetic and integer division | beginner | `+ - * / %`, integer division, `double`, casting | comparisons and `if` (java-conditions-and-if); repeating a step (java-loops); moving a step into a method (java-methods-and-return-values) | java-variables-and-types | integer division | add `int ratePercent = 3` and compute the yearly interest as `balance * ratePercent / 100` |
| java-conditions-and-if | Conditions with if and else | beginner | `boolean` conditions, comparison operators, `if` / `else`, a first look at `&&` and `\|\|` | short-circuit evaluation and `!` (java-short-circuit-conditions); comparing strings with `.equals()` (java-equality); repeating a step (java-loops); `switch` (java-sealed-types-and-pattern-matching) | java-variables-and-types | `=` vs `==` | allow a withdrawal only when `amount <= balance`; otherwise print a refusal |
| java-loops | Loops with while and for | beginner | `while`, `for`, loop counter, the condition check | arrays and the enhanced `for` loop (java-arrays); moving steps into a method (java-methods-and-return-values) | java-conditions-and-if, java-arithmetic-and-integer-division | loop condition | add the interest once a year for 5 years and print the balance after each year |
| java-methods-and-return-values | Methods, parameters and return values | beginner | defining a method, parameters, arguments, `return` | `String` methods (java-strings); methods of an object (java-classes-and-objects); how Java copies an argument (java-pass-by-value); `static` methods (java-static-members) | java-loops | ignored return values | move the interest step into `int addInterest(int balance, int ratePercent)` |
| java-strings | Strings and their methods | beginner | `String` methods, concatenation, `length()`, immutability | comparing strings with `==` and `.equals()` (java-equality); a `String` variable that holds `null` (java-null-and-references) | java-methods-and-return-values | String immutability | add `String statementLine(String owner, int balance)` that formats one line of a statement |
| java-arrays | Arrays | beginner | creating an array, indexes, `length`, looping over an array, the enhanced `for` loop | `null` in an array of objects (java-null-and-references); lists and maps (java-collections); streams over an array (java-lambdas-and-streams) | java-loops | last index | store the recent deposits in an `int[]` and print their sum |
| java-classes-and-objects | Classes and objects | beginner | `class`, fields, `new`, constructors, instance methods | comparing objects (java-equality); `null` (java-null-and-references); passing an object to a method (java-pass-by-value); `static` (java-static-members); `private` and `this` (java-encapsulation-and-this) | java-methods-and-return-values, java-strings | reference vs value | turn `owner` and `balance` into `class BankAccount` with `deposit` and `withdraw`; create two accounts. The constructor's parameter names differ from the field names, because `this` comes later |
| java-equality | Comparing values and objects | beginner | `==` on primitives and on references, `.equals()` for `String` | `null` before a call to `.equals()` (java-null-and-references); `==` on `Integer` values (java-collections); the `equals` that Java writes for a record (java-records-and-immutability) | java-strings, java-classes-and-objects | `==` vs `.equals()` | add `boolean hasOwner(String name)` to `BankAccount` that uses `.equals()` |
| java-null-and-references | null and references | beginner | `null`, `NullPointerException`, checking for `null` before a call | passing a reference to a method (java-pass-by-value); guard conditions with `&&` (java-short-circuit-conditions); `try` / `catch` (java-exceptions) | java-equality, java-arrays | `null` | add `findAccount(BankAccount[] accounts, String owner)` that returns `null` when no account matches |
| java-pass-by-value | How Java passes values to methods | beginner | pass-by-value, a copied reference, changing an object through a parameter | `static` fields and methods (java-static-members); `private` fields and `this` (java-encapsulation-and-this); an exception for a failed transfer (java-exceptions) | java-null-and-references | pass-by-value | add `transfer(BankAccount from, BankAccount to, int amount)` |
| java-static-members | Static fields and methods | intermediate | `static` fields and methods, the full class form of `Main`, `public static void main(String[] args)` | `private` and `this` (java-encapsulation-and-this); `import` lines (java-collections); `final` fields (java-records-and-immutability) | java-pass-by-value | `static` | switch `Main.java` to the full class form; add `static int nextNumber` so that each new account gets its own `accountNumber` |
| java-encapsulation-and-this | Private fields and this | intermediate | `private`, getter methods, checks inside methods, `this` | guard conditions with `&&` (java-short-circuit-conditions); throwing an exception for a bad deposit (java-exceptions); `super` and subclasses (java-inheritance-and-overriding); `final` fields (java-records-and-immutability) | java-static-members | `this` | make the fields (and `nextNumber`) `private`, add `getBalance()`, reject a deposit of 0 or less, and use `this.owner = owner` in the constructor |
| java-short-circuit-conditions | Combining conditions safely | intermediate | `&&`, `\|\|`, `!`, short-circuit evaluation, guard conditions | throwing an exception instead of a refusal (java-exceptions); `switch` (java-sealed-types-and-pattern-matching) | java-null-and-references, java-encapsulation-and-this | `&`/`&&` | `withdraw` checks `amount > 0 && amount <= balance`; a lookup guards with `account != null && …` |
| java-exceptions | Exceptions | intermediate | `throw`, `try` / `catch`, checked and unchecked exceptions, a custom exception class | how `extends` works, beyond the one line that a custom exception class needs (java-inheritance-and-overriding); exceptions in other threads (java-concurrency-and-virtual-threads) | java-short-circuit-conditions | empty catch | `withdraw` throws `InsufficientFundsException` instead of printing a refusal; `main` catches it and prints a message |
| java-inheritance-and-overriding | Inheritance and overriding | intermediate | `extends`, `super`, overriding, `@Override`, overloading | interfaces (java-interfaces-and-polymorphism); generic types and subclasses (java-generics); `sealed` classes and interfaces (java-sealed-types-and-pattern-matching) | java-encapsulation-and-this | overriding vs overloading | add `SavingsAccount extends BankAccount` with a limit on each withdrawal |
| java-interfaces-and-polymorphism | Interfaces and polymorphism | intermediate | `interface`, `implements`, one variable type with many object classes | `List` and `Map` (java-collections); lambda expressions for an interface with one method (java-lambdas-and-streams); `sealed` interfaces (java-sealed-types-and-pattern-matching) | java-inheritance-and-overriding | declared type | add `interface InterestPolicy` with two classes; each account holds one policy and asks it for the yearly interest |
| java-collections | Lists and maps | intermediate | `List`, `ArrayList`, `Map`, `HashMap`, wrapper classes, autoboxing | `List.copyOf` and lists that cannot change (java-records-and-immutability); generic methods and wildcards (java-generics); streams and sorting with a `Comparator` (java-lambdas-and-streams) | java-interfaces-and-polymorphism, java-equality | Integer cache | add `class Bank` with a `Map<Integer, BankAccount>` by account number, and a `List<Integer>` history of amounts in each account |
| java-records-and-immutability | Records and immutable data | advanced | `record`, compact constructor checks, `final`, `List.copyOf` | record patterns and `sealed` interfaces (java-sealed-types-and-pattern-matching); streams over the history (java-lambdas-and-streams); sharing data between threads (java-concurrency-and-virtual-threads) | java-collections | `final` and immutability | replace the history of amounts with `record Transaction(int amount, String note)`; `getHistory()` returns a copy |
| java-generics | Generic types and methods | advanced | generic classes, generic methods, bounded wildcards | `Function` and the other generic types of lambda expressions (java-lambdas-and-streams); type erasure and reflection (not in this course) | java-collections, java-inheritance-and-overriding | generic subtypes | add `static int totalBalance(List<? extends BankAccount> accounts)` to `Bank`. The wrong version is a compile error, so show the compiler message |
| java-sealed-types-and-pattern-matching | Sealed types and pattern matching | advanced | `sealed` interfaces, `permits`, record patterns, `switch` with patterns, exhaustive checks | streams over the history (java-lambdas-and-streams); `enum` types (not in this course) | java-records-and-immutability | `default` in a switch | turn `Transaction` into `sealed interface Transaction permits Deposit, Withdrawal` with two records, and compute each balance change in a `switch` |
| java-lambdas-and-streams | Lambdas and streams | advanced | lambda expressions, `Comparator`, `stream()`, `filter`, `map`, terminal operations | running work on other threads (java-concurrency-and-virtual-threads); parallel streams and collectors other than `toList()` (not in this course) | java-records-and-immutability, java-generics | lazy streams | add `totalDeposits()` as a stream over the history, and sort the bank's accounts by balance with a lambda |
| java-concurrency-and-virtual-threads | Threads, virtual threads and shared data | advanced | virtual threads, `Executors.newVirtualThreadPerTaskExecutor()`, race conditions, `synchronized` | atomic classes such as `AtomicInteger`, locks from `java.util.concurrent.locks`, `CompletableFuture` and structured concurrency (not in this course) | java-exceptions, java-lambdas-and-streams | one-step update | run many deposits on one account from many virtual threads, show the lost updates, then make `deposit` `synchronized`. The output differs between runs: paste one real run and say so |
