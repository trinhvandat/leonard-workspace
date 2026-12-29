import { describe, expect, it } from "vitest";
import type { CliDeps } from "./cli.ts";
import { runCli } from "./cli.ts";

function deps(files: Record<string, string>): { d: CliDeps; out: string[]; err: string[] } {
  const out: string[] = [];
  const err: string[] = [];
  return {
    out,
    err,
    d: {
      readFile: (p: string) => {
        if (!(p in files)) throw new Error("ENOENT");
        return files[p];
      },
      listNotes: () => Object.keys(files).sort(),
      out: (t: string) => out.push(t),
      err: (t: string) => err.push(t),
    },
  };
}

describe("runCli", () => {
  it("lints all notes when given no args and exits 0 even with findings", () => {
    const { d, out } = deps({ "content/notes/b.mdx": "Just go.", "content/notes/a.mdx": "Go." });
    expect(runCli([], d)).toBe(0);
    expect(out.join("\n").indexOf("a.mdx")).toBeLessThan(out.join("\n").indexOf("b.mdx"));
  });

  it("reports an unreadable path on stderr, keeps going, exits 0", () => {
    const { d, out, err } = deps({ "ok.mdx": "Go." });
    expect(runCli(["missing.mdx", "ok.mdx"], d)).toBe(0);
    expect(err).toEqual(["prose-lint: cannot read missing.mdx"]);
    expect(out.join("\n")).toContain("ok.mdx — no warnings");
  });

  it("lints exactly the given args, in the order given", () => {
    const { d, out } = deps({ "a.mdx": "Go.", "b.mdx": "Go too." });
    expect(runCli(["b.mdx", "a.mdx"], d)).toBe(0);
    expect(out).toHaveLength(2);
    expect(out[0]).toContain("b.mdx");
    expect(out[1]).toContain("a.mdx");
  });
});
