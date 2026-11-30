#!/usr/bin/env bash
# Build the Next.js test site and publish it to ../spa-next/ (served by
# GitHub Pages at /spa-next/). Safe to run from any directory.
set -euo pipefail

SRC_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT_DIR="$SRC_DIR/../spa-next"

cd "$SRC_DIR"
npm ci
npm run build
rm -rf "$OUT_DIR"
cp -r out "$OUT_DIR"
# Jekyll renders {% include %} only in files with front matter, so give every
# page the front matter and the same two Mieruca tags as the other sites.
find "$OUT_DIR" -name '*.html' -not -path '*/_next/*' | while read -r f; do
  sed -i 's#</head>#{% include mieruca-heatmap-dev-tag.html %}{% include mieruca-optimize-dev.html %}</head>#' "$f"
  sed -i '1i ---\n---' "$f"
done
echo "published to $OUT_DIR"
