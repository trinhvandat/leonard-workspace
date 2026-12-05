# Deploy — Leonard's Garden on a VPS

Build-in-CI, ship-artifact. GitHub Actions builds the Next.js **standalone**
bundle, ships it to the VPS over SSH, and reloads a PM2-managed process. The
VPS never runs `npm` — it only runs `node server.js` behind Nginx.

```
push → main   CI verify + build .next/standalone   rsync → VPS   pm2 reload   Nginx :443
   │                      │                             │            │            │
   └──── GitHub Actions (.github/workflows/deploy.yml) ─┴────────────┘       public gateway
```

## What runs on the server

| Component | Role |
|-----------|------|
| **Nginx** `:80/:443` | Public gateway. TLS termination, HTTP→HTTPS, gzip, caches `/_next/static`, proxies to `127.0.0.1:3000`. |
| **Node** `:3000` | `server.js` from the standalone bundle. Bound to loopback only. |
| **PM2** | Keeps Node alive, zero-downtime reload on deploy, restart on crash/reboot. |

Releases live under `DEPLOY_PATH/releases/<stamp>/`; `DEPLOY_PATH/current` is a
symlink to the live one. The workflow keeps the last 5 and prunes older ones.

## One-time setup

### 1. Bootstrap the server

Copy `setup-vps.sh` to the VPS and run it (installs Node 22, PM2, Nginx, opens
`ufw` for 22/80/443, prepares the deploy dir):

```bash
DEPLOY_PATH=/var/www/garden bash setup-vps.sh
```

### 2. CI deploy SSH key

On your machine, create a dedicated key for CI (no passphrase):

```bash
ssh-keygen -t ed25519 -C "github-actions-garden" -f garden_deploy
```

- Append `garden_deploy.pub` to `~/.ssh/authorized_keys` on the VPS (for the deploy user).
- Keep `garden_deploy` (the private half) for the next step. Do **not** commit it.

### 3. GitHub repository secrets

`Settings → Secrets and variables → Actions → New repository secret`:

| Secret | Value |
|--------|-------|
| `SSH_HOST` | VPS IP or hostname |
| `SSH_USER` | deploy user (e.g. the one that owns `DEPLOY_PATH`) |
| `SSH_KEY` | contents of the **private** key `garden_deploy` |
| `DEPLOY_PATH` | e.g. `/var/www/garden` |
| `SSH_PORT` | *(optional)* SSH port if not `22` |

### 4. DNS + Nginx + TLS

1. Point the domain's **A record** at the VPS IP.
2. Install the site config:
   ```bash
   sudo cp deploy/nginx/garden.conf /etc/nginx/sites-available/garden
   sudo sed -i 's/garden.example.com/YOUR_DOMAIN/g' /etc/nginx/sites-available/garden
   sudo ln -sfn /etc/nginx/sites-available/garden /etc/nginx/sites-enabled/garden
   sudo nginx -t && sudo systemctl reload nginx
   ```
3. Issue the TLS certificate (adds the `ssl_certificate*` lines + auto-renew):
   ```bash
   sudo certbot --nginx -d YOUR_DOMAIN
   ```

### 5. First deploy

Push to `main` (or `Actions → Deploy → Run workflow`). Watch the run; confirm
the domain serves the new build over HTTPS.

## Rollback

Fast path — repoint `current` at the previous release and reload:

```bash
cd /var/www/garden
ln -sfn "$(ls -1dt releases/*/ | sed -n 2p)" current
pm2 reload current/ecosystem.config.cjs
```

Or revert the merge commit on `main` and let the workflow redeploy (fix-forward,
matching the `git-flow` rollback policy).

## Local sanity check

The standalone server can be smoke-tested locally before trusting CI:

```bash
npm run build
HOSTNAME=127.0.0.1 PORT=3000 node .next/standalone/server.js
# then: curl -I http://127.0.0.1:3000
# (static assets need .next/static + public copied next to server.js, as CI does)
```
