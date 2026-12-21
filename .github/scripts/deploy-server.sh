#!/usr/bin/env bash
# Runs on the i2k2 server as root (invoked via `sudo -S` from the deploy workflow).
# Usage: deploy-server.sh <staging_dir>
#   <staging_dir> must contain build.tar.gz and app.env produced by the workflow.
#
# Unlike a static site, this is a Node/Express app: app.env (written from
# GitHub secrets) becomes the site's .env, and the app is (re)started with pm2
# as the directory's owner.
set -euo pipefail

STAGING_DIR="$1"
SITES_DIR="/home/ubuntu/websites"
SITE_NAME="appanmoney.com"
PM2_NAME="appanmoney"
TARGET="$SITES_DIR/$SITE_NAME"

cd /home/ubuntu

if [ ! -d "$SITES_DIR" ]; then
  echo "ERROR: $SITES_DIR does not exist" >&2
  exit 1
fi

# Extract the new build before touching the live directory so a bad upload
# never leaves the site missing.
NEW_BUILD="$STAGING_DIR/build"
mkdir -p "$NEW_BUILD"
tar -xzf "$STAGING_DIR/build.tar.gz" -C "$NEW_BUILD"

if [ ! -f "$NEW_BUILD/server.js" ] || [ ! -d "$NEW_BUILD/node_modules" ]; then
  echo "ERROR: extracted build is missing server.js or node_modules" >&2
  exit 1
fi
if [ ! -s "$STAGING_DIR/app.env" ]; then
  echo "ERROR: app.env is missing from $STAGING_DIR" >&2
  exit 1
fi

# pm2 runs as the owner of the live directory (ubuntu on the first deploy).
# Check for it before touching the live site, so a missing pm2 never leaves
# new code in place with nothing running it.
RUN_AS="ubuntu"
[ -d "$TARGET" ] && RUN_AS="$(stat -c '%U' "$TARGET")"
RUN_HOME="$(getent passwd "$RUN_AS" | cut -d: -f6)"
pm2_as_owner() {
  # Load nvm when Node/pm2 were installed through it (a login shell alone does not)
  sudo -u "$RUN_AS" -H env HOME="$RUN_HOME" PATH="$PATH" bash -lc \
    "[ -s \"\$HOME/.nvm/nvm.sh\" ] && . \"\$HOME/.nvm/nvm.sh\"; cd '$TARGET' 2>/dev/null || cd; $*"
}
if ! pm2_as_owner "command -v node >/dev/null && command -v pm2 >/dev/null"; then
  echo "ERROR: node or pm2 not found for user $RUN_AS. Install them, e.g.: npm install -g pm2" >&2
  exit 1
fi
echo "Using $(pm2_as_owner 'node --version') and pm2 $(pm2_as_owner 'pm2 --version') as $RUN_AS"

OWNER="ubuntu:ubuntu"
BACKUP=""
if [ -d "$TARGET" ]; then
  # Keep the same ownership as the current live directory
  OWNER="$(stat -c '%u:%g' "$TARGET")"
  BACKUP="${TARGET}_$(date +%Y%m%d_%H%M%S)"
  echo "Existing $TARGET found, renaming to $BACKUP"
  mv "$TARGET" "$BACKUP"
fi

mkdir -p "$TARGET"
cp -a "$NEW_BUILD/." "$TARGET/"

# Carry over server-only data that is never part of the build
if [ -n "$BACKUP" ] && [ -d "$BACKUP/storage" ]; then
  cp -a "$BACKUP/storage" "$TARGET/storage"
fi

# .env is generated from GitHub secrets by the workflow on every deploy
cp "$STAGING_DIR/app.env" "$TARGET/.env"

chown -R "$OWNER" "$TARGET"
find "$TARGET" -type d -exec chmod 755 {} +
find "$TARGET" -type f -exec chmod 644 {} +
chmod 600 "$TARGET/.env"

rm -rf "$STAGING_DIR"

# (Re)start the app under pm2 as the owner of the site directory
if pm2_as_owner "pm2 describe '$PM2_NAME' >/dev/null 2>&1"; then
  echo "Reloading pm2 process $PM2_NAME"
  pm2_as_owner "pm2 delete '$PM2_NAME' && NODE_ENV=production pm2 start server.js --name '$PM2_NAME' --update-env"
else
  echo "Starting pm2 process $PM2_NAME"
  pm2_as_owner "NODE_ENV=production pm2 start server.js --name '$PM2_NAME' --update-env"
fi
pm2_as_owner "pm2 save"

# Keep only the 5 most recent backups (timestamped names sort chronologically)
KEEP_BACKUPS=5
find "$SITES_DIR" -maxdepth 1 -type d -name "${SITE_NAME}_[0-9]*_[0-9]*" -printf '%f\n' \
  | sort -r \
  | tail -n +$((KEEP_BACKUPS + 1)) \
  | while read -r old; do
      echo "Removing old backup $SITES_DIR/$old"
      rm -rf "${SITES_DIR:?}/$old"
    done

echo "Deployed to $TARGET"
