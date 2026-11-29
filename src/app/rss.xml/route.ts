import { Feed } from "feed";
import { getPublicNotes } from "@/content";
import { feedItems } from "@/content/seo";
import { SITE_DESCRIPTION, SITE_NAME, absolute, siteUrl } from "@/lib/site";

/**
 * `/rss.xml` — RSS 2.0 feed of public notes, newest-tended first (drafts
 * excluded by the pure builder in `content/seo.ts`). `force-static` so it is
 * generated at build time like the rest of the site (no runtime; Phase-2 seam).
 * The `feed` library handles XML escaping and RFC-822 dates.
 */
export const dynamic = "force-static";

export function GET(): Response {
  const base = siteUrl();
  const items = feedItems(getPublicNotes(), base);

  const feed = new Feed({
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    id: base,
    link: base,
    language: "en",
    copyright: `© ${new Date().getFullYear()} Leonard`,
    feedLinks: { rss: absolute("/rss.xml") },
    author: { name: "Leonard", link: base },
  });

  for (const item of items) {
    feed.addItem({
      title: item.title,
      id: item.url,
      link: item.url,
      description: item.excerpt,
      // `date` (tended) → <pubDate>. We intentionally omit `published` here:
      // the feed lib lets `published` overwrite `pubDate`, which would surface
      // `planted` instead and break tended-based freshness ordering.
      date: new Date(item.date),
    });
  }

  return new Response(feed.rss2(), {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
