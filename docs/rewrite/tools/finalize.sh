#!/bin/sh
# Final build of the rewrite script: tidy the scripts, check coverage, render the PDF and DOCX.
# Safe to re-run after the author edits the scripts.
#
#   sh docs/rewrite/tools/finalize.sh
set -e
cd "$(dirname "$0")/../../.."
R=docs/rewrite

# 1. "rewrites" that only changed dots/quote style become kept lines again
python3 $R/tools/retag_kept.py
# 2. curly quotes and … everywhere except kept lines, ${…} code and chess notation
python3 $R/tools/normquotes.py
# 3. every original string accounted for (exits non-zero on any gap)
node $R/tools/build.mjs --check
python3 $R/tools/lint.py | tail -1

# 4. the invented-details ledger becomes the PDF's appendix
if [ -f $R/INVENTED.md ]; then
  pandoc $R/INVENTED.md -f gfm-tex_math_dollars -t html5 -o $R/APPENDIX.html
  sed -i 's/<h1 id="appendix[^"]*">/<h1 class="appendix">/' $R/APPENDIX.html
fi

# 5. render
node $R/tools/build.mjs
python3 $R/tools/printpdf.py $R/out/script.html $R/WAYFARING_STARS_REWRITE_SCRIPT.pdf
# the Word file: built from out/script_docx.html (one paragraph per line, the script's own
# text, so tools/import_docx.py can read the author's edits back). Never overwrite a DOCX the
# author has edited: import it first (import_docx.py AUTHOR.docx out/docx_base.docx).
D=$R/WAYFARING_STARS_REWRITE_SCRIPT.docx
if [ -f $D ] && [ "$(sha1sum < $D)" != "$(cat $R/out/.docx.sha 2>/dev/null)" ]; then
  D=$R/out/WAYFARING_STARS_REWRITE_SCRIPT.generated.docx
  echo "NOTE: the author's DOCX has edits since it was generated; wrote the new one to $D instead"
fi
pandoc $R/out/script_docx.html -f html -o $D 2>/dev/null
if [ "$D" = "$R/WAYFARING_STARS_REWRITE_SCRIPT.docx" ]; then
  sha1sum < $D > $R/out/.docx.sha
  cp $D $R/out/docx_base.docx   # what the author starts editing from
fi
echo "done: $R/WAYFARING_STARS_REWRITE_SCRIPT.pdf and .docx"
