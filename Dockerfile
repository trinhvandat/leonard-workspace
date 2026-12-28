# syntax=docker/dockerfile:1
# Leonard's Garden — production image.
#
# Multi-stage: install → build (velite --strict + next build) → slim runtime
# that only carries the Next.js standalone server. Builds the same locally as
# in CI (`docker build .`). See deploy/README.md.

# ---- deps: install exactly what package-lock.json pins ----------------------
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci

# ---- build: content layer + Next build --------------------------------------
FROM node:22-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Sitemap, robots, RSS and OpenGraph are statically generated with absolute
# URLs, so the public origin is baked in at build time (src/lib/site.ts).
# A new domain means a rebuild, not a restart.
ARG NEXT_PUBLIC_SITE_URL
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# ---- runner: standalone server only, non-root -------------------------------
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    # Listen on all interfaces: Caddy reaches the app from another container
    # over the `edge` network. No port is published to the host.
    HOSTNAME=0.0.0.0 \
    PORT=3000

RUN addgroup -S -g 1001 nodejs && adduser -S -u 1001 -G nodejs nextjs

# Standalone output excludes static assets and public/, so copy them alongside.
COPY --from=build --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=build --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=build --chown=nextjs:nodejs /app/public ./public

USER nextjs
EXPOSE 3000

# busybox wget ships with alpine — no extra package needed.
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/ >/dev/null || exit 1

CMD ["node", "server.js"]
