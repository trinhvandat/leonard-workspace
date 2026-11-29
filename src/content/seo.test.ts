import { describe, expect, it } from "vitest";
import { excerpt, feedItems, sitemapEntries } from "./seo";
import { makeNote, sampleNotes } from "./fixtures";

const BASE = "https://garden.example";

describe("excerpt", () => {
  it("strips markdown, code and wiki-link syntax to plain text", () => {
    const raw =
      "# Heading\n\nSome **bold** and `code` linking [[alpha]] and [text](https://x.com).";
    const out = excerpt(raw);
    expect(out).toBe("Heading Some bold and code linking alpha and text.");
  });

  it("truncates at a word boundary with an ellipsis", () => {
    const raw = "one two three four five six seven eight nine ten";
    const out = excerpt(raw, 20);
    expect(out.length).toBeLessThanOrEqual(21); // 20 + ellipsis char
    expect(out.endsWith("…")).toBe(true);
    expect(out).not.toMatch(/\s…$/); // trimmed before ellipsis
  });

  it("returns an empty string for empty input", () => {
    expect(excerpt("")).toBe("");
  });
});

describe("feedItems", () => {
  it("excludes drafts", () => {
    const slugs = feedItems(sampleNotes(), BASE).map((i) => i.slug);
    expect(slugs).not.toContain("delta");
  });

  it("orders newest-tended first, slug asc as tiebreak", () => {
    const slugs = feedItems(sampleNotes(), BASE).map((i) => i.slug);
    expect(slugs).toEqual(["beta", "alpha", "gamma"]);
  });

  it("builds an absolute note URL and an excerpt", () => {
    const [first] = feedItems([makeNote({ slug: "x", raw: "Hello [[y]] world" })], BASE);
    expect(first.url).toBe(`${BASE}/notes/x`);
    expect(first.excerpt).toBe("Hello y world");
  });
});

describe("sitemapEntries", () => {
  it("includes the static pages", () => {
    const urls = sitemapEntries(sampleNotes(), BASE).map((e) => e.url);
    expect(urls).toContain(`${BASE}/`);
    expect(urls).toContain(`${BASE}/notes`);
    expect(urls).toContain(`${BASE}/topics`);
    expect(urls).toContain(`${BASE}/about`);
  });

  it("includes one entry per public note, excluding drafts", () => {
    const urls = sitemapEntries(sampleNotes(), BASE).map((e) => e.url);
    expect(urls).toContain(`${BASE}/notes/alpha`);
    expect(urls).not.toContain(`${BASE}/notes/delta`);
  });

  it("includes one entry per topic present on public notes", () => {
    const urls = sitemapEntries(sampleNotes(), BASE).map((e) => e.url);
    // architecture + postgres appear on public notes; nothing draft-only.
    expect(urls).toContain(`${BASE}/topics/architecture`);
    expect(urls).toContain(`${BASE}/topics/postgres`);
  });

  it("sets a note lastModified from its tended date", () => {
    const entry = sitemapEntries(sampleNotes(), BASE).find((e) => e.url === `${BASE}/notes/beta`);
    expect(entry?.lastModified).toBe("2026-11-20T00:00:00.000Z");
  });

  it("handles an empty garden with static pages only", () => {
    const entries = sitemapEntries([], BASE);
    expect(entries.map((e) => e.url)).toEqual([
      `${BASE}/`,
      `${BASE}/notes`,
      `${BASE}/topics`,
      `${BASE}/about`,
    ]);
  });
});
