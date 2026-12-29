# Diagrams — when a picture earns its place

Load this file when a concept has runtime state. The rules come from research on notional machines (Sorva; Dagstuhl 19281; Guo's Python Tutor), on variable metaphors (Hermans et al.) and on multimedia learning (Mayer).

A diagram in a note is UI, so it follows the `design-system` contract: use only the components in `src/system-design/mdx/mdxComponents.tsx`. **Never draw ASCII art or raw SVG in a note.** When no component fits, leave a marker (see "When nothing fits").

## When to draw

- **Draw what the machine does at runtime, not syntax.** A good diagram shows state that the code hides: which value a variable holds, where a reference points, which call is running.
- **Required** when the lesson involves aliasing, references, recursion, or mutation through a method parameter. Code plus output does not show these ideas, and readers build wrong models of them.
- **Skip** when code plus output already shows everything: syntax, naming, formatting, or a single assignment that the output confirms.
- How often to draw depends on the level: every state change at beginner level, only new runtime ideas at intermediate level, rarely at advanced level. `course.md` holds the level table. A blog post counts as advanced.

## How to draw runtime state

- **Primitives are boxes holding a value.** One box holds one value, never two.
- **References are arrows to heap objects.** An object is never drawn inside a variable's box. The object sits on the heap side, and the variable's box holds only the arrow.
- **Reassignment:** cross out the old value, or redraw the arrow. The reader must see that the old value is gone.
- **State over time is 3–6 numbered steps.** Each step shows the state after one line or one call. More than 6 steps means the example is too long.
- **Layout:** stack frames on the left, heap objects on the right, the same layout every time.
- **Call stack:** vertical frames, each with its own parameters and local variables. A `return` removes the top frame and sends the value back to the caller.
- **Classes and inheritance:** a simplified class box with a hollow-triangle arrow to the parent.
- **Object state over steps:** a table of field values, with one row per step. A `Figure` can hold this table today (see the component map).
- Use the same names in the diagram as in the code, and place the diagram right after the code it explains.

## Clarity limits

- **About 7 labelled elements at most.** Leave out anything the lesson does not teach. No decoration.
- **Labels on the diagram**, next to the thing they name. No separate legend.
- **Colour (the component `tone`) only for the one thing that changed.** Every other element keeps the default `neutral` tone.
- **The caption says what to notice, in 1–2 sentences.** It does not repeat the labels. A good caption: "Only `b` changed, but both names now show the new value."
- Each caption and label follows `voice.md`, like any other sentence.

## Component map

These components exist today (rows from `src/system-design/REGISTRY.md`). Use them by name in MDX, with no import. `tone` is one of `accent`, `attention`, `highlight` or `neutral` (the default).

| Component | Use it for | Props |
|---|---|---|
| `Figure` | the shell for any other diagram content, for example a table of values per step. The other three components already sit inside a `Figure`, so never wrap them in one. | `title?`, `caption?`, `children` |
| `FlowDiagram` | control flow and pipelines: the steps of a process in order, a request path, a loop's stages | `steps: FlowStep[]` (each step: `label`, `sub?`, `zone?`, `tone?`, `muted?`), `title?`, `caption?`, `animate?` (default on) |
| `ArchitectureDiagram` | systems: services, boundaries and the path of one request | `title?`, `caption?`, `animate?`, children: `ArchNode` (`label`, `sub?`, `tone?`, `idle?`), `ArchBox` (`label`, children, `idle?`), `ArchGroup` (children that the previous item fans out to) |
| `CompareStacks` | side-by-side comparisons: before / after, two approaches, layers of "what runs where" | `columns: StackColumn[]` (each column: `title`, `layers` with `label`, `sub?`, `tone?`, `muted?`, and `note?`), `title?`, `caption?` |

A `FlowDiagram` for a loop:

```mdx
<FlowDiagram
  title="one pass of the loop"
  caption="The check runs before every pass, so an empty list skips the body."
  animate={false}
  steps={[
    { label: 'check', sub: 'i < length' },
    { label: 'body', sub: 'add the price' },
    { label: 'step', sub: 'i = i + 1', tone: 'highlight' },
  ]}
/>
```

A `Figure` holding a table of values per step. Leave a blank line around the table, so MDX reads it as Markdown:

```mdx
<Figure title="totalPrice, step by step" caption="The total grows by one price on each pass.">

| Step | `i` | `totalPrice` |
|---|---|---|
| 1 | 0 | 120 |
| 2 | 1 | 200 |
| 3 | 2 | 245 |

</Figure>
```

There is no component yet for a memory model (stack and heap), a step sequence with arrows, a call stack or a class diagram. [Issue #24](https://github.com/trinhvandat/leonard-workspace/issues/24) tracks them. Until they exist, use the marker below.

## When nothing fits

Do not draw ASCII or SVG, and do not misuse a component for a picture it cannot show. Insert an MDX comment at the spot where the diagram belongs, in exactly this format:

```mdx
{/* NEEDS-DIAGRAM(<kind>, #24): <what it must show> */}
```

- `<kind>` is one of `memory-model`, `step-sequence`, `call-stack` or `class-diagram`.
- `<what it must show>` names the variables, the objects and the one change the reader must notice.
- Example: `{/* NEEDS-DIAGRAM(memory-model, #24): a and b point to the same Dog; b.name = "Max" changes both */}`
- Write the text around the marker so the lesson still makes sense without the picture. Say in words what the diagram will show.
- The `prose-reviewer` agent lists every `NEEDS-DIAGRAM` marker, so the missing diagrams are easy to find later. Report each marker in your draft report, too.
