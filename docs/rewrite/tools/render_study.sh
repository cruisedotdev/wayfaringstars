#!/bin/sh
# Render docs/WRITING_STUDY.md to docs/WRITING_STUDY.pdf (pandoc + headless Firefox).
set -e
cd "$(dirname "$0")/../../.."
OUT=docs/rewrite/out
mkdir -p "$OUT"
pandoc docs/WRITING_STUDY.md -f gfm -t html5 -s \
  --metadata pagetitle="Wayfaring Stars: Writing Study" \
  --css "$(pwd)/docs/rewrite/tools/study.css" -o "$OUT/study.html"
python3 docs/rewrite/tools/printpdf.py "$OUT/study.html" docs/WRITING_STUDY.pdf
