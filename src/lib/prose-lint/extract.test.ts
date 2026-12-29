import { describe, expect, it } from "vitest";
import { extractProse } from "./extract.ts";

/**
 * Lines 18-31 of content/notes/how-the-garden-ships.mdx, copied verbatim:
 * the <ArchitectureDiagram> block with multi-line props and nested children.
 * No line here should ever produce a "text" line.
 */
const ARCH_FIXTURE = `<ArchitectureDiagram
  title="the big picture"
  caption="Follow the arrows: that is the path of one request. Everything inside the VPS box runs as a container."
>
  <ArchNode label="browser" sub="a visitor" />
  <ArchNode label="Cloudflare" sub="DNS · HTTPS" tone="attention" />
  <ArchBox label="VPS">
    <ArchNode label="Caddy" sub="routes by hostname" tone="highlight" />
    <ArchGroup>
      <ArchNode label="leonard-garden" sub="this site" tone="accent" />
      <ArchNode label="next service" sub="room for more" idle />
    </ArchGroup>
  </ArchBox>
</ArchitectureDiagram>`;

describe("extractProse", () => {
  it("drops frontmatter but keeps original line numbers", () => {
    const out = extractProse("---\ntitle: 'x'\n---\n\nHello there.\n");
    expect(out.find((l) => l.kind === "text")).toEqual({
      line: 5,
      text: "Hello there.",
      kind: "text",
    });
  });

  it("blanks fenced code with ``` and ~~~", () => {
    const src = "A.\n```java\nint don't = 1;\n```\n~~~\njust\n~~~\nB.";
    expect(
      extractProse(src)
        .filter((l) => l.kind === "text")
        .map((l) => l.text),
    ).toEqual(["A.", "B."]);
  });

  it("blanks multi-line JSX elements, nested children and comments", () => {
    const src = [
      "Before.",
      "<FlowDiagram",
      "  steps={[",
      "    { label: 'check', sub: 'just tests' },",
      "  ]}",
      "/>",
      '<ArchitectureDiagram title="x">',
      '  <ArchNode label="browser" sub="a visitor" />',
      "</ArchitectureDiagram>",
      "{/* NEEDS-DIAGRAM(memory-model, #24): simply two arrows */}",
      "import X from './x'",
      "After.",
    ].join("\n");
    expect(
      extractProse(src)
        .filter((l) => l.kind === "text")
        .map((l) => [l.line, l.text]),
    ).toEqual([
      [1, "Before."],
      [12, "After."],
    ]);
  });

  it("strips markdown syntax and classifies lines", () => {
    const out = extractProse(
      "## The big picture\n- **Caddy** is the `front` door, see [docs](https://x.dev).\n> Use [[idempotency-keys]] here.",
    );
    expect(out.map((l) => [l.kind, l.text])).toEqual([
      ["heading", "The big picture"],
      ["list", "Caddy is the code door, see docs."],
      ["text", "Use idempotency-keys here."],
    ]);
  });

  it("produces no text lines for the diagram section of how-the-garden-ships", () => {
    expect(extractProse(ARCH_FIXTURE).filter((l) => l.kind !== "blank")).toEqual([]);
  });

  it("blanks markdown table rows", () => {
    const src = [
      "Before.",
      "| Term | Plain meaning | Example |",
      "|---|---|---|",
      "| object | a value that holds data | a BankAccount |",
      "After.",
    ].join("\n");
    expect(
      extractProse(src)
        .filter((l) => l.kind === "text")
        .map((l) => [l.line, l.text]),
    ).toEqual([
      [1, "Before."],
      [5, "After."],
    ]);
  });

  it("keeps a pipe inside prose", () => {
    const out = extractProse("Use a | b here.");
    expect(out.filter((l) => l.kind === "text").map((l) => l.text)).toEqual(["Use a | b here."]);
  });
});
