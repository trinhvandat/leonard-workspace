import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Self-hosting on a VPS: emit a self-contained server bundle at
  // `.next/standalone` (minimal server.js + traced node_modules). CI builds
  // this once and ships it, so the VPS runs `node server.js` under PM2 with
  // no `npm ci` of its own. This changes packaging only, not rendering — the
  // site stays statically generated (PRD §2–3). See deploy/README.md.
  output: "standalone",

  // Phase 1 is a plain statically-generated site (PRD §2–3): no backend,
  // no runtime caching model. Next 16 enables these experimental caching
  // features by default; we keep standard SSG semantics instead so the
  // content layer builds predictably. Revisit if/when Phase 2 adds dynamic
  // routes.
  cacheComponents: false,
  partialPrefetching: false,
};

export default nextConfig;
