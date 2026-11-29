import type { MetadataRoute } from "next";
import { absolute } from "@/lib/site";

/**
 * `/robots.txt` — allow all crawlers and point them at the sitemap. Statically
 * generated; no private area exists in Phase 1 (Phase-2 seam adds auth later).
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: absolute("/sitemap.xml"),
  };
}
