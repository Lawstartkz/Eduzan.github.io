#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ARTIFACT="$ROOT/dist/portal"
[[ -d "$ARTIFACT" ]] || { echo "ERROR: missing $ARTIFACT" >&2; exit 1; }
for forbidden in academy docs scripts _archive .github node_modules; do
  [[ ! -e "$ARTIFACT/$forbidden" ]] || { echo "ERROR: forbidden path $forbidden" >&2; exit 1; }
done
for required in index.html robots.txt data/qa.json; do
  [[ -f "$ARTIFACT/$required" ]] || { echo "ERROR: missing $required" >&2; exit 1; }
done
if find "$ARTIFACT" -type f \( -name '.env' -o -name '.env.*' -o -name '*.sql' -o -name '*.md' -o -name '*.zip' -o -name '*.diff' -o -name '*.log' \) -print -quit | grep -q .; then
  echo "ERROR: source, archive, or private files found in Pages artifact" >&2
  exit 1
fi
count=$(find "$ARTIFACT" -type f -name '*.html' | wc -l | tr -d ' ')
echo "PASS: Pages artifact contains $count HTML files; private and archive files are excluded."
