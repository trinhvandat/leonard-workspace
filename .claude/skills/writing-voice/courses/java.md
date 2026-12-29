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
topic: java-course
running_example: BankAccount
```

Decision: beginner lessons use the compact source file form, because it removes `public`, `static` and `String[] args` before the learner can understand them; `java-static-members`, the first intermediate lesson, switches to the full class form and explains each word.

The switch must come before `java-encapsulation-and-this`. In a compact source file, `BankAccount` is nested inside the class that Java creates for the file, so Java does not stop `main` from using a `private` field. In the full class form, `BankAccount` is its own top-level class, and `private` works as the lesson says.

How to read the parameters:

- **`toolchain_check`:** `java -version` prints to stderr, so read both output streams. Its first line looks like `openjdk version "25.0.1" 2025-10-21` (or `java version "25" …` for an Oracle JDK). Compare the first number in the quotes with `version`. A different number (for example `"21.0.9"`) or a missing `java` command means the output cannot be verified: follow `SKILL.md` rule 7 and mark each output block with `{/* OUTPUT-UNVERIFIED: <reason> */}`. Do not change the code to fit an older JDK.
- **`run`:** save the example as `Main.java` in a scratch folder, outside the repo, and run `java Main.java` there. A fragment ("Add these lines to `Main.java` from [[<earlier-slug>]]") runs inside the full earlier file.
- **Amounts:** the running example stores money as whole numbers in an `int` (no cents). `double` never holds money in this course.

## Terms

These terms add to `glossary.md`. Use them with the same spelling and capitals every time.

| Use | Not | Short definition |
|:--|:--|:--|
| **method** | function (Java has no function outside a class) | a named block of code that belongs to a class or an object. In Java, use "method" for every function |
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
| **instance member** | object member, non-static member | a field or method that belongs to each object. Say "instance" only in "instance method" and "instance field"; say "object" everywhere else |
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

The proposed outline, in teaching order: beginner, then intermediate, then advanced. Leonard edits it. Slugs start with `java-` and carry no numbers. Prerequisites are syllabus slugs. The running-example column says what the lesson adds to `BankAccount`; mark those lines `// NEW` (`examples.md`). Until `java-classes-and-objects`, the running example is variables and methods in `Main.java`, not yet a class.

| Slug | Title | Level | Concepts | Prerequisites | Target misconception | Running-example step |
|:--|:--|:--|:--|:--|:--|:--|
| java-first-program | Your first Java program | beginner | compact source file, `void main()`, `IO.println`, running with `java Main.java`, compile errors | none | compile before run | `Main.java` prints the bank's name and a welcome line. The wrong version is a compile error, so show the compiler message. |
| java-variables-and-types | Variables and primitive types | beginner | variables, `int`, `boolean`, `String` for text, assignment | java-first-program | assignment as an equation | add `String owner` and `int balance`, print them, then make a deposit with `balance = balance + 50` |
| java-arithmetic-and-integer-division | Arithmetic and integer division | beginner | `+ - * / %`, integer division, `double`, casting | java-variables-and-types | integer division | add `int ratePercent = 3` and compute the yearly interest as `balance * ratePercent / 100` |
| java-conditions-and-if | Conditions with if and else | beginner | `boolean` conditions, comparison operators, `if` / `else`, a first look at `&&` and `\|\|` | java-variables-and-types | `=` vs `==` | allow a withdrawal only when `amount <= balance`; otherwise print a refusal |
| java-loops | Loops with while and for | beginner | `while`, `for`, loop counter, the condition check | java-conditions-and-if, java-arithmetic-and-integer-division | loop condition | add the interest once a year for 5 years and print the balance after each year |
| java-methods-and-return-values | Methods, parameters and return values | beginner | defining a method, parameters, arguments, `return` | java-loops | ignored return values | move the interest step into `int addInterest(int balance, int ratePercent)` |
| java-strings | Strings and their methods | beginner | `String` methods, concatenation, `length()`, immutability | java-methods-and-return-values | String immutability | add `String statementLine(String owner, int balance)` that formats one line of a statement |
| java-arrays | Arrays | beginner | creating an array, indexes, `length`, looping over an array, the enhanced `for` loop | java-loops | last index | store the recent deposits in an `int[]` and print their sum |
| java-classes-and-objects | Classes and objects | beginner | `class`, fields, `new`, constructors, instance methods | java-methods-and-return-values, java-strings | reference vs value | turn `owner` and `balance` into `class BankAccount` with `deposit` and `withdraw`; create two accounts. The constructor's parameter names differ from the field names, because `this` comes later |
| java-equality | Comparing values and objects | beginner | `==` on primitives and on references, `.equals()` for `String` | java-strings, java-classes-and-objects | `==` vs `.equals()` | add `boolean hasOwner(String name)` to `BankAccount` that uses `.equals()` |
| java-null-and-references | null and references | beginner | `null`, `NullPointerException`, checking for `null` before a call | java-equality, java-arrays | `null` | add `findAccount(BankAccount[] accounts, String owner)` that returns `null` when no account matches |
| java-pass-by-value | How Java passes values to methods | beginner | pass-by-value, a copied reference, changing an object through a parameter | java-null-and-references | pass-by-value | add `transfer(BankAccount from, BankAccount to, int amount)` |
| java-static-members | Static fields and methods | intermediate | `static` fields and methods, the full class form of `Main`, `public static void main(String[] args)` | java-pass-by-value | `static` | switch `Main.java` to the full class form; add `static int nextNumber` so that each new account gets its own `accountNumber` |
| java-encapsulation-and-this | Private fields and this | intermediate | `private`, getter methods, checks inside methods, `this` | java-static-members | `this` | make the fields (and `nextNumber`) `private`, add `getBalance()`, reject a deposit of 0 or less, and use `this.owner = owner` in the constructor |
| java-short-circuit-conditions | Combining conditions safely | intermediate | `&&`, `\|\|`, `!`, short-circuit evaluation, guard conditions | java-null-and-references, java-encapsulation-and-this | `&`/`&&` | `withdraw` checks `amount > 0 && amount <= balance`; a lookup guards with `account != null && …` |
| java-exceptions | Exceptions | intermediate | `throw`, `try` / `catch`, checked and unchecked exceptions, a custom exception class | java-short-circuit-conditions | empty catch | `withdraw` throws `InsufficientFundsException` instead of printing a refusal; `main` catches it and prints a message |
| java-inheritance-and-overriding | Inheritance and overriding | intermediate | `extends`, `super`, overriding, `@Override`, overloading | java-encapsulation-and-this | overriding vs overloading | add `SavingsAccount extends BankAccount` with a limit on each withdrawal |
| java-interfaces-and-polymorphism | Interfaces and polymorphism | intermediate | `interface`, `implements`, one variable type with many object classes | java-inheritance-and-overriding | declared type | add `interface InterestPolicy` with two classes; each account holds one policy and asks it for the yearly interest |
| java-collections | Lists and maps | intermediate | `List`, `ArrayList`, `Map`, `HashMap`, wrapper classes, autoboxing | java-interfaces-and-polymorphism, java-equality | Integer cache | add `class Bank` with a `Map<Integer, BankAccount>` by account number, and a `List<Integer>` history of amounts in each account |
| java-records-and-immutability | Records and immutable data | advanced | `record`, compact constructor checks, `final`, `List.copyOf` | java-collections | `final` and immutability | replace the history of amounts with `record Transaction(int amount, String note)`; `getHistory()` returns a copy |
| java-generics | Generic types and methods | advanced | generic classes, generic methods, bounded wildcards | java-collections, java-inheritance-and-overriding | generic subtypes | add `static int totalBalance(List<? extends BankAccount> accounts)` to `Bank`. The wrong version is a compile error, so show the compiler message |
| java-sealed-types-and-pattern-matching | Sealed types and pattern matching | advanced | `sealed` interfaces, `permits`, record patterns, `switch` with patterns, exhaustive checks | java-records-and-immutability | `default` in a switch | turn `Transaction` into `sealed interface Transaction permits Deposit, Withdrawal` with two records, and compute each balance change in a `switch` |
| java-lambdas-and-streams | Lambdas and streams | advanced | lambda expressions, `Comparator`, `stream()`, `filter`, `map`, terminal operations | java-records-and-immutability, java-generics | lazy streams | add `totalDeposits()` as a stream over the history, and sort the bank's accounts by balance with a lambda |
| java-concurrency-and-virtual-threads | Threads, virtual threads and shared data | advanced | virtual threads, `Executors.newVirtualThreadPerTaskExecutor()`, race conditions, `synchronized` | java-exceptions, java-lambdas-and-streams | one-step update | run many deposits on one account from many virtual threads, show the lost updates, then make `deposit` `synchronized`. The output differs between runs: paste one real run and say so |
