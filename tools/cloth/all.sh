#!/bin/bash
# The cloth in the horror's 3D (js/ui/khan/cloth.js): sews every piece, lets it fall, and writes the table at the end of cloth.js.
# It takes a few minutes, and it's only needed if one of the pieces changes. It needs Node, and Python with Pillow for the pictures in pics/.
cd "$(dirname "$0")" || exit 1; mkdir -p out pics
printf '%s\n' "towel.mjs over 1" "towel.mjs over 5" "towel.mjs slid 3" "towel.mjs pile 3" "towel.mjs pile 4" "misc.mjs strip 1" "misc.mjs peg 2" "misc.mjs bar 1" "misc.mjs bar 2" "misc.mjs apron 1" "misc.mjs apron 2" "misc.mjs cover 1" "misc.mjs cover 2" "misc.mjs cover 3" "misc.mjs cover 4" "misc.mjs car 1" "silk.mjs 1" "silk.mjs 2" "silk.mjs 3" "coat.mjs 1" "coat.mjs 2" "coat.mjs 5" "coat.mjs 6" "coat.mjs 7" "coat.mjs 8" | xargs -P 5 -I{} sh -c 'node {}' || exit 1
rm -f pics/*.pgm
node pack.mjs && node -e "
const fs = require('fs'); const p = '../../js/ui/khan/cloth.js'; const s = fs.readFileSync(p, 'utf8'); const at = s.indexOf('const CUT = {'); if (at < 0) throw new Error('no table in cloth.js');
fs.writeFileSync(p, s.slice(0, s.indexOf('\n', at) + 1) + fs.readFileSync('cut.txt', 'utf8') + '};\n');"
