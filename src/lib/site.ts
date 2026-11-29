/**
 * The single source of truth for the site's absolute base URL.
 *
 * Sitemap, robots, RSS, canonical links and OpenGraph all need an absolute
 * origin, but Phase 1 has no custom domain yet (PRD: "gắn domain riêng sau").
 * So the origin is env-driven and resolved in priority order — when the domain
 * lands, set `NEXT_PUBLIC_SITE_URL` and nothing in code changes.
 *
 * Pure config read: no runtime DB/auth (Phase-2 seam).
 */

const LOCALHOST = "http://localhost:3000";

/** Site identity — shared by root metadata and the RSS feed. */
export const SITE_NAME = "Leonard's Garden";
export const SITE_DESCRIPTION =
  "A digital garden where my engineering notes grow up — migration patterns, trade-offs, and code that survived production.";

function stripTrailingSlash(url: string): string {
  return url.replace(/\/+$/, "");
}

/** Absolute site origin, no trailing slash. */
export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return stripTrailingSlash(explicit);

  // Vercel injects the production host (no protocol) at build/runtime.
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${stripTrailingSlash(vercel)}`;

  return LOCALHOST;
}

/** Join a root-relative path onto the site origin without a double slash. */
export function absolute(path = "/"): string {
  const rel = path.startsWith("/") ? path : `/${path}`;
  return `${siteUrl()}${rel}`;
}
