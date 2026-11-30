#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TARGET_PORTAL="$ROOT_DIR/academy/public/portal"

mkdir -p "$TARGET_PORTAL/kz" "$TARGET_PORTAL/data"

for f in index.html kazakhstan.html catalog.html international.html languages.html legal-english.html english-resources.html law-in-europe.html scholarships.html; do
  if [ -f "$ROOT_DIR/$f" ]; then
    cp "$ROOT_DIR/$f" "$TARGET_PORTAL/$f"
  elif [ -f "$ROOT_DIR/portal/$f" ]; then
    cp "$ROOT_DIR/portal/$f" "$TARGET_PORTAL/$f"
  fi
done

find "$ROOT_DIR" -maxdepth 1 \( -name "*.js" -o -name "*.css" -o -name "*.svg" -o -name "*.jpg" -o -name "*.png" -o -name "robots.txt" -o -name "sitemap.xml" \) -exec cp {} "$TARGET_PORTAL/" \;
[ -f "$ROOT_DIR/data/qa.json" ] && cp "$ROOT_DIR/data/qa.json" "$TARGET_PORTAL/data/qa.json"

if [ -d "$ROOT_DIR/kz" ]; then
  find "$ROOT_DIR/kz" -maxdepth 1 -type f ! -name "*.zip" -exec cp {} "$TARGET_PORTAL/kz/" \;
fi

find "$TARGET_PORTAL" -name "*.zip" -delete
echo "Portal files synced to $TARGET_PORTAL"
