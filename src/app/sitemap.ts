import type { MetadataRoute } from "next";
import { getPublicNotes } from "@/content";
import { sitemapEntries } from "@/content/seo";
import { siteUrl } from "@/lib/site";

/**
 * `/sitemap.xml` — every public page, drafts excluded (the pure builder in
 * `content/seo.ts` enforces that). Statically generated at build time.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapEntries(getPublicNotes(), siteUrl()).map(({ url, lastModified }) => ({
    url,
    lastModified,
  }));
}
