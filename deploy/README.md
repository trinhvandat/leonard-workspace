# Deploy — Leonard's Garden on a VPS (Docker + Caddy edge)

The garden is **one service among several** on the VPS. A shared **Caddy** edge
(repo [`trinhvandat/vps-infra`](https://github.com/trinhvandat/vps-infra)) owns
`:80/:443` and routes by hostname to containers on the Docker network `edge`.
This repo only owns the garden's image and its compose file.

```
push → main
   │
   ▼  GitHub Actions (.github/workflows/deploy.yml)
 verify ──► build image ──► push ghcr.io/trinhvandat/leonard-garden:{sha-<7>,latest}
                                   │
                                   ▼  SSH
 VPS  $DEPLOY_PATH/compose.yml + .env (IMAGE_TAG)
      docker compose pull && up -d ──► wait healthy ──► smoke test from caddy

Internet :80/:443 ──► caddy (vps-infra) ──edge──► garden:3000
```

| Piece | Where | Role |
|---|---|---|
| `Dockerfile` | repo root | Multi-stage: `npm ci` → `npm run build` → `node:22-alpine` runtime with the Next standalone server, uid 1001, `HEALTHCHECK` |
| `deploy/compose.yml` | copied to `$DEPLOY_PATH` | Runs the image as container `garden` on `edge`. **No published ports**, read-only rootfs, log rotation |
| `vps-infra` | `/srv/infra` on the VPS | Caddy + the `edge` network. Must be up before the garden deploys |

The VPS never builds: it needs only Docker + the compose plugin.

## One-time setup

### 1. Edge (vps-infra)

```bash
git clone https://github.com/trinhvandat/vps-infra.git /srv/infra
cd /srv/infra && cp .env.example .env   # ACME_EMAIL, GARDEN_DOMAIN=:80 until a domain exists
bash bootstrap.sh
curl -I http://<vps-ip>/                # 502 = Caddy up, garden not yet deployed (expected)
```

### 2. GitHub secrets and variables

`Settings → Secrets and variables → Actions`:

| Kind | Name | Value |
|---|---|---|
| Secret | `SSH_HOST` | VPS IP or hostname |
| Secret | `SSH_USER` | a user allowed to run `docker` |
| Secret | `SSH_KEY` | private half of the CI deploy key (its `.pub` in that user's `authorized_keys`) |
| Secret | `DEPLOY_PATH` | directory for `compose.yml` + `.env`, e.g. `/srv/garden` |
| Secret | `SSH_PORT` | *(optional)* if not `22` |
| **Variable** | `SITE_URL` | public origin — `http://<vps-ip>` now, `https://<domain>` later |

`SITE_URL` is baked into the image at build time (sitemap, RSS, OpenGraph use
absolute URLs). The image job **fails if it is empty**.

### 3. First deploy

Push to `main` (or `Actions → Deploy → Run workflow`). The first push creates
the GHCR package as **private**; the VPS pulls anonymously, so make it public
once: `github.com/trinhvandat?tab=packages → leonard-garden → Package settings
→ Change visibility → Public`, then re-run the workflow.

## Moving to a real domain

1. DNS: point the domain's **A record** at the VPS.
2. Edge: `GARDEN_DOMAIN=garden.example.com` in `/srv/infra/.env` → `docker compose up -d`.
   Caddy issues the certificate and redirects HTTP → HTTPS.
3. Garden: set the `SITE_URL` variable to `https://garden.example.com` and re-run
   **Deploy** — a new domain needs a **rebuild**, not a restart.

## Rollback

- **Fast:** `Actions → Deploy → Run workflow`, `tag = sha-<previous commit>`. Skips
  verify/build and redeploys an image already in GHCR.
- **On the VPS:**
  ```bash
  cd "$DEPLOY_PATH"
  sed -i 's/^IMAGE_TAG=.*/IMAGE_TAG=sha-xxxxxxx/' .env && docker compose up -d
  ```
- **Fix-forward:** revert the merge commit on `main` (per the `git-flow` skill).

## Operate

```bash
docker ps                                   # caddy Up, garden (healthy)
docker logs -f garden                       # app logs (rotated: 3 × 10 MB)
docker network inspect edge                 # caddy + garden attached
cat "$DEPLOY_PATH/.env"                     # which tag is live
```

An unknown `/notes/<slug>` returns 404 but logs `Failed to update prerender
cache` — Next tries to cache the on-demand 404 and the rootfs is read-only.
Harmless, and it keeps junk URLs from growing the disk.

## Local check

Same image CI builds, behind the real edge (assumes `vps-infra` is cloned next to
this repo, i.e. at `../vps-infra`):

```bash
docker build --build-arg NEXT_PUBLIC_SITE_URL=http://localhost -t ghcr.io/trinhvandat/leonard-garden:local .
(cd ../vps-infra && cp .env.example .env && docker compose up -d)   # creates `edge`
IMAGE_TAG=local docker compose -f deploy/compose.yml up -d
curl -I http://localhost/                                          # 200, Via: 1.1 Caddy
```

Clean up with `docker compose -f deploy/compose.yml down` and, in `vps-infra`,
`docker compose down` (never `-v` on a real server — that deletes certificates).
