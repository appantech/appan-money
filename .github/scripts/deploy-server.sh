#!/usr/bin/env bash
# Runs on the i2k2 server as root (invoked via `sudo -S` from the deploy workflow).
# Usage: deploy-server.sh <staging_dir>
#   <staging_dir> must contain build.tar.gz and app.env produced by the workflow.
#
# The release is a self-contained binary (Node + app + dependencies) plus
# views/ and public/, so the server needs no Node, npm or pm2. systemd runs it
# as the site directory's owner, loads .env (written from GitHub secrets) and
# restarts it on crash and on boot.
set -euo pipefail

STAGING_DIR="$1"
SITES_DIR="/home/ubuntu/websites"
SITE_NAME="appanmoney.com"
SERVICE="appanmoney"
BIN_NAME="appanmoney"
TARGET="$SITES_DIR/$SITE_NAME"
UNIT_FILE="/etc/systemd/system/$SERVICE.service"

# Always remove the upload (it holds app.env with secrets), even when a check fails
trap 'rm -rf "$STAGING_DIR"' EXIT

cd /home/ubuntu

if [ ! -d "$SITES_DIR" ]; then
  echo "ERROR: $SITES_DIR does not exist" >&2
  exit 1
fi

# Extract the new release before touching the live directory so a bad upload
# never leaves the site missing.
NEW_BUILD="$STAGING_DIR/build"
mkdir -p "$NEW_BUILD"
tar -xzf "$STAGING_DIR/build.tar.gz" -C "$NEW_BUILD"

if [ ! -x "$NEW_BUILD/$BIN_NAME" ] || [ ! -d "$NEW_BUILD/views" ] || [ ! -d "$NEW_BUILD/public" ]; then
  echo "ERROR: extracted release is missing $BIN_NAME, views/ or public/" >&2
  exit 1
fi
if [ ! -s "$STAGING_DIR/app.env" ]; then
  echo "ERROR: app.env is missing from $STAGING_DIR" >&2
  exit 1
fi
# Make sure the binary runs on this machine (CPU/glibc) before going live.
# It starts the web server, so run it on a random free port (PORT=0), give it
# a moment and treat "still running" as OK.
PORT=0 "$NEW_BUILD/$BIN_NAME" >"$STAGING_DIR/check.log" 2>&1 &
CHECK_PID=$!
sleep 2
if kill -0 "$CHECK_PID" 2>/dev/null; then
  kill "$CHECK_PID" 2>/dev/null || true
  wait "$CHECK_PID" 2>/dev/null || true
else
  echo "ERROR: $BIN_NAME does not run on this server ($(uname -m)):" >&2
  head -10 "$STAGING_DIR/check.log" >&2
  exit 1
fi

# The app's port must be free, or already held by this service
APP_PORT="$(grep -E '^PORT=' "$STAGING_DIR/app.env" | tail -1 | cut -d= -f2)"
APP_PORT="${APP_PORT:-3000}"
if command -v ss >/dev/null; then
  PORT_OWNER="$(ss -Hltnp "sport = :$APP_PORT" 2>/dev/null || true)"
  SERVICE_PID="$(systemctl show -p MainPID --value "$SERVICE" 2>/dev/null || echo 0)"
  if [ -n "$PORT_OWNER" ] && { [ "${SERVICE_PID:-0}" = "0" ] || ! grep -q "pid=$SERVICE_PID," <<<"$PORT_OWNER"; }; then
    echo "ERROR: port $APP_PORT is already in use by another process:" >&2
    echo "$PORT_OWNER" >&2
    echo "Set the APP_PORT secret to a free port (and point the web server's proxy at it)." >&2
    exit 1
  fi
fi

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
chmod 755 "$TARGET/$BIN_NAME"
chmod 600 "$TARGET/.env"

rm -rf "$STAGING_DIR"

# ---------- systemd service (written here; nothing to set up by hand) ----------
RUN_USER="$(stat -c '%U' "$TARGET")"
RUN_GROUP="$(stat -c '%G' "$TARGET")"
UNIT_CONTENT="[Unit]
Description=Appan Money website
After=network.target

[Service]
Type=simple
User=$RUN_USER
Group=$RUN_GROUP
WorkingDirectory=$TARGET
EnvironmentFile=$TARGET/.env
ExecStart=$TARGET/$BIN_NAME
Restart=always
RestartSec=3
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=full

[Install]
WantedBy=multi-user.target"
if [ ! -f "$UNIT_FILE" ] || [ "$(cat "$UNIT_FILE")" != "$UNIT_CONTENT" ]; then
  echo "Writing $UNIT_FILE"
  printf '%s\n' "$UNIT_CONTENT" > "$UNIT_FILE"
  systemctl daemon-reload
fi
systemctl enable --quiet "$SERVICE"

# ---------- restart and health check, rolling back if the new release fails ----------
healthy() {
  for _ in $(seq 1 20); do
    sleep 1
    systemctl is-active --quiet "$SERVICE" || continue
    if command -v curl >/dev/null; then
      curl -fsS -o /dev/null "http://127.0.0.1:$APP_PORT/" && return 0
    else
      return 0
    fi
  done
  return 1
}

echo "Restarting $SERVICE"
systemctl restart "$SERVICE"
if ! healthy; then
  echo "ERROR: $SERVICE did not come up on port $APP_PORT. Recent logs:" >&2
  journalctl -u "$SERVICE" -n 30 --no-pager >&2 || true
  if [ -n "$BACKUP" ] && [ -x "$BACKUP/$BIN_NAME" ]; then
    echo "Rolling back to $BACKUP" >&2
    rm -rf "${TARGET}_failed"
    mv "$TARGET" "${TARGET}_failed"
    mv "$BACKUP" "$TARGET"
    systemctl restart "$SERVICE"
    healthy && echo "Rollback is serving on port $APP_PORT" >&2
  fi
  exit 1
fi
echo "$SERVICE is running on port $APP_PORT"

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
