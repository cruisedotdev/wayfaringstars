#!/bin/sh
# Render a study to PDF (pandoc + headless Firefox).
# usage: sh docs/study/tools/render_study.sh [STUDY.md]   (default: docs/study/WRITING_STUDY.md)
set -e
cd "$(dirname "$0")/../../.."
IN=${1:-docs/study/WRITING_STUDY.md}
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
pandoc "$IN" -f gfm -t html5 -s \
  --metadata pagetitle="Wayfaring Stars: Writing Study" \
  --css "$(pwd)/docs/study/tools/study.css" -o "$TMP/study.html"
python3 docs/rewrite/tools/printpdf.py "$TMP/study.html" "${IN%.md}.pdf"
