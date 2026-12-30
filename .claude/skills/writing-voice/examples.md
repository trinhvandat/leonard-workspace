# Examples — how and when to show code

Load this file when a piece has code. The rules come from learning research: worked examples (Sweller), subgoal labels (Margulieux et al. 2012), PRIMM (Sentance), cognitive conflict (Ma et al.) and atoms of confusion (Langhout & Aniche).

This file is language-neutral. Eight things come from the course file `courses/<course>.md`:

- `language`: the language, and also the code-fence language.
- `version`: the version that every example must run on.
- `toolchain_check`: the command that prints the local version; compare it with `version`.
- `runnable`: what a complete example looks like in that language.
- `run`: the command that runs one example file.
- `toolchain_fallback`: the command that runs one example file when the local toolchain cannot.
- `toolchain_fallback_check`: the command that prints the version that `toolchain_fallback` runs.
- `running_example`: the domain that grows across the course.

The samples below are Java-like pseudo-code in a `text` fence. Their shape matters, not their syntax. Never copy their syntax. Write every real example in the course's `runnable` form, with its main method and its print call. In a real lesson, use the course's `language` as the fence language. A blog post has no course file: state the language and version in the text when they matter.

## Order

For each concept, use this order (the research has no settled order; this order is our call):

1. **Concept framing:** one or two sentences that name the concept and say what problem it solves.
2. **Worked example:** the code, then its real output.
3. **Explanation:** point back to the example by its subgoal labels or line numbers. For example: "Step 2 adds each price to `totalPrice`."

Do not explain the whole concept before the reader sees any code. Do not show code without a framing sentence first.

In a course lesson, each section then has an optional Common error (see "Common error") and its practice task (see "Worked example and practice"), in that order.

## Worked example and practice

- Each new concept gets **one fully worked example**, then **one practice task that differs in one feature**.
- In a course lesson, this practice task ends its body section. It has no `Hint:` line and no entry in `## Answers`. The closing `## Practice` tasks are a different kind: they combine the lesson's concepts (`course.md`).
- A beginner learns more from studying a full solution than from solving a problem from scratch (the worked-example effect). The practice task then checks that the idea transfers.
- Change one thing only. If the worked example adds prices, the practice task can ask for the highest price. Keep the same data and the same steps.
- How much help to give depends on the level: faded examples and reorder tasks at intermediate level, problem first at advanced level. `course.md` holds the level table. A blog post counts as advanced.

## Subgoal labels

- Put **2–5 subgoal labels** inside each worked example (the first complete example of a concept), as comments: `// 1. Read input`. An example with only one step has one label. Code in the wrong and fixed versions, in a Common error, in practice tasks, in `## Check yourself` and in `## Answers` needs no labels.
- A label names the purpose of a group of lines, not what one line does.
- **Reuse the same labels across lessons**, so the reader learns the pattern and not only the code. The standard set is:

  | Label | Use for |
  |---|---|
  | `Read input` | getting or setting up the data |
  | `Validate` | checking the data before you use it |
  | `Compute` | the work itself |
  | `Print` | showing the result |

  Keep the label names the same. Number the labels in the order they appear in the sample, and skip the ones the sample does not need. A course file may add labels for its own patterns.
- Advanced lessons and blog posts do not use subgoal labels (see the level table in `course.md`).

## Runnable code and real output

- **Runnable:** each example is complete in the course's `runnable` form. If it is not complete, mark it clearly as a fragment of a named earlier file: "Add these lines to `<file name>` from [[<earlier-slug>]]."
- **Short:** 25 lines or fewer, with one new concept per snippet. Leave out everything the lesson does not teach.
- **Full English identifiers:** `totalPrice`, not `tp`.
- **Always show the real output** in its own block, right after each complete example in the body and each code answer in `## Answers`: right after the code, or right after the `Input` block when there is one (a `text` block, below a plain line `Input:`, that holds the standard input which the course file's run form feeds the program). A `## Check yourself` question shows no output: its answer holds the output. A **code answer** is the answer to a `## Check yourself` question that shows complete code and asks what it prints or which message it gives; it holds the real output block. An answer that names a line, a fix or a rule has none. A question may quote one line of a real message as its subject, copied from a real run; that is not an output block.
- **The code must compile and run.** Run every complete example and paste its real output. Use the first toolchain in this order that works:
  1. **Local:** run the course's `toolchain_check` and compare the version it prints with `version`. When they match, run each example with the `run` command.
  2. **Fallback:** when the local toolchain is missing or its version differs, run `toolchain_fallback_check` and compare its version with `version`. When they match, run each example with `toolchain_fallback`, from the folder that holds the example file.
  3. **Unverified:** only when neither step works (for example, the fallback tool is not installed, does not start, or prints a different version), write the output you expect from reading the code.
- For each output from step 3, put this MDX comment directly above that output block, and list every unverified block in your draft report so it is run before publishing. The reason names what failed in steps 1 and 2:

  ```mdx
  {/* OUTPUT-UNVERIFIED: <reason> */}
  ```

- **Never present guessed output as real.** That rule also covers error messages, stack traces and timings. Expected output without the `OUTPUT-UNVERIFIED` marker looks real, and if it is wrong, it teaches the reader something false.
- **Output that varies between runs:** prefer output that is the same on every run. When the program's nature makes it vary (thread scheduling, timing, the current time or a hash code that the lesson must show), paste one real run. Put this MDX comment directly above the block, and say in the text that the reader's lines will differ:

  ```mdx
  {/* OUTPUT-VARIES: <what varies> */}
  ```

  The marker never replaces a run, and it never covers a line that is the same on every run.

A complete worked example, with its output:

```text
public class Main {
    public static void main(String[] args) {
        // 1. Read input
        int[] prices = {120, 80, 45};

        // 2. Compute
        int totalPrice = 0;
        for (int i = 0; i < prices.length; i++) {
            totalPrice = totalPrice + prices[i];
        }

        // 3. Print
        System.out.println("Total: " + totalPrice);
    }
}
```

```text
Total: 245
```

## Predict first

- At least once per lesson, ask the reader to predict before you show the output: "What will this print? Decide before you read on."
- Then show the output, and explain any surprise. This order follows PRIMM: predict → run → investigate → modify → make.
- Prediction makes the reader build a model of the code. If the prediction is wrong, the reader sees exactly where the model failed.
- Choose code where a wrong prediction is likely and useful, for example code that touches the lesson's target misconception.

## Wrong, then right

For the lesson's target misconception (the course file lists them by level), show the mistake before the fix:

1. The buggy code, with the wrong line marked `// ❌ compiles, but wrong`. When the wrong version does not compile, mark it `// ❌ compile error` instead.
2. Its output or the compiler's error message, from a real run. If you cannot run it, follow the `OUTPUT-UNVERIFIED` rule above.
3. One sentence that names the cause.
4. The fixed code and its output, under the same rule as step 2.

Seeing a wrong result first creates a conflict with the reader's model, and that conflict makes the fix stick.

```text
public class Main {
    public static void main(String[] args) {
        int[] prices = {120, 80, 45};

        int totalPrice = 0;
        for (int i = 1; i < prices.length; i++) { // ❌ compiles, but wrong
            totalPrice = totalPrice + prices[i];
        }

        System.out.println("Total: " + totalPrice);
    }
}
```

```text
Total: 125
```

The cause, in one sentence: the first index is 0, so a loop that starts at 1 skips the first price.

```text
public class Main {
    public static void main(String[] args) {
        int[] prices = {120, 80, 45};

        int totalPrice = 0;
        for (int i = 0; i < prices.length; i++) {
            totalPrice = totalPrice + prices[i];
        }

        System.out.println("Total: " + totalPrice);
    }
}
```

```text
Total: 245
```

## Common error

A **Common error** shows one slip that learners often make with a section's concept, and the real message that the compiler or the runtime prints for it. The reader learns to read an error message instead of fearing it. A body section of a lesson has 0–1 Common error, after the explanation and before the practice task.

A Common error is separate from the lesson's target misconception:

- The target misconception is a wrong belief, taught in three places with "Wrong, then right" (`course.md`). A Common error is a slip that gives a message, such as a misspelt name or a missing bracket.
- A Common error is not a second misconception. Do not put one in the section that holds the "Wrong, then right" sequence.
- Do not write a Common error as a blockquote. The `**Common mistake:**` callout belongs to the misconception.

A Common error has four parts, in this order:

1. **The wrong code:** a paragraph that starts with `**Common error:**` and names the slip in one sentence. Then the complete example with the wrong line marked as in "Wrong, then right". Keep the example complete, so that a reviewer can run it again.
2. **The message:** the whole message from a real run, in its own `text` block. Do not shorten it or change it. If no toolchain in the order above can run the code, leave the Common error out. It is optional, and a guessed message teaches the reader something false.
3. **How to read the message:** 2–4 sentences that go through the message from the top. Name where the error is (the file and the line number), what kind of error it is, and what the detail lines show (for example, the `^` mark and the name that is wrong).
4. **The fix:** one sentence that names the cause, then the fixed line in its own code block. The fixed line is a fragment of the example above it, so it has no output block.

A Common error, as a model. The message comes from a real run of this code:

**Common error:** you misspell the name of a variable.

```text
public class Main {
    public static void main(String[] args) {
        int[] prices = {120, 80, 45};

        int totalPrice = 0;
        for (int i = 0; i < prices.length; i++) {
            totalPrice = totalPrice + prices[i];
        }

        System.out.println("Total: " + totalPrise); // ❌ compile error
    }
}
```

```text
Main.java:10: error: cannot find symbol
        System.out.println("Total: " + totalPrise); // ❌ compile error
                                       ^
  symbol:   variable totalPrise
  location: class Main
1 error
error: compilation failed
```

The first line gives the file, the line number and the kind of error: on line 10, the compiler cannot find a name. The next line repeats line 10, and the `^` mark below it points to the start of the unknown name. The `symbol:` line names the unknown name, `totalPrise`, and the `location:` line names the class where the compiler looked for it.

The cause: the name in the print call does not match the name of the variable. Write the name in the same way as in its declaration:

```text
        System.out.println("Total: " + totalPrice);
```

## Beginner-safe code

At beginner level, avoid the "atoms of confusion": small patterns that readers often misread.

- No `x++` inside expressions. Put the increment on its own line, or in the loop header.
- No ternaries. Write an `if` / `else`.
- No `if` without braces.
- No chained assignment (`a = b = 0`).
- No clever one-liners. Use one step per line, and name each step with a variable.

From intermediate level, these patterns may appear, but only when the lesson teaches them.

## Running example

- One running example grows across the whole course. The course file names it in its `running_example` parameter.
- Each lesson adds to it, and marks every new line with `// NEW` in the worked example that grows it, not in copies for "wrong, then right" or for questions. In the first lesson of a course, mark the lines that the syllabus step names. The reader then sees what changed:

```text
public class Main {
    public static void main(String[] args) {
        // 1. Read input
        int[] prices = {120, 80, 45};

        // 2. Compute
        int totalPrice = 0;
        int count = 0; // NEW
        for (int i = 0; i < prices.length; i++) {
            totalPrice = totalPrice + prices[i];
            count = count + 1; // NEW
        }

        // 3. Print
        System.out.println("Total: " + totalPrice);
        System.out.println("Items: " + count); // NEW
    }
}
```

```text
Total: 245
Items: 3
```

- Use "we" while you build the running example together with the reader ("Now we add a counter").
- A blog post has no running example. Pick one concrete thing and follow it through the post.
