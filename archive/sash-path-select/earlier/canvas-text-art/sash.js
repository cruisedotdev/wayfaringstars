// Winner's sashes, painted in layers of text on a canvas (designs: content/sashes.js).
//
// layoutSash() places everything on a grid of mono-font cells (x in columns, y in rows; pieces can
// sit between cells and at other sizes). paintSash() paints the parts that hold still into one
// bitmap, back to front:
//   ground      velvet, border and hem colors, darker where the band curves away at its edges
//   weave       a half-size layer of fabric glyphs, offset half a cell, for the nap (spec.weave)
//   texture     full-size marks on the velvet and the border (spec.texture, spec.edge)
//   stitching   half-size running stitches inside the border, gold piping along the hems, knotted
//               tacks at the corners, and plaited knot bands where the fringe starts
//   details     tiny notes in the free velvet (spec.details)
//   embroidery  the race (small type), the crest, the name (large type) and the motif; every glyph
//               is drawn three times, shadow, thread and highlight, a pixel or so apart, so the
//               thread stands up off the cloth
// The fringe (Fringe, drawFringe) and the hanging cord (drawLoop) are drawn live on top so they can
// swing. drawRolled() draws the bitmap wound partway onto a roll; drawShadeCell() is the ░▒▓ flicker
// of cloth being woven.
//
// Patterns are anchored to the middle column, so a wide sash is the narrow one with more velvet at
// the sides: the open animation relies on that.

export const CARD = { cols: 26, rows: 56 };
export const FAMILY = "'DejaVu Sans Mono', 'Cascadia Mono', Menlo, Consolas, 'Liberation Mono', monospace";

// The mono font's line height and advance as fractions of its size, and where the baseline sits.
// Rows are exactly one line tall, so box drawing joins up from row to row.
let MET = null;
export function metrics() {
  if (MET) return MET;
  const c = document.createElement('canvas').getContext('2d');
  c.font = `100px ${FAMILY}`;
  const t = c.measureText('█');
  const asc = t.fontBoundingBoxAscent;
  const ratio = (asc + t.fontBoundingBoxDescent) / 100;
  const adv = c.measureText('M').width / 100;
  const ok = ratio > 0.9 && ratio < 1.6;
  MET = { ratio: ok ? ratio : 1.164, asc: ok ? asc / 100 : 0.928, adv: adv > 0.4 && adv < 0.8 ? adv : 0.602 };
  return MET;
}
// Cell size for a font size.
export const cellOf = (fs) => { const m = metrics(); return { fs, cw: fs * m.adv, lh: fs * m.ratio }; };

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
export function rnd(x, y, s = 7) {
  let n = (Math.round(x * 7) * 374761393 + Math.round(y * 7) * 668265263 + s * 2246822519) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ── colors ──
const hex = (c) => { const m = /^#?([0-9a-f]{6})$/i.exec(c || ''); const n = m ? parseInt(m[1], 16) : 0; return [n >> 16, (n >> 8) & 255, n & 255]; };
const toHex = (a) => `#${a.map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('')}`;
export const mix = (a, b, t) => { const A = hex(a); const B = hex(b); return toHex(A.map((v, i) => v + (B[i] - v) * t)); };

// Color keys (see content/sashes.js) to colors.
export function palette(spec) {
  const c = spec.colors;
  const P = {
    i: c.ink, n: c.ink, g: c.gold, a: c.accent, l: c.leaf, r: c.ribbon, s: c.silver || c.ink,
    d: mix(c.ink, c.field, 0.45), x: c.tex, E: c.edge, T: c.trim, f: c.fringe, h: c.fringe2,
    v: c.roll || c.edgeBg, q: '#d9cfb2', k: '#2a2418', w: '#a3221f', W: '#4e0b0b', p: '#efe8ff',
    field: c.field, edgeBg: c.edgeBg, hem: mix(c.fringe2, '#000000', 0.62), shadow: '#000000',
    crack: mix(c.field, '#000000', 0.55), white: '#ffffff',
  };
  P.fb = mix(c.fringe, '#000000', 0.42);
  P.hb = mix(c.fringe2, '#000000', 0.42);
  return P;
}
// The same palette, greyed and darkened: a sealed sash in the rack.
const DIM = new WeakMap();
export function dimmed(P) {
  if (DIM.has(P)) return DIM.get(P);
  const out = {};
  for (const [k, v] of Object.entries(P)) {
    if (typeof v !== 'string' || v[0] !== '#') { out[k] = v; continue; }
    const [r, g, b] = hex(v);
    const y = 0.3 * r + 0.59 * g + 0.11 * b;
    out[k] = toHex([r, g, b].map((c) => (y + (c - y) * 0.45) * 0.72));
  }
  DIM.set(P, out);
  return out;
}
const colorOf = (P, key, hi) => {
  const base = P[key] || (key && key[0] === '#' ? key : P.i);
  return hi ? mix(base, '#ffffff', 0.55) : base;
};

function glyphs(word) {
  const out = [];
  for (let i = 0; i < word.length; i++) {
    const two = word.slice(i, i + 2);
    if (FONT[two]) { out.push(FONT[two]); i++; continue; }
    out.push(FONT[word[i].toUpperCase()] || [word[i]]);
  }
  return out;
}
// The name as stitched columns of box letters, one column per word.
function stitchedBlock(words) {
  const cols = words.map((w) => {
    const gs = glyphs(w);
    const width = Math.max(...gs.map((g) => Math.max(...g.map((r) => [...r].length))));
    const rows = [];
    for (const g of gs) for (const r of g) { const n = [...r].length; const pad = Math.floor((width - n) / 2); rows.push(' '.repeat(pad) + r + ' '.repeat(width - n - pad)); }
    return { width, rows };
  });
  return { cols, gap: 2, width: cols.reduce((a, c) => a + c.width, 0) + 2 * (cols.length - 1), height: Math.max(...cols.map((c) => c.rows.length)) };
}
// Plain stacked letters, when the stitched ones won't fit.
function plainBlock(words) {
  const cols = words.map((w) => ({ width: 1, rows: [...w] }));
  return { cols, gap: 2, width: cols.length * 3 - 2, height: Math.max(...cols.map((c) => c.rows.length)) };
}
const fitK = (b, maxW, maxH, ks) => ks.find((k) => b.width * k <= maxW && b.height * k <= maxH);

// ── layout ──
// opts.like: a layout of the same sash at the same rows to copy the vertical plan from, so a wide
// copy matches the narrow one line for line.
export function layoutSash(spec, cols, rows, { sealed = false, like = null } = {}) {
  const FT = rows >= 40 ? 3 : 2;
  const FB = rows >= 40 ? 4 : 3;
  const hemTop = FT;
  const hemBot = rows - FB - 1;
  const bodyTop = hemTop + 1;
  const bodyBot = hemBot - 1;
  const BH = bodyBot - bodyTop + 1;
  const E = cols < 14 ? 1 : Math.min(spec.edgeWidth || 2, Math.floor(cols / 6));
  const F = cols - 2 * E;
  const mid = cols / 2;
  const S = {
    spec, cols, rows, FT, FB, hemTop, hemBot, bodyTop, bodyBot, BH, E, F, mid, sealed,
    cells: Array.from({ length: rows }, () => new Array(cols).fill(null)),
    bg: Array.from({ length: rows }, () => new Array(cols).fill(null)),
    clr: Array.from({ length: rows }, () => new Array(cols).fill(0)),
    fg: Array.from({ length: rows }, () => new Array(cols).fill(null)),
    ops: [], boxes: {},
  };
  // texture coordinates, counted from the middle so every width shares them
  const tx = (x) => x - Math.floor(mid) + 120;

  // ground: hems, velvet, border
  for (let x = 0; x < cols; x++) { S.bg[hemTop][x] = 'hem'; S.bg[hemBot][x] = 'hem'; }
  for (let y = bodyTop; y <= bodyBot; y++) {
    const yr = y - bodyTop;
    for (let x = E; x < cols - E; x++) {
      S.bg[y][x] = 'field';
      const t = spec.texture?.(tx(x), yr, rnd(tx(x), y));
      if (t) S.cells[y][x] = [t[0], t[1]];
    }
    for (let c = 0; c < E; c++) {
      for (const side of [0, 1]) {
        const x = side ? cols - 1 - c : c;
        const [ch, key] = spec.edge(yr, c, rnd(c + side * 50, y, 11), side, BH);
        const onEdge = key && key[0] === 'E';
        S.bg[y][x] = onEdge ? 'edgeBg' : 'field';
        S.cells[y][x] = [ch, onEdge && key.length > 1 ? key.slice(1) : key];
      }
    }
  }

  // ── ops: glyphs placed anywhere, at any size ──
  // L: layer (3–3.2 stitching, 4–4.3 details, 5–7 embroidery shadow/thread/highlight, 7.5–7.7
  // details over the embroidery, 8–10 seal)
  const op = (L, ch, x, y, k, key, extra = {}) => { S.ops.push({ L, ch, x, y, k, key, a: 1, dx: 0, dy: 0, ...extra }); };
  // shadow, thread, highlight on layers base, base + step, base + 2 × step
  const raised = (ch, x, y, k, key, extra = {}, base = 5, step = 1) => {
    op(base, ch, x, y, k, 'shadow', { ...extra, a: 0.82 * (extra.a ?? 1), dx: 0.085, dy: 0.1 });
    op(base + step, ch, x, y, k, key, extra);
    op(base + 2 * step, ch, x, y, k, key, { ...extra, hi: true, a: 0.42 * (extra.a ?? 1), dx: -0.05, dy: -0.06 });
  };
  // Mark cells under a piece as cleared (texture skipped, weave faded).
  const clearBox = (x0, y0, w, h, px = 0.6, py = 0.35) => {
    for (let y = Math.floor(y0 - py); y < Math.ceil(y0 + h + py); y++) {
      if (y < bodyTop || y > bodyBot) continue;
      for (let x = Math.floor(x0 - px); x < Math.ceil(x0 + w + px); x++) if (x >= E && x < cols - E) S.clr[y][x] = 1;
    }
  };
  const textLine = (text, y, k, key, mask, how = raised) => {
    const chars = [...text];
    const x0 = mid - (chars.length * k) / 2;
    chars.forEach((ch, i) => { if (ch !== ' ') how(ch, x0 + i * k, y, k, mask && mask[i] && mask[i] !== ' ' ? mask[i] : key); });
    return { x0, w: chars.length * k };
  };

  // ── the vertical plan (shared with wide copies) ──
  let plan = like?.plan && like.rows === rows ? like.plan : null;
  if (!plan) {
    const headK = (key) => (key === 'i' ? 0.9 : 0.72);
    const head = spec.head.map(([t, key, k]) => ({ t, key, k: k || headK(key) })).filter((l) => [...l.t].length * l.k <= F - 1.2);
    let crest = spec.crest || [];
    if (Math.max(0, ...crest.map(([a]) => [...a].length)) > F - 1) crest = [];
    let divider = (spec.divider || []).filter(([t]) => t).map(([t, key, k]) => ({ t, key: key || 'T', k: k || 0.85 }));
    const foot = (spec.foot || []).map(([t, key, k]) => ({ t, key: key || 'd', k: k || (key === 'd' ? 0.72 : 0.9) }));
    const footH = foot.reduce((a, l) => a + l.k, 0);
    const headH = head.reduce((a, l) => a + l.k, 0);
    const topH = () => headH + (crest.length ? 0.7 + crest.length : 0) + (divider.length ? 0.55 + divider.reduce((a, l) => a + l.k, 0) : 0);
    const avail = () => BH - 2.2 - topH() - footH - 1.4;
    let block = stitchedBlock(spec.name);
    let k = fitK(block, F - 2, avail(), [1.35, 1.25, 1.15, 1.05, 1]);
    if (!k && divider.length) { divider = []; k = fitK(block, F - 2, avail(), [1.25, 1.15, 1.05, 1]); }
    if (!k) { block = plainBlock(spec.name); k = fitK(block, F - 2, avail(), [1.3, 1.15, 1]); }
    if (!k && crest.length) { crest = []; k = fitK(block, F - 2, avail(), [1.3, 1.15, 1]); }
    if (!k) { const flat = spec.name.join(' '); block = { cols: [{ width: flat.length, rows: [flat] }], gap: 0, width: flat.length, height: 1 }; k = Math.min(1, (F - 2) / flat.length); }
    block.stitched = block.cols.some((c) => c.width > 1);
    const free = Math.max(0, avail() - block.height * k);
    let y = bodyTop + 1 + free * 0.1;
    const items = [];
    for (const l of head) { items.push({ kind: 'text', part: 'head', ...l, y }); y += l.k; }
    if (crest.length) {
      y += 0.7;
      crest.forEach(([art, mask], i) => items.push({ kind: 'text', part: 'crest', t: art, key: 'i', mask, k: 1, y: y + i }));
      y += crest.length;
    }
    if (divider.length) { y += 0.55; for (const l of divider) { items.push({ kind: 'text', part: 'divider', ...l, y }); y += l.k; } }
    const footTop = bodyBot + 1 - 0.85 - footH;
    let fy = footTop;
    for (const l of foot) { items.push({ kind: 'text', part: 'foot', ...l, y: fy }); fy += l.k; }
    const room = footTop - 0.5 - y;
    items.push({ kind: 'name', block, k, y: y + Math.max(0, (room - block.height * k) / 2) });
    plan = { items, footTop };
  }
  S.plan = plan;
  S.footTop = plan.footTop;

  // ── embroidery ──
  const grow = (name, x0, y0, w, h) => {
    const b = S.boxes[name];
    if (!b) { S.boxes[name] = { x0, y0, w, h }; return; }
    const x1 = Math.max(b.x0 + b.w, x0 + w);
    const y1 = Math.max(b.y0 + b.h, y0 + h);
    b.x0 = Math.min(b.x0, x0); b.y0 = Math.min(b.y0, y0); b.w = x1 - b.x0; b.h = y1 - b.y0;
  };
  for (const it of plan.items) {
    if (it.kind === 'text') {
      const { x0, w } = textLine(it.t, it.y, it.k, it.key, it.mask ? [...it.mask] : null);
      grow(it.part, x0, it.y, w, it.k);
      continue;
    }
    const { block, k, y } = it;
    const nx = mid - (block.width * k) / 2;
    let cx = nx;
    for (const c of block.cols) {
      const dy = spec.nameAlign === 'center' ? Math.floor((block.height - c.rows.length) / 2) : 0;
      c.rows.forEach((r, i) => [...r].forEach((ch, j) => { if (ch !== ' ') raised(ch, cx + j * k, y + (dy + i) * k, k, 'n', { bold: block.stitched }); }));
      cx += (c.width + block.gap) * k;
    }
    S.boxes.name = { x0: nx, y0: y, w: block.width * k, h: block.height * k, k };
  }
  for (const [name, b] of Object.entries(S.boxes)) clearBox(b.x0, b.y0, b.w, b.h, name === 'name' ? 0.9 : 0.6, name === 'name' ? 0.6 : 0.35);

  // ── stitching ──
  const stitchRaised = (ch, x, y, k, key, extra) => raised(ch, x, y, k, key, extra, 3, 0.1);
  for (let y = bodyTop; y < bodyBot + 1; y += 0.5) {
    op(3, '╎', E - 0.25, y, 0.5, 'T', { a: 0.85 });
    op(3, '╎', cols - E - 0.25, y, 0.5, 'T', { a: 0.85 });
  }
  for (let x = E; x < cols - E - 0.01; x += 0.5) {
    stitchRaised('━', x, bodyTop - 0.25, 0.5, 'g');
    stitchRaised('━', x, bodyBot + 0.75, 0.5, 'g');
  }
  for (const [x, y] of [[E, bodyTop], [cols - E, bodyTop], [E, bodyBot + 1], [cols - E, bodyBot + 1]]) stitchRaised('✕', x - 0.3, y - 0.3, 0.6, 'g');
  // plaited knot bands on the hem rows, and a knot where each front cord starts
  for (const [y, outer] of [[hemTop, hemTop - 0.25], [hemBot, hemBot + 0.75]]) {
    for (let x = 0; x < cols - 0.01; x += 0.5) {
      const n = Math.round(x * 2);
      const key = Math.floor(n / 2) % 2 ? 'h' : 'f';
      stitchRaised(n % 2 ? '╲' : '╱', x, y, 0.5, key);
      stitchRaised(n % 2 ? '╱' : '╲', x, y + 0.5, 0.5, key);
    }
    const m0 = Math.floor(mid);
    for (let x = 0; x < cols; x++) if ((((x - m0) % 2) + 2) % 2 === 0) stitchRaised('●', x + 0.25, outer, 0.5, 'f');
  }

  // ── details ──
  spec.details?.({
    S, op, raised: (ch, x, y, k, key, extra, over = false) => raised(ch, x, y, k, key, extra, over ? 7.5 : 4.1, 0.1),
    tiny: (text, x, y, k, key, a = 1, extra = {}) => [...text].forEach((ch, i) => { if (ch !== ' ') op(4, ch, x + i * k, y, k, key, { a, ...extra }); }),
    tinyC: (text, cx, y, k, key, a = 1) => { const n = [...text].length; [...text].forEach((ch, i) => { if (ch !== ' ') op(4, ch, cx - (n * k) / 2 + i * k, y, k, key, { a }); }); },
    tx, inBody: (x, y) => x >= E && x < cols - E && y >= bodyTop && y < bodyBot + 1,
    cleared: (x, y) => S.clr[Math.floor(y)]?.[Math.floor(x)] === 1,
  });

  // ── sealed: a wax seal pressed over the lower right, ribbon tails under it ──
  if (sealed) {
    const SEAL = [[' ▄▄▄ ', ' www '], ['█▓◙▓█', 'wwWww'], [' ▀█▀ ', ' www '], [' / \\ ', ' r r ']];
    const sx = cols - E - 4.4;
    const sy = Math.max(bodyTop + 2, S.footTop - SEAL.length - 0.6);
    SEAL.forEach(([art, mask], i) => [...art].forEach((ch, j) => { if (ch !== ' ') raised(ch, sx + j, sy + i, 1, mask[j], {}, 8); }));
  }

  // the thread color over each cell, for the ░▒▓ of weaving
  for (const o of S.ops) {
    if (o.L !== 6 && o.L !== 9) continue;
    const y = Math.floor(o.y + o.k / 2);
    const x = Math.floor(o.x + o.k / 2);
    if (S.fg[y] && x >= 0 && x < cols) S.fg[y][x] = o.key;
  }
  return S;
}

// ── painting ──
const fontOf = (fs, bold) => `${bold ? 'bold ' : ''}${fs.toFixed(2)}px ${FAMILY}`;

// Repeated glyphs are drawn as one string a row (spaces in the gaps) rather than one call each,
// which is many times faster. That only lines up if the glyph has the font's own advance: one
// that falls back to another font is drawn on its own.
const STEADY = new Map();
let probe = null;
function steady(ch) {
  let ok = STEADY.get(ch);
  if (ok !== undefined) return ok;
  probe ||= document.createElement('canvas').getContext('2d');
  probe.font = fontOf(100);
  ok = Math.abs(probe.measureText(ch).width - metrics().adv * 100) < 0.6;
  STEADY.set(ch, ok);
  return ok;
}

// Small pre-drawn glyph images, by font size, device scale, glyph and colour.
const STAMPS = new Map();
function stamper(fs, dpr) {
  const key = `${fs.toFixed(3)}|${dpr}`;
  let st = STAMPS.get(key);
  if (st) return st;
  const { cw, lh } = cellOf(fs);
  const M = metrics();
  const pad = 2;
  const w = Math.ceil(cw * dpr) + 2 * pad;
  const h = Math.ceil(lh * dpr) + 2 * pad;
  const cache = new Map();
  st = (ch, color) => {
    const k = ch + color;
    let cv = cache.get(k);
    if (!cv) {
      cv = document.createElement('canvas');
      cv.width = w;
      cv.height = h;
      const g = cv.getContext('2d');
      g.font = fontOf(fs * dpr);
      g.fillStyle = color;
      g.fillText(ch, pad, pad + M.asc * fs * dpr);
      cache.set(k, cv);
    }
    return cv;
  };
  st.pad = pad;
  if (STAMPS.size > 24) STAMPS.clear();
  STAMPS.set(key, st);
  return st;
}

// The ops in drawing order. The stitching repeats all along the hems, so its runs are joined into
// strings (one a row and style).
function opRuns(S) {
  if (S.runs) return S.runs;
  const sorted = S.ops.slice().sort((a, b) => a.L - b.L);
  const runs = [];
  const one = (o) => runs.push({ ...o, x1: o.x + o.k * [...o.ch].length });
  for (let i = 0; i < sorted.length; ) {
    const L = sorted[i].L;
    let j = i;
    while (j < sorted.length && sorted[j].L === L) j++;
    if (L >= 3 && L < 3.5) {
      const groups = new Map();
      for (let q = i; q < j; q++) {
        const o = sorted[q];
        if (o.rot || !steady(o.ch)) { one(o); continue; }
        const key = `${o.y}|${o.k}|${o.key}|${o.a}|${o.dx}|${o.dy}|${o.hi ? 1 : 0}|${o.bold ? 1 : 0}`;
        let gr = groups.get(key);
        if (!gr) groups.set(key, (gr = []));
        gr.push(o);
      }
      for (const gr of groups.values()) {
        gr.sort((a, b) => a.x - b.x);
        let cur = null;
        for (const o of gr) {
          const gap = cur ? (o.x - cur.x1) / o.k : -1;
          const steps = Math.round(gap);
          if (cur && steps >= 0 && steps <= 8 && Math.abs(gap - steps) < 1e-3) {
            cur.ch += ' '.repeat(steps) + o.ch;
            cur.x1 = o.x + o.k;
          } else {
            cur = { ...o, x1: o.x + o.k };
            runs.push(cur);
          }
        }
      }
    } else for (let q = i; q < j; q++) one(sorted[q]);
    i = j;
  }
  return (S.runs = runs);
}

// Paint the still parts of a sash into a bitmap at this font size (device pixels × dpr).
// A wide one can be painted a few columns at a time: pass the canvas from an earlier call as
// into, and from/to (columns). Each slice draws everything that reaches into it, clipped to it.
export function paintSash(S, P, { fs, dpr = 1, into = null, from = 0, to = S.cols }) {
  const { cw, lh } = cellOf(fs);
  const M = metrics();
  const { cols, rows, E, bodyTop, bodyBot, hemTop, hemBot, spec } = S;
  const cv = into || document.createElement('canvas');
  if (!into) {
    cv.width = Math.ceil(cols * cw * dpr);
    cv.height = Math.ceil(rows * lh * dpr);
  }
  const g = cv.getContext('2d');
  g.save();
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.textBaseline = 'alphabetic';
  const W = cols * cw;
  const sliced = from > 0 || to < cols;
  if (sliced) {
    g.beginPath();
    g.rect(from * cw, 0, (to - from) * cw, rows * lh);
    g.clip();
  }
  const xa = Math.max(0, from - 1);
  const xb = Math.min(cols, to + 1);

  // ground
  for (let y = 0; y < rows; y++) {
    let x = xa;
    while (x < xb) {
      const b = S.bg[y][x];
      let x2 = x + 1;
      while (x2 < xb && S.bg[y][x2] === b) x2++;
      if (b) { g.fillStyle = P[b]; g.fillRect(x * cw, y * lh, (x2 - x) * cw + 0.5, lh + 0.5); }
      x = x2;
    }
  }

  // weave: half-size, offset half a (half) cell, fading under embroidery
  const weave = spec.weave || ((u, v, r) => ((u + v) % 2 === 0 ? ['·', 'x', 0.3 + r * 0.3] : null));
  g.font = fontOf(fs / 2);
  const m0 = Math.floor(S.mid);
  const stagger = spec.weaveStagger ?? 0.25;
  // setting a style is dear when it happens tens of thousands of times: only when it changes
  let alpha = 1;
  let fill = '';
  const style = (f, a) => {
    if (a !== alpha) g.globalAlpha = alpha = a;
    if (f !== fill) g.fillStyle = fill = f;
  };
  const wx0 = Math.max(E, xa);
  const wx1 = Math.min(cols - E, xb);
  // The weave is tens of thousands of tiny glyphs, each with its own strength: each one is
  // stamped from a small pre-drawn image, at whole device pixels so it stays sharp.
  const stamp = stamper(fs / 2, dpr);
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  for (let y = bodyTop; y <= bodyBot; y++) {
    for (let sy = 0; sy < 2; sy++) {
      // every other half-row sits over a little (spec.weaveStagger), like the rows of a weave
      const by = Math.round((y + sy / 2) * lh * dpr) - stamp.pad;
      for (let x = wx0; x < wx1; x++) {
        const fade = S.clr[y][x] ? 0.35 : 1;
        for (let sx = 0; sx < 2; sx++) {
          const u = (x - m0 + 120) * 2 + sx;
          const v = (y - bodyTop) * 2 + sy;
          const w = weave(u, v, rnd(u, v, 3));
          if (!w) continue;
          const a = (w[2] ?? 0.4) * fade;
          if (a !== alpha) g.globalAlpha = alpha = a;
          g.drawImage(stamp(w[0], colorOf(P, w[1])), Math.round((x + sx / 2 + (sy ? stagger : 0)) * cw * dpr) - stamp.pad, by);
        }
      }
    }
  }
  g.restore();
  alpha = 1;
  fill = '';
  style(fill, 1);

  // texture and border marks
  g.font = fontOf(fs);
  for (let y = 0; y < rows; y++) {
    const by = y * lh + M.asc * fs;
    const lines = new Map();
    for (let x = xa; x < xb; x++) {
      const c = S.cells[y][x];
      if (!c || c[0] === ' ') continue;
      const onBorder = x < E || x >= cols - E;
      if (!onBorder && S.clr[y][x]) continue;
      const f = colorOf(P, c[1]);
      if (!steady(c[0])) { style(f, 1); g.fillText(c[0], x * cw, by); continue; }
      let line = lines.get(f);
      if (!line) lines.set(f, (line = new Array(xb - xa).fill(' ')));
      line[x - xa] = c[0];
    }
    for (const [f, line] of lines) { style(f, 1); g.fillText(line.join('').trimEnd(), xa * cw, by); }
  }

  // the band curves away at its edges: darker there
  const edgeFrac = Math.min(0.25, 5 / cols);
  const shade = g.createLinearGradient(0, 0, W, 0);
  shade.addColorStop(0, 'rgba(0,0,0,.42)');
  shade.addColorStop(edgeFrac, 'rgba(0,0,0,0)');
  shade.addColorStop(1 - edgeFrac, 'rgba(0,0,0,0)');
  shade.addColorStop(1, 'rgba(0,0,0,.42)');
  g.fillStyle = shade;
  g.fillRect(0, hemTop * lh, W, (hemBot - hemTop + 1) * lh);
  fill = '';

  // stitching, details, embroidery, seal
  let font = '';
  for (const o of opRuns(S)) {
    if (sliced && (o.x1 < from - 3 || o.x > to + 2)) continue;
    const f = fontOf(fs * o.k, o.bold);
    if (f !== font) { g.font = f; font = f; }
    if (o.a !== alpha) g.globalAlpha = alpha = o.a;
    const fc = colorOf(P, o.key, o.hi);
    if (fc !== fill) g.fillStyle = fill = fc;
    const px = (o.x + o.dx * o.k) * cw;
    if (o.rot) {
      g.save();
      g.translate(px + (cw * o.k) / 2, (o.y + o.dy * o.k + o.k / 2) * lh);
      g.rotate(o.rot);
      g.fillText(o.ch, -(cw * o.k) / 2, -(lh * o.k) / 2 + M.asc * fs * o.k);
      g.restore();
    } else g.fillText(o.ch, px, (o.y + o.dy * o.k) * lh + M.asc * fs * o.k);
  }
  g.restore();
  return cv;
}

// ── weaving: ░▒▓ then the cloth ──
const SHADES = ['░', '▒', '▓'];
// One cell at weave progress p (0–1). At 1 and over the caller draws the finished bitmap there.
// Expects g.font at the sash's font size.
export function drawShadeCell(g, S, P, x, y, p, { cw, lh, fs }) {
  const M = metrics();
  const b = S.bg[y]?.[x];
  if (b) { g.fillStyle = P[b]; g.globalAlpha = Math.min(1, p * 2.2); g.fillRect(x * cw, y * lh, cw + 0.4, lh + 0.4); }
  const key = S.fg[y]?.[x] || S.cells[y]?.[x]?.[1] || (b ? 'x' : 'f');
  g.globalAlpha = b ? 0.9 : 0.75;
  g.fillStyle = colorOf(P, key);
  g.fillText(SHADES[Math.min(2, Math.floor(p * 3))], x * cw, y * lh + M.asc * fs);
  g.globalAlpha = 1;
}
export const sashFont = (fs) => fontOf(fs);

// ── the fringe ──
// One spring for the whole fringe; each cord follows it a little later than the one before, so a
// push travels along the row. `len` is a second spring for the cords' length (the settle bounce).
export class Fringe {
  constructor() { this.a = 0; this.v = 0; this.len = 1; this.lenV = 0; this.hist = []; this.stir = 0; }
  // ax: sideways acceleration of the knot band (rows/s², + is right)
  step(dt, now, ax = 0) {
    dt = Math.min(0.05, Math.max(0, dt));
    const acc = -52 * this.a - 2.6 * this.v - ax * 0.05;
    this.v += acc * dt;
    this.a = clamp(this.a + this.v * dt, -1.2, 1.2);
    const la = -110 * (this.len - 1) - 7.5 * this.lenV;
    this.lenV += la * dt;
    this.len = clamp(this.len + this.lenV * dt, 0.6, 1.5);
    this.stir = Math.max(0, this.stir - dt * 1.3);
    this.hist.push(now, this.a);
    if (this.hist.length > 240) this.hist.splice(0, this.hist.length - 240);
  }
  at(t) {
    const h = this.hist;
    for (let i = h.length - 2; i >= 0; i -= 2) if (h[i] <= t) return h[i + 1];
    return h.length ? h[1] : this.a;
  }
  kick(v) { this.v += v; }
  bounce(v) { this.lenV += v; }
  // how much it is still moving
  energy() { return Math.abs(this.a) + Math.abs(this.v) * 0.2 + Math.abs(this.len - 1) + Math.abs(this.lenV) * 0.1 + this.stir; }
}

// ── cords ──
// A cord is painted once into a small sprite (per palette, size and length) and drawn turned:
// a twisted rope of half-size strokes with a shadow and a glint, a binding near the end, and the
// strands splaying out below it. Back cords are smaller and darker.
const SPRITES = new WeakMap();
function cordSprite(P, fs, dpr, len, back) {
  let cache = SPRITES.get(P);
  if (!cache) SPRITES.set(P, (cache = new Map()));
  const key = `${fs.toFixed(2)}|${dpr}|${len}|${back ? 1 : 0}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const { cw, lh } = cellOf(fs);
  const M = metrics();
  const k = back ? 0.8 : 1;
  const w = cw * 1.5 * k;
  const h = (len + 0.2) * lh * k;
  const cv = document.createElement('canvas');
  cv.width = Math.ceil(w * dpr);
  cv.height = Math.ceil(h * dpr);
  const g = cv.getContext('2d');
  g.scale(dpr, dpr);
  const lit = back ? P.fb : P.f;
  const dim = back ? P.hb : P.h;
  const glyph = (ch, sk, x, y, color, a = 1) => {
    g.font = fontOf(fs * sk);
    g.globalAlpha = a;
    g.fillStyle = color;
    g.fillText(ch, x - (cw * sk) / 2, y - (lh * sk) / 2 + M.asc * fs * sk);
  };
  const cx = w / 2;
  const sk = 0.6 * k;
  const step = lh * k * 0.34;
  const ropeH = (len - 0.75) * lh * k;
  const n = Math.max(2, Math.floor(ropeH / step));
  for (let i = 0; i < n; i++) {
    const y = step * (i + 0.6);
    glyph('╲', sk, cx + 0.7, y + 0.9, '#000000', 0.55);
    glyph('╲', sk, cx, y, i % 2 ? dim : lit);
    if (i % 2 === 0) glyph('╲', sk, cx - 0.45, y - 0.5, mix(lit, '#ffffff', 0.55), 0.35);
  }
  // the binding, then the loose strands
  const by = step * (n + 0.35);
  glyph('▬', 0.5 * k, cx + 0.5, by + 0.6, '#000000', 0.5);
  glyph('▬', 0.5 * k, cx, by, P.g);
  const sy = by + lh * k * 0.42;
  for (const [ch, dx, a] of [['╱', -0.28, 0.75], ['│', -0.08, 0.95], ['│', 0.1, 0.85], ['╲', 0.3, 0.75]]) glyph(ch, 0.46 * k, cx + dx * cw * k, sy, dx > 0 ? dim : lit, a);
  g.globalAlpha = 1;
  cache.set(key, cv);
  return cv;
}

// Draw the cords along one end. end 'top' | 'bottom'; x0 the sash's left edge; y0 the knot band's
// outer edge; cols how wide (centred on the sash's middle); breeze the idle sway (0–1); shorten
// the depth lag of a forward swing; dpr the target's device scale (for the sprites).
export function drawFringe(g, S, P, fr, { fs, dpr = 1, end = 'bottom', x0, y0, cols = S.cols, now = 0, breeze = 1, alpha = 1, shorten = 1 }) {
  const { cw, lh } = cellOf(fs);
  const top = end === 'top';
  const m0 = Math.floor(S.mid);
  const half = cols / 2;
  const first = Math.ceil(S.mid - half);
  const last = Math.floor(S.mid + half - 0.01);
  const n = top ? S.FT : S.FB;
  const t = now / 1000;
  const stir = 1 + fr.stir * 3;
  const d = Math.max(1, Math.round(dpr * 2) / 2);
  // a push takes about half a second to run along the row, however many cords there are
  const lagPer = Math.min(16, 520 / Math.max(1, last - first + 1));
  g.globalAlpha = alpha;
  for (const back of [true, false]) {
    const k = back ? 0.8 : 1;
    for (let c = first; c <= last; c++) {
      const rel = c - m0;
      const isFront = ((rel % 2) + 2) % 2 === 0;
      if (isFront === back) continue;
      const r1 = rnd(rel + 120, top ? 1 : 2, 5);
      const r2 = rnd(rel + 120, top ? 3 : 4, 5);
      let len = n - (r1 < 0.3 ? 0.6 : 0.1) - (r2 < 0.12 ? 0.5 : 0) - (back ? 0.4 : 0) - (top ? 0.9 : 0);
      len = Math.max(1, Math.round(len * 2) / 2);
      const sp = cordSprite(P, fs, d, len, back);
      const w = cw * 1.5 * k;
      const h = (len + 0.2) * lh * k * (top ? 1 : fr.len * shorten);
      const sway = fr.at(now - (c - first) * lagPer);
      const idle = breeze * stir * (0.05 * Math.sin(t * 1.7 + rel * 0.45) + 0.03 * Math.sin(t * 2.9 + rel * 1.3 + (back ? 1 : 0)));
      const ang = (top ? 0.25 : 1) * (sway + idle);
      g.save();
      g.translate(x0 + (c + 0.5 + (back ? 0.2 : 0)) * cw, y0 + (back ? (top ? 0.12 : -0.12) * lh : 0));
      g.rotate(top ? ang : -ang);
      if (top) g.scale(1, -1);
      g.drawImage(sp, -w / 2, 0, w, h);
      g.restore();
    }
  }
  g.globalAlpha = 1;
}

// A rope along a quadratic curve: half-size strokes turned to follow it.
function drawRope(g, P, fs, [ax, ay], [mx, my], [ex, ey], keys = ['g', 'r']) {
  const { cw, lh } = cellOf(fs);
  const M = metrics();
  const k = 0.45;
  g.font = fontOf(fs * k);
  const len = Math.hypot(mx - ax, my - ay) + Math.hypot(ex - mx, ey - my);
  const steps = Math.max(4, Math.round(len / (lh * 0.24)));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = (1 - t) * (1 - t) * ax + 2 * (1 - t) * t * mx + t * t * ex;
    const y = (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * my + t * t * ey;
    const ang = Math.atan2(2 * (1 - t) * (my - ay) + 2 * t * (ey - my), 2 * (1 - t) * (mx - ax) + 2 * t * (ex - mx)) - Math.PI / 2;
    g.save();
    g.translate(x, y);
    g.rotate(ang);
    g.fillStyle = colorOf(P, keys[i % 2]);
    g.fillText('╲', (-cw * k) / 2, (-lh * k) / 2 + M.asc * fs * k);
    g.restore();
  }
}

// The cord a sash hangs by: from the hook (ax, ay) down to two corners. sag 0–1 lets it go slack.
export function drawLoop(g, P, { fs, ax, ay, lx, ly, rx, ry, sag = 0, alpha = 1 }) {
  if (alpha <= 0) return;
  const { cw, lh } = cellOf(fs);
  const M = metrics();
  g.globalAlpha = alpha;
  for (const [ex, ey] of [[lx, ly], [rx, ry]]) drawRope(g, P, fs, [ax, ay], [(ax + ex) / 2, (ay + ey) / 2 + sag * lh * 2.2], [ex, ey]);
  // the knot round the rail
  g.font = fontOf(fs * 0.9);
  g.fillStyle = colorOf(P, 'g');
  g.fillText('○', ax - cw * 0.45, ay - lh * 0.45 + M.asc * fs * 0.9);
  g.font = fontOf(fs * 0.55);
  g.fillStyle = colorOf(P, 'r');
  g.fillText('●', ax - cw * 0.275, ay + lh * 0.3 - lh * 0.275 + M.asc * fs * 0.55);
  g.globalAlpha = 1;
}

// The brass rail the sashes hang from: shadow, rod and highlight a pixel apart, finials at the ends.
export function drawRail(g, { fs, x0, x1, y }) {
  const { cw, lh } = cellOf(fs);
  const M = metrics();
  g.font = fontOf(fs);
  const base = y - lh / 2 + M.asc * fs;
  const run = (color, a, dx, dy) => {
    g.globalAlpha = a;
    g.fillStyle = color;
    for (let x = x0 + cw; x < x1 - cw * 1.5; x += cw) g.fillText('━', x + dx, base + dy);
    g.fillText('◖', x0 + dx, base + dy);
    g.fillText('◗', x1 - cw + dx, base + dy);
  };
  run('#000000', 0.85, 1, 1.4);
  run('#b38a3c', 1, 0, 0);
  run('#ffe6a8', 0.38, -0.4, -0.9);
  g.globalAlpha = 1;
}

// ── the roll ──
// Rolling up from the bottom: the cloth above stays flat; under it, a cylinder that gets fatter as
// it gathers cloth. The cloth on its front is the next stretch of the sash, squashed as it curves
// round; shading makes it round; the ends show the spiral turning; the fringe hangs underneath.
export function rollInfo(S, lh) {
  const yE = (S.hemBot + 1) * lh;
  const yTop = (S.hemTop + 1 + 0.6) * lh;
  const Lmax = yE - yTop;
  const R = (L) => Math.sqrt((0.5 * lh) ** 2 + (0.27 * lh * Math.max(0, L)) / Math.PI);
  const Rmax = R(Lmax);
  return { yE, yTop, Lmax, R, header: yTop + 2 * Rmax + (S.FB + 0.6) * lh };
}

export function drawRolled(g, B, S, P, fr, { fs, dpr = 1, x0 = 0, L = 0, now = 0, breeze = 0.6 }) {
  const { cw, lh } = cellOf(fs);
  const M = metrics();
  const W = S.cols * cw;
  const ri = rollInfo(S, lh);
  L = clamp(L, 0, ri.Lmax + lh * 1.2);
  const yF = ri.yE - L;
  const R = ri.R(L);
  const yc = yF + R;
  // flat cloth, and the top fringe
  if (yF > 0) g.drawImage(B, 0, 0, B.width, yF * dpr, x0, 0, W, yF);
  drawFringe(g, S, P, fr, { fs, dpr, end: 'top', x0, y0: S.hemTop * lh, now, breeze });
  // the soft shadow the roll throws on what's under it
  const sh = g.createLinearGradient(0, yc + R * 0.6, 0, yc + R + lh * 1.6);
  sh.addColorStop(0, 'rgba(0,0,0,.55)');
  sh.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = sh;
  g.fillRect(x0 + cw * 0.5, yc + R * 0.6, W - cw, R * 0.4 + lh * 1.6);
  // the front of the cylinder: the next stretch of cloth, squashed round it
  const N = Math.max(10, Math.ceil(R / 1.2));
  for (let i = 0; i < N; i++) {
    const a = (Math.PI * i) / N;
    const b = (Math.PI * (i + 1)) / N;
    const sA = yF + R * a;
    const sB = yF + R * b;
    const dA = yc - R * Math.cos(a);
    const dB = yc - R * Math.cos(b);
    if (sA < ri.yE) {
      const f = (Math.min(sB, ri.yE) - sA) / (sB - sA);
      g.drawImage(B, 0, sA * dpr, B.width, Math.max(1, (sB - sA) * f * dpr), x0, dA, W, (dB - dA) * f + 0.6);
      if (f < 1) { g.fillStyle = P.hem; g.fillRect(x0, dA + (dB - dA) * f, W, (dB - dA) * (1 - f) + 0.6); }
    } else {
      g.fillStyle = P.hem;
      g.fillRect(x0, dA, W, dB - dA + 0.6);
    }
  }
  // round it: dark where it turns away, a highlight where it faces the light
  const dark = g.createLinearGradient(0, yF, 0, yF + 2 * R);
  const lite = g.createLinearGradient(0, yF, 0, yF + 2 * R);
  for (let i = 0; i <= 12; i++) {
    const phi = (Math.PI * i) / 12;
    const o = (1 - Math.cos(phi)) / 2;
    dark.addColorStop(o, `rgba(0,0,0,${(0.1 + 0.85 * (1 - Math.sin(phi)) ** 1.2).toFixed(3)})`);
    lite.addColorStop(o, `rgba(255,255,255,${(0.2 * Math.exp(-(((phi - Math.PI * 0.3) / (Math.PI * 0.09)) ** 2))).toFixed(3)})`);
  }
  g.fillStyle = dark;
  g.fillRect(x0, yF, W, 2 * R);
  g.fillStyle = lite;
  g.fillRect(x0, yF, W, 2 * R);
  // where the flat cloth goes round it, and the lip underneath
  g.fillStyle = 'rgba(0,0,0,.6)';
  g.fillRect(x0, yF - 1, W, 1.5);
  g.fillStyle = mix(P.v, '#ffffff', 0.25);
  g.globalAlpha = 0.35;
  g.fillRect(x0, yc + R * 0.97, W, 1);
  g.globalAlpha = 1;
  // the ends: the spiral, turning as it winds
  const rot = L / Math.max(R, 1);
  const turns = Math.max(1.2, (R - 0.5 * lh) / (0.27 * lh) + 1);
  const capW = 0.42;
  for (const side of [-1, 1]) {
    const cx = side < 0 ? x0 : x0 + W;
    g.beginPath();
    g.ellipse(cx, yc, R * capW, R, 0, side < 0 ? Math.PI / 2 : -Math.PI / 2, side < 0 ? Math.PI * 1.5 : Math.PI / 2);
    g.closePath();
    g.fillStyle = mix(P.v, '#000000', 0.45);
    g.fill();
    g.strokeStyle = mix(P.T, '#000000', 0.3);
    g.lineWidth = 1;
    g.stroke();
    g.font = fontOf(fs * 0.5);
    const steps = Math.ceil(turns * 16);
    for (let i = 0; i <= steps; i++) {
      const th = (i / steps) * turns * Math.PI * 2;
      const r = R * (0.12 + (0.88 * i) / steps);
      const ang = th + rot * side;
      const ex = Math.cos(ang) * r * capW;
      if (ex * side < 0) continue;
      g.globalAlpha = 0.55 + (0.45 * i) / steps;
      g.fillStyle = colorOf(P, i === steps ? 'g' : 'T');
      g.fillText(i === steps ? '●' : '·', cx + ex - cw * 0.25, yc + Math.sin(ang) * r - lh * 0.25 + M.asc * fs * 0.5);
    }
    g.globalAlpha = 1;
  }
  // the fringe swings underneath
  drawFringe(g, S, P, fr, { fs, dpr, end: 'bottom', x0, y0: yc + R * 0.92, now, breeze });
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
    texture: () => null,
    edge: (y, col) => (col === 0 ? [' ', 'E'] : ['│', 'T']),
  };
}
