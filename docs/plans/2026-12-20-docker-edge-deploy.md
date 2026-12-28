# PRP — Containerized multi-service deploy (Docker + Caddy edge)

- **Ngày:** 2026-12-20
- **Scope:** Thay pipeline deploy PM2 + rsync bằng Docker. VPS trở thành nền tảng nhiều service: một **Caddy edge** (repo riêng `trinhvandat/vps-infra`) giữ `:80/:443` và route theo host; **garden chỉ là một service** phía sau, image build ở CI → GHCR, VPS chỉ pull.
- **Quyết định đã chốt (Leonard, 2026-12-20):** Caddy · edge config ở repo infra riêng (private) · build CI → GHCR, tag `sha-<commit>` + `latest`, rollback theo tag · domain chưa chọn → tham số hoá.
- **Hai repo:** `leonard-workspace` (garden — PRP này nằm ở đây) và `vps-infra` (mới tạo, rỗng).

---

## Goal

Một vertical slice "push `main` → site lên container sau Caddy", thay thế hoàn toàn PM2/rsync/Nginx.

**Done khi:**

1. `vps-infra` có Caddy chạy trong container, sở hữu `:80/:443`, tạo network dùng chung `edge`; Caddyfile route `{$GARDEN_DOMAIN}` → `garden:3000`.
2. Repo garden có `Dockerfile` (multi-stage, `node:22-alpine`, non-root, Next standalone) và `deploy/compose.yml` (không publish port, join network `edge` external, healthcheck, `restart: unless-stopped`, log rotation).
3. Workflow `Deploy` mới: `verify` → build + push `ghcr.io/trinhvandat/leonard-garden:{sha-<7>,latest}` → SSH `docker compose pull && up -d` → chờ container `healthy` → smoke test qua Caddy. Có `workflow_dispatch` input `tag` để rollback.
4. Từ ngoài: `curl http://46.250.228.113/` (tạm, trước khi có domain) trả `200` từ Caddy → garden; khi có domain: `https://<domain>/` `200` với TLS hợp lệ.
5. PM2 process `garden` đã gỡ (`pm2 delete`, `pm2 save`, `pm2 unstartup`); không còn gì trên host nghe `:3000`.
6. Docs hết lệch: PRD §3, `CLAUDE.md`, skill `git-flow`, skill `nextjs-garden`, `README.md`, comment `ci.yml` + `next.config.ts` nói đúng "Docker + Caddy trên VPS", không còn Vercel/PM2/Nginx.

---

## Context

### Hiện trạng (đã verify 2026-12-20)

- **Deploy cũ:** `.github/workflows/deploy.yml` — `npm run verify` → gom `.next/standalone` + `static` + `public` → rsync vào `$DEPLOY_PATH/releases/<stamp>` → symlink `current` → `pm2 reload`. Run `50614438001` xanh; PM2 `garden` online, `127.0.0.1:3000` trả `200`.
- **Public:** `:80/:443` hiện **đóng** (Caddy container cũ đã bị Leonard xoá; Nginx trong runbook chưa từng được cài). → Cutover không gây downtime public vì hiện chưa có traffic public.
- **VPS:** `root@46.250.228.113`, Docker đã cài, không còn container. Node `/usr/bin/node`, PM2 `/usr/local/bin/pm2` 7.1.4.
- **Secrets repo:** `SSH_HOST`, `SSH_USER`, `SSH_KEY`, `DEPLOY_PATH` (không có `SSH_PORT` → mặc định 22). Không có Actions variable nào.
- **Repo garden là PUBLIC** → package GHCR để **public**: VPS pull không cần `docker login`, không có credential hết hạn trên host.
- **Site URL:** `src/lib/site.ts` đọc `NEXT_PUBLIC_SITE_URL` → **inline lúc build** (sitemap/robots/RSS/OG là SSG). ⇒ URL phải là **build-arg của image**, không phải env runtime. Chưa set → fallback `http://localhost:3000` (sitemap sai).
- **`next.config.ts`:** đã `output: "standalone"` — giữ nguyên, chỉ sửa comment.

### File đụng tới

**Repo garden (`leonard-workspace`):**

| File | Hành động |
|---|---|
| `Dockerfile` | mới |
| `.dockerignore` | mới |
| `deploy/compose.yml` | mới |
| `.github/workflows/deploy.yml` | viết lại |
| `deploy/README.md` | viết lại (runbook Docker) |
| `deploy/ecosystem.config.cjs`, `deploy/nginx/`, `deploy/setup-vps.sh` | xoá |
| `next.config.ts`, `.github/workflows/ci.yml` | chỉ sửa comment (PM2/Vercel → Docker) |
| `docs/PRD.md` §3, `CLAUDE.md`, `README.md`, `.claude/skills/git-flow/SKILL.md`, `.claude/skills/nextjs-garden/SKILL.md` | sửa Vercel → "Docker + Caddy trên VPS" |

**Repo `vps-infra` (mới):**

| File | Nội dung |
|---|---|
| `compose.yml` | service `caddy` + định nghĩa network `edge` |
| `caddy/Caddyfile` | site blocks theo env (mount cả thư mục để `git pull` + `caddy reload` thấy file mới) |
| `.env.example` | `GARDEN_DOMAIN=`, `ACME_EMAIL=` |
| `.gitignore` | `.env` |
| `README.md` | bootstrap, thêm service mới, quy ước network, Phase 2 |
| `bootstrap.sh` | idempotent: kiểm tra docker/compose, ufw 22/80/443, `docker compose up -d` |

### Skills đọc trước

- `git-flow` — branch/commit/PR (và là file cần sửa).
- `nextjs-garden` — standalone output, SEO surface phụ thuộc site URL (và là file cần sửa).
- `content-model`, `design-system` — **không áp dụng** (slice không đụng content layer hay UI).

### Ràng buộc Phase-2-safe

- Network `edge` là **hợp đồng duy nhất** giữa infra và service: service nào cần public thì join `edge` và đặt tên container cố định; Caddy route bằng DNS nội bộ Docker (`garden:3000`, sau này `api:8080`).
- **Không service nào publish port ra host** trừ Caddy. Postgres GĐ2 nằm trên network nội bộ riêng của stack API, **không bao giờ** join `edge`.
- Mỗi service một compose project, một thư mục, deploy độc lập — thêm Spring Boot không đụng tới garden.

---

## Design

### D1 — Topology

```
Internet :80/:443
      │
 ┌────▼──────────────────────────┐   repo: vps-infra   dir: /srv/infra
 │ caddy (caddy:2-alpine)        │   volumes: caddy_data (certs!), caddy_config
 │ {$GARDEN_DOMAIN} → garden:3000│
 └────┬──────────────────────────┘
      │ network "edge" (tạo bởi vps-infra, name cố định "edge")
 ┌────▼─────────┐         ┌──────────────┐ GĐ2  ┌──────────┐
 │ garden       │         │ api          │──────│ postgres │ network "api-internal"
 │ :3000        │         │ :8080        │      └──────────┘ (internal: true)
 └──────────────┘         └──────────────┘
 dir: $DEPLOY_PATH        (repo/dir riêng)
```

- **`edge` do `vps-infra` sở hữu:** khai báo trong `vps-infra/compose.yml` với `name: edge` (không prefix project). Service khác khai báo `networks: edge: external: true`. Hệ quả: **edge phải lên trước** mọi service (gate T5).
- **Caddy chỉ cần reload khi thêm host mới**, không phải mỗi lần garden deploy (route theo tên container, IP đổi vẫn đúng).

### D2 — Dockerfile (garden)

Multi-stage, build được ở local bằng `docker build .` (tái lập ngoài CI):

1. `deps` — `node:22-alpine`, `npm ci` (cache mount `/root/.npm`).
2. `build` — copy source, `ARG NEXT_PUBLIC_SITE_URL` → `ENV`, `npm run build` (velite `--strict` + `next build`; dữ liệu sai vẫn làm fail build — giữ nguyên nguyên tắc #2).
3. `runner` — `node:22-alpine`, `NODE_ENV=production`, `HOSTNAME=0.0.0.0` (**không phải** `127.0.0.1` như PM2 cũ — Caddy ở container khác phải gọi được), `PORT=3000`; user `nextjs` (uid 1001); copy `.next/standalone`, `.next/static`, `public` với `--chown`; `CMD ["node","server.js"]`; `HEALTHCHECK` bằng `wget -qO- http://127.0.0.1:3000/` (busybox có sẵn trên alpine, không cần cài curl).

`.dockerignore`: `node_modules`, `.next`, `.velite`, `coverage`, `.git`, `.omc`, `.claude`, `docs`, `*.tsbuildinfo`.

> **Quyết định:** CI chạy `npm run verify` (gồm build) **và** `docker build` (build lại). Tốn thêm ~1 phút nhưng Dockerfile tự đủ, build được ở local, không phụ thuộc artifact của step trước. *Alt đã loại:* Dockerfile chỉ `COPY release/` — nhanh hơn nhưng image không tái lập được ngoài CI.

### D3 — `deploy/compose.yml` (garden)

```yaml
name: garden
services:
  garden:
    image: ghcr.io/trinhvandat/leonard-garden:${IMAGE_TAG:-latest}
    container_name: garden          # tên DNS mà Caddy route tới
    restart: unless-stopped
    networks: [edge]
    # KHÔNG có ports: — chỉ Caddy publish ra host
    healthcheck: { test: [...wget...], interval: 30s, timeout: 5s, retries: 3, start_period: 10s }
    logging: { driver: json-file, options: { max-size: "10m", max-file: "3" } }
    read_only: true
    tmpfs: [/tmp]
networks:
  edge: { external: true }
```

Trên VPS, thư mục `$DEPLOY_PATH` chứa `compose.yml` (CI copy lên mỗi lần deploy) + `.env` (`IMAGE_TAG=sha-xxxxxxx`, CI ghi). `read_only` cần xác nhận Next standalone không ghi ra đĩa khi chạy (SSG thuần → kỳ vọng không; nếu có thì bỏ, ghi lý do — xem Risks).

### D4 — `vps-infra`

`compose.yml`:

```yaml
name: infra
services:
  caddy:
    image: caddy:2-alpine
    container_name: caddy
    restart: unless-stopped
    ports: ["80:80", "443:443", "443:443/udp"]
    env_file: .env
    volumes: [./Caddyfile:/etc/caddy/Caddyfile:ro, caddy_data:/data, caddy_config:/config]
    networks: [edge]
networks:
  edge: { name: edge }
volumes: { caddy_data: {}, caddy_config: {} }
```

`Caddyfile`:

```
{
	email {$ACME_EMAIL}
}

{$GARDEN_DOMAIN} {
	encode zstd gzip
	reverse_proxy garden:3000
}
# GĐ2: api.{$ROOT_DOMAIN} { reverse_proxy api:8080 }
```

- **Chưa có domain:** `GARDEN_DOMAIN=:80` → Caddy phục vụ HTTP thuần trên IP, không thử xin cert. **Có domain:** đổi thành `garden.example.com` + trỏ A record → Caddy tự xin/gia hạn Let's Encrypt, tự redirect HTTP→HTTPS.
- `caddy_data` **phải là named volume bền** — mất nó là xin lại cert, dễ dính rate limit.
- Header cache cho `/_next/static` (Nginx cũ có): Next standalone đã trả `Cache-Control: public, max-age=31536000, immutable` cho asset fingerprint → không cần cấu hình lại ở Caddy.
- Deploy `vps-infra`: **thủ công** trong slice này (`git pull && docker compose up -d` trên VPS, `/srv/infra`). CI cho infra là follow-up.

### D5 — Workflow `Deploy` mới

Trigger: `push: main` + `workflow_dispatch` với input `tag` (tuỳ chọn; có thì **bỏ qua build**, chỉ deploy tag đó = rollback).

`permissions: { contents: read, packages: write }` · `concurrency: deploy-production, cancel-in-progress: false` · env `IMAGE: ghcr.io/trinhvandat/leonard-garden`.

| Job | Bước |
|---|---|
| `verify` (bỏ qua khi có `inputs.tag`) | checkout → setup-node 22 → `npm ci` → `npm run verify` |
| `image` (needs verify, bỏ qua khi có `inputs.tag`) | `docker/setup-buildx-action` → `docker/login-action` (ghcr, `GITHUB_TOKEN`) → `docker/build-push-action` với `build-args: NEXT_PUBLIC_SITE_URL=${{ vars.SITE_URL }}`, tags `sha-${GITHUB_SHA::7}` + `latest`, `cache-from/to: type=gha` |
| `deploy` (needs image hoặc chạy thẳng khi rollback) | ssh-keyscan → `scp deploy/compose.yml` → SSH: kiểm tra network `edge` tồn tại (fail rõ ràng nếu không) → ghi `.env` `IMAGE_TAG=<tag>` → `docker compose pull` → `docker compose up -d --remove-orphans` → vòng chờ `docker inspect -f '{{.State.Health.Status}}' garden` = `healthy` (timeout 90s, in `docker logs --tail 50 garden` nếu fail) → smoke test qua Caddy: `docker exec caddy wget -qO- http://garden:3000/` → `docker image prune -f --filter "until=168h"` (giữ image tuần gần nhất để rollback offline) |

- **Action variable `SITE_URL`** (không phải secret): đặt `http://46.250.228.113` ngay bây giờ, đổi thành `https://<domain>` khi có domain → push/rerun để rebuild image. Job `image` **fail nếu `vars.SITE_URL` rỗng** (chặn ship sitemap trỏ `localhost`).
- Lần push đầu tạo package GHCR ở chế độ private (mặc định) → **một lần thủ công**: Package settings → visibility **Public** + link với repo (T7).
- Bỏ hẳn `DEPLOY_PATH/releases`, symlink, PM2.

### D6 — Cutover (thứ tự bắt buộc)

1. **Infra lên trước:** clone `vps-infra` vào `/srv/infra`, `.env` với `GARDEN_DOMAIN=:80`, `bash bootstrap.sh` → `docker network inspect edge` OK, `curl -I http://46.250.228.113/` trả `502` (Caddy lên, garden chưa có) — **đó là kết quả mong đợi**.
2. Đặt Actions variable `SITE_URL=http://46.250.228.113`.
3. Merge PR garden → `Deploy` chạy → container `garden` healthy.
4. `curl -I http://46.250.228.113/` → `200`; spot-check `/notes`, `/about`, `/sitemap.xml` (URL trong `<loc>` đúng origin), `/rss.xml`.
5. Gỡ PM2: `pm2 delete garden && pm2 save --force && pm2 unstartup systemd`; xoá `$DEPLOY_PATH/releases` + `current`. Tuỳ chọn: `npm rm -g pm2`. `ss -ltnp | grep :3000` rỗng.
6. **Khi có domain** (ngoài slice nhưng runbook phải có): A record → VPS; `GARDEN_DOMAIN=garden.<domain>` → `docker compose up -d` trong `/srv/infra`; `SITE_URL=https://garden.<domain>` → rerun Deploy.

PM2 `garden` (host `127.0.0.1:3000`) và container `garden` (network `edge`, không publish) **không tranh port** → bước 3 chạy được khi PM2 còn sống; gỡ PM2 sau cùng khi container đã xác nhận OK.

### D7 — Rollback

- **Nhanh (khuyến nghị):** `Actions → Deploy → Run workflow`, `tag = sha-<commit cũ>` → bỏ qua build, deploy tag đó.
- **Thủ công trên VPS:** `cd $DEPLOY_PATH && sed -i 's/^IMAGE_TAG=.*/IMAGE_TAG=sha-xxxxxxx/' .env && docker compose up -d`.
- **Fix-forward theo `git-flow`:** revert merge commit trên `main` → pipeline tự deploy lại.
- **Rollback edge:** `vps-infra` là git → `git checkout <rev> && docker compose up -d`.

---

## Tasks

| # | Mô tả | Song song? | Phụ thuộc | Agent |
|---|---|---|---|---|
| T1 | `vps-infra`: `compose.yml`, `Caddyfile`, `.env.example`, `.gitignore`, `bootstrap.sh`, `README.md` (bootstrap, thêm service, quy ước `edge`, Phase 2 postgres internal); commit + push | ✅ (repo khác) | — | `executor` |
| T2 | Garden: `Dockerfile` + `.dockerignore`; `docker build --build-arg NEXT_PUBLIC_SITE_URL=http://localhost:3000 -t garden:local .` và chạy thử local | ✅ | — | `executor` |
| T3 | Garden: `deploy/compose.yml` (D3) | ✅ | — | `executor` |
| T4 | Garden: viết lại `.github/workflows/deploy.yml` (D5); xoá `deploy/ecosystem.config.cjs`, `deploy/nginx/`, `deploy/setup-vps.sh` | ❌ | T2, T3 | `executor` |
| T5 | Garden: `deploy/README.md` runbook mới (kiến trúc, bootstrap, secrets/vars, cutover D6, rollback D7, local `docker build`) | ✅ | T3 (đọc compose) | `writer` |
| T6 | Docs drift: PRD §3, `CLAUDE.md`, `README.md`, skill `git-flow` (dòng 8, 65), skill `nextjs-garden` (dòng 8), comment `ci.yml` + `next.config.ts` | ✅ | — | `writer` |
| T7 | **Thủ công (Leonard, có Claude hỗ trợ):** bootstrap infra trên VPS (D6.1), đặt `vars.SITE_URL` (D6.2) | ❌ | T1 | người |
| T8 | Review: `nextjs-reviewer` trên diff garden + review `vps-infra` (bảo mật: không port lạ, không secret trong git, non-root, volume cert) | ❌ | T2–T6 | `nextjs-reviewer` / `code-reviewer` |
| T9 | `/verify-build`, mở PR, merge → theo dõi Deploy; GHCR → Public (lần đầu); cutover D6.3–D6.5 | ❌ | T7, T8 | `executor` + người |

T2, T3, T5, T6 không đụng file của nhau → chạy song song. T1 ở repo khác → song song với tất cả.

---

## Validation Gates

**Local (trước khi mở PR):**

- [ ] `npm run verify` xanh (content · design-lint · lint · types · tests+coverage · guard · build) — slice không thêm logic content-layer nên không có test mới; coverage ≥80% hiện có phải giữ nguyên.
- [ ] `docker build --build-arg NEXT_PUBLIC_SITE_URL=http://localhost:3000 -t garden:local .` thành công.
- [ ] `docker run --rm -d -p 3000:3000 --name g garden:local` → `curl -fsS localhost:3000/ >/dev/null` ✓, `/notes`, `/about`, `/sitemap.xml` ✓; `docker inspect -f '{{.State.Health.Status}}' g` = `healthy` trong ≤40s; `docker exec g id -u` = `1001`.
- [ ] `docker run --read-only --tmpfs /tmp ...` vẫn phục vụ được (xác nhận D3 `read_only`).
- [ ] `docker compose -f deploy/compose.yml config` hợp lệ; `grep -nE '^\s*ports:' deploy/compose.yml` rỗng.
- [ ] `actionlint .github/workflows/deploy.yml` sạch (hoặc `npx --yes @action-validator/cli`).
- [ ] `grep -rniE "vercel|pm2|nginx" CLAUDE.md docs/PRD.md README.md .claude/skills deploy next.config.ts .github` chỉ còn tham chiếu có chủ đích (vd: fallback `VERCEL_PROJECT_PRODUCTION_URL` trong `site.ts` — giữ, vô hại).
- [ ] `/check-content` xanh (không đổi content, chỉ xác nhận không vỡ).
- [ ] `/verify-build` xanh.
- [ ] Pass review `nextjs-reviewer` (garden) + review riêng cho `vps-infra` — **không tự duyệt trong cùng context**.

**`vps-infra`:**

- [ ] `docker compose config` hợp lệ; `caddy validate --config Caddyfile` (chạy qua `docker run --rm -v $PWD/Caddyfile:/etc/caddy/Caddyfile -e GARDEN_DOMAIN=:80 caddy:2-alpine caddy validate --config /etc/caddy/Caddyfile`).
- [ ] `git ls-files | grep -x .env` rỗng.

**Sau merge (production):**

- [ ] Run `Deploy` xanh cả 3 job; package `ghcr.io/trinhvandat/leonard-garden` có tag `sha-<7>` + `latest`, visibility Public.
- [ ] Trên VPS: `docker ps` có `caddy` (Up) và `garden` (healthy); `docker network inspect edge` chứa cả hai.
- [ ] Từ ngoài: `curl -fsSI http://46.250.228.113/` → `200`, header `Via: 1.1 Caddy`; `/sitemap.xml` `<loc>` bắt đầu bằng `vars.SITE_URL`.
- [ ] Rollback thử: `workflow_dispatch tag=sha-<commit trước>` → xanh, `docker inspect garden` image đúng tag; rồi deploy lại `latest`.
- [ ] Sau gỡ PM2: `pm2 ls` không còn `garden` (hoặc pm2 đã gỡ); `ss -ltnp | grep 3000` rỗng; reboot-safe: `docker ps` sau `reboot` có lại cả hai (restart policy).
- [ ] Ghi screen recording quá trình smoke test gửi Leonard (theo memory "always manual test + record").

---

## Integration (git-flow)

**Repo garden (`leonard-workspace`):**

- `git fetch origin` rồi branch **từ `origin/main`** (lúc viết plan: `6bb7309`, nhưng executor phải lấy bản mới nhất, không dựa vào local `main`).
- Branch: `ci/docker-edge-deploy`.
- Commits (atomic, Conventional Commits, **không** có dòng AI attribution):
  1. `chore(deploy): add Dockerfile and compose for the garden service`
  2. `ci(deploy): build image to GHCR and deploy via docker compose`
  3. `chore(deploy): remove PM2, Nginx and rsync deploy artifacts`
  4. `docs(deploy): rewrite runbook for Docker + Caddy edge`
  5. `docs: replace Vercel with Docker on VPS across PRD, CLAUDE.md and skills`
- PR **vào `main`**, tiêu đề `ci(deploy): containerize the garden behind a shared Caddy edge` (qua được `pr-title.yml`), body theo `.github/pull_request_template.md` (type: chore/ci; Content impact: N/A; test plan = các gate ở trên kèm output), chạy `/verify-build` trước, **squash-merge**.
- ⚠️ **Không merge trước khi T7 xong:** merge vào `main` sẽ kích hoạt Deploy ngay; nếu network `edge` chưa có, job `deploy` fail (có thông báo rõ, không làm hỏng PM2 đang chạy — nhưng `main` sẽ có một run đỏ).

**Repo `vps-infra`:**

- Repo rỗng → commit đầu tiên thẳng vào `main`: `chore: bootstrap Caddy edge and shared docker network`. Từ đó trở đi theo cùng quy ước (branch `<type>/<desc>`, Conventional Commits, PR squash-merge).

---

## Risks / Out-of-scope

**Out-of-scope (follow-up):**

- CI/CD cho `vps-infra` (hiện deploy thủ công `git pull && docker compose up -d`).
- Chọn domain, DNS, HTTPS thật — runbook có sẵn (D6.6), thực hiện khi Leonard chốt domain.
- Stack Phase 2 (Spring Boot + Postgres) — chỉ chừa sẵn quy ước network và ví dụ Caddyfile comment.
- Monitoring/uptime, backup, image scanning (Trivy), auto-update image (watchtower).
- Hardening SSH (user deploy riêng thay vì `root` + nhóm `docker`) — ghi nhận, nên làm sớm.

**Risks:**

| Risk | Giảm thiểu |
|---|---|
| `NEXT_PUBLIC_SITE_URL` bị đóng băng trong image → đổi domain phải **rebuild**, không chỉ restart | Ghi rõ trong runbook; job `image` fail khi `vars.SITE_URL` rỗng |
| Docker publish port **bỏ qua ufw** | Chỉ Caddy publish (80/443 vốn phải mở); gate `grep ports:` trên compose garden |
| Mất volume `caddy_data` → xin lại cert, có thể dính rate limit Let's Encrypt | Named volume, cấm `docker compose down -v` trong runbook |
| Package GHCR mặc định private → VPS pull `denied` ở lần deploy đầu | T9: chuyển Public ngay sau run đầu, rerun; hoặc `docker/login-action` trên VPS là phương án dự phòng |
| `read_only: true` làm Next ghi cache thất bại | Gate local `--read-only`; fail thì bỏ `read_only`, ghi lý do trong compose |
| Deploy bằng `root` qua SSH key lưu trong GitHub | Key riêng cho CI (đã có), follow-up chuyển sang user `deploy` |
| Healthcheck `/` render trang chủ mỗi 30s | Trang SSG đã cache (`x-nextjs-cache: HIT`) → chi phí không đáng kể |
