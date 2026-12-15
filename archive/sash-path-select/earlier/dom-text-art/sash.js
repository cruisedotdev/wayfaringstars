// Winner's sashes in text (designs: content/sashes.js). drawSash() lays one out at any size, in
// columns and rows of the mono font: twisted cord fringe at both ends, braided hems, a patterned
// border, textured velvet, the race at the top, a crest, the name in stitched letters, a motif.
// It can also draw it partly rolled up from the bottom: the fabric above stays put, a roll with its
// fringe rides up, and everything under the roll is left transparent.

export const CARD = { cols: 26, rows: 56 };

// Stitched capitals, three rows high, in double-line box drawing.
const FONT = {
  A: ['╔═╗', '╠═╣', '╩ ╩'], B: ['╔╗ ', '╠╩╗', '╚═╝'], C: ['╔═╗', '║  ', '╚═╝'], D: ['╦═╗', '║ ║', '╩═╝'],
  E: ['╔══', '╠═ ', '╚══'], F: ['╔══', '╠═ ', '╩  '], G: ['╔═╗', '║ ╦', '╚═╝'], H: ['╦ ╦', '╠═╣', '╩ ╩'],
  I: ['╦', '║', '╩'], K: ['╦╔═', '╠╩╗', '╩ ╩'], L: ['╦  ', '║  ', '╩══'], M: ['╔╦╗', '║║║', '╩ ╩'],
  N: ['╔╗╔', '║║║', '╝╚╝'], O: ['╔═╗', '║ ║', '╚═╝'], P: ['╔═╗', '╠═╝', '╩  '], R: ['╦═╗', '╠╦╝', '╩╚═'],
  S: ['╔═╗', '╚═╗', '╚═╝'], T: ['╔╦╗', ' ║ ', ' ╩ '], U: ['╦ ╦', '║ ║', '╚═╝'], V: ['╦  ╦', '╚╗╔╝', ' ╚╝ '],
  W: ['╦ ╦', '║║║', '╚╩╝'], Z: ['══╗', ' ╱ ', '╚══'], Y: ['╦ ╦', '╚╦╝', ' ╩ '],
  Ü: ['• •', '╦ ╦', '║ ║', '╚═╝'], Ö: ['• •', '╔═╗', '║ ║', '╚═╝'], Ä: ['• •', '╔═╗', '╠═╣', '╩ ╩'],
  "O'": ['╔═╗╜', '║ ║ ', '╚═╝ '],
};

// A stable 0–1 per cell.
function rnd(x, y, s = 7) {
  let n = (x * 374761393 + y * 668265263 + s * 2246822519) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function glyphs(word) {
  const out = [];
  for (let i = 0; i < word.length; i++) {
    const two = word.slice(i, i + 2);
    if (FONT[two]) { out.push(FONT[two]); i++; continue; }
    out.push(FONT[word[i].toUpperCase()] || [word[i]]);
  }
  return out;
}

// The name as stitched columns, or (plain) stacked letters when that won't fit.
function nameBlock(words, maxW, maxH, plainOK = true) {
  const cols = words.map((w) => {
    const gs = glyphs(w);
    const width = Math.max(...gs.map((g) => Math.max(...g.map((r) => [...r].length))));
    const rows = [];
    for (const g of gs) for (const r of g) { const n = [...r].length; const pad = Math.floor((width - n) / 2); rows.push(' '.repeat(pad) + r + ' '.repeat(width - n - pad)); }
    return { width, rows };
  });
  const gap = 2;
  const width = cols.reduce((a, c) => a + c.width, 0) + gap * (cols.length - 1);
  const height = Math.max(...cols.map((c) => c.rows.length));
  if (width <= maxW && height <= maxH) return { width, height, cols, gap };
  if (!plainOK) return null;
  const plain = words.map((w) => ({ width: 1, rows: [...w] }));
  const ph = Math.max(...plain.map((c) => c.rows.length));
  if (plain.length * 3 - 2 <= maxW && ph <= maxH) return { width: plain.length * 3 - 2, height: ph, cols: plain, gap: 2 };
  const flat = words.join(' ');
  return { width: Math.min(maxW, flat.length), height: 1, cols: [{ width: flat.length, rows: [flat] }], gap: 0 };
}

// key → [color class, background]. A key starting with E (other than E itself) is that color on
// the border stripe.
function cell(ch, key, bg = 'f') {
  if (key && key[0] === 'E' && key.length > 1) return [ch, key.slice(1), 'e'];
  if (key === 'E') return [ch, 'E', 'e'];
  return [ch, key, bg];
}

// Lay the sash out. opts: sealed, rolled (rows wound up from the bottom), sway (fringe phase).
export function sashGrid(spec, cols, rows, { sealed = false, rolled = 0, sway = 0 } = {}) {
  const G = Array.from({ length: rows }, () => new Array(cols).fill(null));
  const put = (x, y, ch, key, bg = 'f') => { if (y >= 0 && y < rows && x >= 0 && x < cols) G[y][x] = cell(ch, key, bg); };
  const FT = rows >= 40 ? 3 : 2;
  const FB = rows >= 40 ? 4 : 3;
  const hemTop = FT;
  const hemBot = rows - FB - 1;
  const bodyTop = hemTop + 1;
  const bodyBot = hemBot - 1;
  const BH = bodyBot - bodyTop + 1;
  const E = cols < 14 ? 1 : Math.min(spec.edgeWidth || 2, Math.floor(cols / 6));
  const F = cols - 2 * E;

  // fringe: one twisted cord per column, ends ragged, loops at the tips
  // (a cord on every other column; its turns alternate light and dark, and roll along with `sway`)
  const turn = (x, d) => ((d + x / 2 + sway) % 2 ? 'f' : 'h');
  for (let x = cols % 2 ? 0 : 1; x < cols; x += 2) {
    const lt = FT - (rnd(x, 1) < 0.3 ? 1 : 0);
    for (let d = 0; d < lt; d++) G[hemTop - 1 - d][x] = [d === lt - 1 ? '.' : '§', turn(x, d), 'n'];
    const lb = FB - (rnd(x, 2) < 0.3 ? 1 : 0) - (rnd(x, 3) < 0.1 ? 1 : 0) - (sway && rnd(x, sway, 5) < 0.15 ? 1 : 0);
    for (let d = 0; d < lb; d++) G[hemBot + 1 + d][x] = [d === lb - 1 ? '¦' : '§', d === lb - 1 ? 'h' : turn(x, d), 'n'];
  }
  // braided hems
  for (let x = 0; x < cols; x++) {
    put(x, hemTop, x % 2 ? '▀' : '▄', x % 4 < 2 ? 'f' : 'h');
    put(x, hemBot, x % 2 ? '▄' : '▀', x % 4 < 2 ? 'f' : 'h');
  }
  // velvet and border
  for (let y = bodyTop; y <= bodyBot; y++) {
    const yr = y - bodyTop;
    for (let x = E; x < cols - E; x++) {
      const t = spec.texture?.(x - E, yr, rnd(x, y));
      G[y][x] = t ? cell(t[0], t[1]) : [' ', 'x', 'f'];
    }
    for (let c = 0; c < E; c++) {
      const L = spec.edge(yr, c, rnd(c, y, 11), 0, BH);
      const R = spec.edge(yr, c, rnd(cols - 1 - c, y, 11), 1, BH);
      G[y][c] = cell(L[0], L[1]);
      G[y][cols - 1 - c] = cell(R[0], R[1]);
    }
  }

  // embroidery: clear a margin round each piece so it reads on the texture
  const clearBox = (x0, y0, w, h, pad = 1) => {
    for (let y = y0 - (pad ? 1 : 0); y < y0 + h + (pad ? 1 : 0); y++) {
      if (y < bodyTop || y > bodyBot) continue;
      for (let x = x0 - pad; x < x0 + w + pad; x++) if (x >= E && x < cols - E) G[y][x] = [' ', 'x', 'f'];
    }
  };
  const lineAt = (text, mask, key, y) => {
    const chars = [...text];
    const x0 = E + Math.floor((F - chars.length) / 2);
    chars.forEach((ch, i) => { if (ch !== ' ') put(x0 + i, y, ch, (mask && mask[i] && mask[i] !== ' ') ? mask[i] : key); });
    return x0;
  };
  const block = (lines, y, defKey = 'i', pad = 1) => {
    const w = Math.max(0, ...lines.map((l) => [...l[0]].length));
    if (!w) return;
    clearBox(E + Math.floor((F - w) / 2), y, w, lines.length, pad);
    lines.forEach((l, i) => { if (l[0]) lineAt(l[0], l[2] ? [...l[2]] : null, l[1] || defKey, y + i); });
  };

  let head = spec.head.map(([t, k]) => [t, k]);
  let crest = (spec.crest || []).map(([art, mask]) => [art, 'i', mask]);
  let divider = spec.divider || [];
  const foot = spec.foot || [];
  const widest = (ls) => Math.max(0, ...ls.map((l) => [...l[0]].length));
  if (widest(crest) > F - 2) crest = [];
  head = head.filter((l) => [...l[0]].length <= F - 2 || F < 8);
  const footH = foot.length;
  const topH = () => head.length + (crest.length ? crest.length + 1 : 0) + (divider.length ? divider.length + 1 : 0);
  const slack = () => BH - 2 - topH() - footH - 2;
  // Stitched letters if they fit, giving up the divider for them if need be; then plain letters;
  // the crest goes only if even those don't fit.
  let name = nameBlock(spec.name, F - 2, Math.max(1, slack()), false);
  if (!name && divider.length) { divider = []; name = nameBlock(spec.name, F - 2, Math.max(1, slack()), false); }
  if (!name) name = nameBlock(spec.name, F - 2, Math.max(1, slack()));
  if (name.height > slack() && crest.length) { crest = []; name = nameBlock(spec.name, F - 2, Math.max(1, slack())); }

  const free = Math.max(0, slack() - name.height);
  let y = bodyTop + 1 + Math.floor(free * 0.12);
  block(head, y);
  y += head.length + 1;
  if (crest.length) { block(crest, y, 'i', 1); y += crest.length + 1; }
  if (divider.length) { block(divider, y, 'T', 0); y += divider.length; }
  const footTop = bodyBot - footH;
  if (footH) block(foot, footTop, 'd', 0);
  const room = footTop - 1 - y;
  const ny = y + Math.max(0, Math.floor((room - name.height) / 2));
  const nx = E + Math.floor((F - name.width) / 2);
  clearBox(nx, ny, name.width, name.height, 1);
  let cx = nx;
  for (const c of name.cols) {
    const dy = spec.nameAlign === 'center' ? Math.floor((name.height - c.rows.length) / 2) : 0;
    c.rows.forEach((r, i) => [...r].forEach((ch, j) => { if (ch !== ' ') put(cx + j, ny + dy + i, ch, 'n'); }));
    cx += c.width + name.gap;
  }

  // sealed: a red wax seal pressed over the lower right border, ribbon tails hanging from it
  if (sealed) {
    const SEAL = [[' ▄▄▄ ', ' www '], ['█▓◙▓█', 'wwWww'], [' ▀█▀ ', ' www '], [' / \\ ', ' r r ']];
    const sx = cols - E - 4;
    const sy = Math.max(bodyTop + 2, footTop - SEAL.length - 1);
    SEAL.forEach(([art, mask], i) => [...art].forEach((ch, j) => { if (ch !== ' ') put(sx + j, sy + i, ch, mask[j]); }));
  }

  if (!rolled) return G;

  // rolled up from the bottom by `rolled` rows
  const R = Array.from({ length: rows }, () => new Array(cols).fill(null));
  const cut = Math.max(hemTop, hemBot - rolled);
  for (let yy = 0; yy <= cut; yy++) R[yy] = G[yy];
  const ry = cut + 1;
  const spin = rolled * 2;
  for (let x = 0; x < cols; x++) {
    const edgeCol = x < E || x >= cols - E;
    if (ry < rows && x > 0 && x < cols - 1) R[ry][x] = ['▄', 'v', 'n'];
    if (ry + 1 < rows) {
      if (x === 0) R[ry + 1][x] = ['(', 'v', 'n'];
      else if (x === cols - 1) R[ry + 1][x] = [')', 'v', 'n'];
      else R[ry + 1][x] = [(x + spin) % 7 < 2 ? '/' : edgeCol ? '│' : ' ', 'T', 'o'];
    }
    if (ry + 2 < rows && x > 0 && x < cols - 1) R[ry + 2][x] = ['▀', 'v', 'n'];
  }
  for (let d = 0; d < FB; d++) {
    const src = hemBot + 1 + d;
    const dst = ry + 3 + d;
    if (dst < rows && src < rows) R[dst] = G[src];
  }
  return R;
}

// The fully rolled state: how many rows the roll travels, and how tall the rolled header is.
export function rollSpan(rows) {
  const FT = rows >= 40 ? 3 : 2;
  const FB = rows >= 40 ? 4 : 3;
  const hemBot = rows - FB - 1;
  return { max: hemBot - FT, header: FT + 1 + 3 + FB };
}

// '_' is drawn below the font's line box, where the next row's background would cover it: use
// the lower eighth block, which sits inside the row.
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', _: '▁' };
export function gridHTML(G) {
  let out = '';
  for (const row of G) {
    out += '<div class="sr">';
    let run = '';
    let cur = null;
    const flush = () => {
      if (!run) return;
      out += cur ? `<span class="c-${cur[0]} b-${cur[1]}">${run}</span>` : run;
      run = '';
    };
    for (const c of row) {
      const k = c && !(c[2] === 'n' && c[0] === ' ') ? [c[1], c[2]] : null;
      if ((k && (!cur || cur[0] !== k[0] || cur[1] !== k[1])) || (!k && cur)) { flush(); cur = k; }
      const ch = c ? c[0] : ' ';
      run += ESC[ch] || ch;
    }
    flush();
    out += '</div>';
  }
  return out;
}

export function sashStyle(spec) {
  const c = spec.colors;
  return { '--roll': c.roll || c.edgeBg, '--field': c.field, '--tex': c.tex, '--edgeBg': c.edgeBg, '--edge': c.edge, '--trim': c.trim, '--ink': c.ink, '--gold': c.gold, '--accent': c.accent, '--leaf': c.leaf, '--ribbon': c.ribbon, '--fringe': c.fringe, '--fringe2': c.fringe2, '--silver': c.silver || c.ink };
}

// A plain sash for a path that has no design in content/sashes.js yet.
export function plainSash(path) {
  return {
    note: path.title || '',
    colors: { field: '#101010', tex: '#262626', edgeBg: '#3a3a3a', edge: '#e8e8e8', trim: '#8c8c8c', ink: '#e8e8e8', gold: '#cfcfcf', accent: '#ffffff', leaf: '#8c8c8c', ribbon: '#8c8c8c', fringe: '#cfcfcf', fringe2: '#8c8c8c' },
    head: [[String(path.title || '').toUpperCase(), 'd']],
    crest: [],
    name: String(path.name || '?').toUpperCase().split(/\s+/),
    foot: [],
    texture: (x) => (x % 2 === 0 ? ['¦', 'x'] : null),
    edge: (y, col) => (col === 0 ? [' ', 'E'] : ['│', 'T']),
  };
}
