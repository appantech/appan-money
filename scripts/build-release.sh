#!/usr/bin/env bash
# Builds the app into a self-contained release, like a Go binary:
#   dist/release/appanmoney   Node runtime + app + dependencies in one executable
#   dist/release/views/       EJS templates (read from disk next to the binary)
#   dist/release/public/      static assets
# The binary targets the OS/CPU of the Node that runs this script, so CI
# (ubuntu-latest, Node 24) produces a Linux x64 binary for the server.
set -euo pipefail

cd "$(dirname "$0")/.."
BIN_NAME="appanmoney"
OUT="dist"
RELEASE="$OUT/release"

NODE_MAJOR="$(node -p 'process.versions.node.split(".")[0]')"
if [ "$NODE_MAJOR" -lt 22 ]; then
  echo "ERROR: building the binary needs Node 22+ (found $(node --version))" >&2
  exit 1
fi

rm -rf "$OUT"
mkdir -p "$RELEASE"

# 1. Bundle the app and its dependencies into one CommonJS file
npx esbuild server.js --bundle --platform=node --target="node$NODE_MAJOR" \
  --format=cjs --outfile="$OUT/server.js" --log-level=warning

# 2. Turn the bundle into a single-executable-application blob
cat > "$OUT/sea-config.json" <<JSON
{
  "main": "$OUT/server.js",
  "output": "$OUT/sea-prep.blob",
  "disableExperimentalSEAWarning": true,
  "useCodeCache": false
}
JSON
node --experimental-sea-config "$OUT/sea-config.json"

# 3. Inject the blob into a copy of the node binary
BIN="$RELEASE/$BIN_NAME"
cp "$(command -v node)" "$BIN"
chmod u+w "$BIN"
POSTJECT_ARGS=(--sentinel-fuse NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2)
if [ "$(uname -s)" = "Darwin" ]; then
  codesign --remove-signature "$BIN"
  POSTJECT_ARGS+=(--macho-segment-name NODE_SEA)
fi
npx postject "$BIN" NODE_SEA_BLOB "$OUT/sea-prep.blob" "${POSTJECT_ARGS[@]}"
if [ "$(uname -s)" = "Darwin" ]; then
  codesign --sign - "$BIN"
fi

# 4. Files the app reads from disk at runtime
cp -R views public "$RELEASE/"

echo "Built $RELEASE ($(du -sh "$RELEASE" | cut -f1)) with Node $(node --version) for $(uname -s)/$(uname -m)"
