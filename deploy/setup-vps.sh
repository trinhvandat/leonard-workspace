#!/usr/bin/env bash
#
# One-time VPS bootstrap for Leonard's Garden (Ubuntu/Debian).
#
# Installs Node 22, PM2 and Nginx, opens only the ports we need via ufw, and
# prepares the deploy directory. Run ONCE on a fresh server as a sudo-capable
# user. TLS (certbot) and the DNS record are handled separately — see
# deploy/README.md. This script is idempotent: re-running it is safe.
#
#   curl/scp this file to the VPS, then:  bash setup-vps.sh
#
set -euo pipefail

# ---- Config (override via env) ---------------------------------------------
DEPLOY_USER="${DEPLOY_USER:-$USER}"
DEPLOY_PATH="${DEPLOY_PATH:-/var/www/garden}"
NODE_MAJOR="${NODE_MAJOR:-22}"

# Resolve the deploy user's real home from the passwd database — root's home is
# /root, not /home/root, so never assume /home/<user>. PM2's boot unit needs the
# correct home or it won't resurrect the process after a reboot.
DEPLOY_HOME="$(getent passwd "$DEPLOY_USER" | cut -d: -f6)"
DEPLOY_HOME="${DEPLOY_HOME:-/home/$DEPLOY_USER}"

echo "==> Bootstrapping VPS for Leonard's Garden"
echo "    user=$DEPLOY_USER  home=$DEPLOY_HOME  path=$DEPLOY_PATH  node=$NODE_MAJOR"

# ---- System packages -------------------------------------------------------
echo "==> Installing base packages (nginx, rsync, ufw, certbot)"
sudo apt-get update -y
sudo apt-get install -y nginx rsync ufw ca-certificates curl gnupg \
  certbot python3-certbot-nginx

# ---- Node.js (NodeSource) --------------------------------------------------
if ! command -v node >/dev/null 2>&1 || \
   [ "$(node -v | cut -c2- | cut -d. -f1)" != "$NODE_MAJOR" ]; then
  echo "==> Installing Node.js $NODE_MAJOR"
  curl -fsSL "https://deb.nodesource.com/setup_${NODE_MAJOR}.x" | sudo -E bash -
  sudo apt-get install -y nodejs
else
  echo "==> Node.js $(node -v) already present"
fi

# ---- PM2 -------------------------------------------------------------------
if ! command -v pm2 >/dev/null 2>&1; then
  echo "==> Installing PM2"
  sudo npm install -g pm2
else
  echo "==> PM2 $(pm2 -v) already present"
fi

# ---- Firewall --------------------------------------------------------------
echo "==> Configuring ufw (allow SSH + HTTP + HTTPS only)"
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw --force enable
sudo ufw status verbose

# ---- Deploy directory ------------------------------------------------------
echo "==> Preparing deploy directory at $DEPLOY_PATH"
sudo mkdir -p "$DEPLOY_PATH/releases"
sudo chown -R "$DEPLOY_USER":"$DEPLOY_USER" "$DEPLOY_PATH"

# ---- PM2 startup on boot ---------------------------------------------------
echo "==> Enabling PM2 on boot"
sudo env PATH="$PATH:/usr/bin" pm2 startup systemd -u "$DEPLOY_USER" \
  --hp "$DEPLOY_HOME" || true

cat <<'NEXT'

==> Base bootstrap done. Remaining manual steps (see deploy/README.md):
    1. Add the CI deploy key's PUBLIC half to ~/.ssh/authorized_keys here.
    2. Point the domain's DNS A record at this server's IP.
    3. Copy deploy/nginx/garden.conf -> /etc/nginx/sites-available/garden,
       replace garden.example.com, symlink into sites-enabled, `nginx -t`,
       then `systemctl reload nginx`.
    4. Run: sudo certbot --nginx -d <your-domain>   (issues TLS cert)
    5. Trigger the first deploy from GitHub (push to main / Run workflow).
NEXT
