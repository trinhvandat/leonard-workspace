import type { Note } from "./schema";
import { computeTopicCounts, selectPublic } from "./derive";

/**
 * Build-time SEO projections over the notes array — the pure, testable core
 * behind `app/sitemap.ts` and `app/rss.xml`. Every function takes notes +
 * base URL and returns plain data; the route files do only the serialization.
 *
 * Drafts are excluded here (defence in depth — callers pass public notes, but
 * "drafts never reach a public surface" is enforced at the source too).
 * Pure build-time read: no runtime DB/auth (Phase-2 seam).
 */

const STATIC_PATHS = ["/", "/notes", "/topics", "/about"] as const;

export interface SitemapEntry {
  url: string;
  lastModified: string;
}

export interface FeedItem {
  title: string;
  slug: string;
  url: string;
  /**
   * `tended` — last meaningful edit. Drives both feed ordering and the RSS
   * `<pubDate>`, so a re-tended note resurfaces as "new" for readers that sort
   * by pubDate. (We deliberately do NOT pass `planted` as the feed's
   * `published`, because the `feed` lib lets `published` overwrite `pubDate`.)
   */
  date: string;
  excerpt: string;
}

/** Newest-tended first, slug asc as a stable tiebreak (matches derive.ts). */
function byTendedDescSlugAsc(a: Note, b: Note): number {
  return b.tended.localeCompare(a.tended) || a.slug.localeCompare(b.slug);
}

/**
 * Reduce raw MDX body to a plain-text snippet for feed descriptions. Strips
 * code, headings, emphasis, images and link/wiki-link syntax (keeping link
 * text), collapses whitespace, then truncates at a word boundary.
 */
export function excerpt(raw: string, maxLen = 200): string {
  if (!raw) return "";

  const text = raw
    .replace(/```[\s\S]*?```/g, " ") // fenced code blocks
    .replace(/`([^`]*)`/g, "$1") // inline code → inner text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ") // images → drop
    .replace(/\[\[([^\]]+)\]\]/g, "$1") // [[wiki-link]] → slug text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1") // [text](url) → text
    .replace(/^#{1,6}\s+/gm, "") // heading markers
    .replace(/[*_~>]/g, "") // emphasis / blockquote marks
    .replace(/\s+/g, " ")
    .trim();

  if (text.length <= maxLen) return text;

  const slice = text.slice(0, maxLen);
  const lastSpace = slice.lastIndexOf(" ");
  const cut = lastSpace > 0 ? slice.slice(0, lastSpace) : slice;
  return `${cut.trimEnd()}…`;
}

/** RSS/Atom items for public notes, newest-tended first. */
export function feedItems(notes: readonly Note[], baseUrl: string): FeedItem[] {
  return selectPublic(notes)
    .slice()
    .sort(byTendedDescSlugAsc)
    .map((note) => ({
      title: note.title,
      slug: note.slug,
      url: `${baseUrl}/notes/${note.slug}`,
      date: note.tended,
      excerpt: excerpt(note.raw),
    }));
}

/**
 * Sitemap entries: the static pages, then one per public note (lastModified =
 * `tended`), then one per topic present on public notes (lastModified = the
 * newest `tended` among that topic's notes).
 */
export function sitemapEntries(notes: readonly Note[], baseUrl: string): SitemapEntry[] {
  const published = selectPublic(notes);

  const latestTended =
    published.length > 0
      ? published.reduce((max, n) => (n.tended > max ? n.tended : max), published[0].tended)
      : new Date().toISOString();

  const staticEntries: SitemapEntry[] = STATIC_PATHS.map((path) => ({
    url: path === "/" ? `${baseUrl}/` : `${baseUrl}${path}`,
    lastModified: latestTended,
  }));

  const noteEntries: SitemapEntry[] = published
    .slice()
    .sort((a, b) => a.slug.localeCompare(b.slug))
    .map((note) => ({ url: `${baseUrl}/notes/${note.slug}`, lastModified: note.tended }));

  const topicEntries: SitemapEntry[] = computeTopicCounts(published).map(({ topic }) => {
    const inTopic = published.filter((n) => n.topics.includes(topic));
    const lastModified = inTopic.reduce(
      (max, n) => (n.tended > max ? n.tended : max),
      inTopic[0].tended,
    );
    return { url: `${baseUrl}/topics/${topic}`, lastModified };
  });

  return [...staticEntries, ...noteEntries, ...topicEntries];
}
