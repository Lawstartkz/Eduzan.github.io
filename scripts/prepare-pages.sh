#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DEST="$ROOT/dist/portal"
rm -rf "$DEST"
mkdir -p "$DEST"
rsync -a \
  --exclude='*.md' \
  --exclude='*.zip' \
  --exclude='*.diff' \
  --exclude='*.log' \
  --exclude='.env' \
  --exclude='.env.*' \
  --exclude='*.sql' \
  "$ROOT/portal/" "$DEST/"
touch "$DEST/.nojekyll"
echo "Portal artifact prepared at: $DEST"
