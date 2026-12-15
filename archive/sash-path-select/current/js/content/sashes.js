// The path-select sashes: one winner's sash per character, after the JRA 優勝レイ (a long velvet
// band with a contrasting border, twisted gold fringe at both ends, the race embroidered at the top
// and the winner's name down the length). Each is cut for the race that matters most in her story.
// ui/sash.js draws them in text, at any size.
//
//   colors   CSS colors: field (the velvet), tex (texture marks on it), edgeBg/edge (the border
//            stripe and the marks on it), trim (the thin inner line), ink (lettering), gold, accent,
//            leaf, ribbon, fringe/fringe2 (alternate cords), roll (the rolled-up fabric; default
//            edgeBg)
//   head     the race, embroidered at the top: [text, colorKey]
//   crest    the crest, drawn in square units: one column wide, and a row is TALL (1.934) of them
//            tall, measured from the crest's top left. crestSize: [columns, rows] it takes up.
//   crestShapes  the crest's appliqué, back to front: { d, key, st, at, tone, glow, edge, lift, a }.
//            d: SVG path data (absolute M L Q C Z only), made with outline(), lathe(), oval(),
//            leaf() and band() below. key: its thread's color. st: the satin's direction, in
//            degrees (0 across, 90 down; default 90), 'fan' (out from at), 'ring' (round at) or
//            'none'. tone: how far the color sinks toward the velvet (default 0.15). glow: shade
//            from a highlight instead of top to bottom. edge: the running stitch's color (false
//            for none). lift: how far it stands off what's under it (default 1; 0 for flat).
//   crestBits  loose pieces on the crest: [char, x, y, scale, key, { a, rot }], centred on (x, y).
//            rule() makes a line of them.
//   crest text rows (crest: [[text, mask], …]) still work, one row per line, for text art.
//   name     the name, set in the display face down the sash, one column per word, left to right
//            (nameAlign: 'center' centres the shorter columns; nameFlow: 'rows' sets each word across
//            instead, one under another, for a name of short words). nameStitch: the color of the
//            running stitch round each letter (default gold).
//   texture  (x, y, r) → [char, key] or null: marks on the velvet. r is a stable random 0–1 per cell.
//            x counts from the middle column (plus 120), so every width of the sash agrees.
//   weave    (u, v, r) → [char, key, alpha] or null: the half-size layer under the texture, the nap
//            of the velvet. u, v count half cells. weaveStagger: how far every other half-row sits
//            over, in cells (default 0.25; 0 for straight ribs).
//   details  ({ S, op, raised, tiny, tinyC, tx, inBody, cleared }) → places tiny glyphs in the free
//            velvet. S.boxes holds where the head, crest and name went (x0, y0, w, h in cells); S.endY
//            is where the lettering area ends.
//            op(layer, ch, x, y, scale, key, { a, rot, dx, dy }); layer 4 sits under the embroidery,
//            7.5 over it. raised() adds a shadow and a highlight. tiny(text, x, y, scale, key, a).
//   edge     (y, col, r) → [char, key]: the border, col 0 outermost. Keys starting with E sit on the
//            border color; everything else sits on the field.
//   note     what the sash is, for the reveal
//
// Color keys: i ink · g gold · a accent · l leaf · r ribbon · d dim ink · s silver · p pearl
// · q cream · x texture · v roll · E border · T trim · f/h fringe · crack · white, or '#rrggbb'.

// Draw a line of half-size glyphs along a path of points (cells), picking ╱ │ ╲ ─ by direction.
function thread(op, pts, layer, key, a, k = 0.5) {
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const dx = x1 - x0;
    const dy = y1 - y0;
    const ch = Math.abs(dx) < 0.2 * Math.abs(dy) ? '│' : Math.abs(dy) < 0.2 * Math.abs(dx) ? '─' : (dx < 0) === (dy > 0) ? '╱' : '╲';
    op(layer, ch, (x0 + x1) / 2 - k / 2, (y0 + y1) / 2 - k / 2, k, key, { a });
  }
}

// ── drawing the crests ──
// Square units: one column wide, and a row is TALL of them (DejaVu Sans Mono's cell).
const TALL = 1.934;
const f = (n) => +n.toFixed(2);
// SVG path data through points: [x, y] is a line to it; [x, y, 'q'] is a control point the line
// curves past on its way to the next point.
function outline(pts, close = true) {
  let d = '';
  for (let i = 0; i < pts.length; i++) {
    const [x, y, q] = pts[i];
    if (i === 0) d += `M${f(x)} ${f(y)}`;
    else if (q) { const [x2, y2] = pts[++i]; d += ` Q${f(x)} ${f(y)} ${f(x2)} ${f(y2)}`; }
    else d += ` L${f(x)} ${f(y)}`;
  }
  return close ? `${d} Z` : d;
}
// A shape symmetric about x = cx, from its right half, top to bottom: [dx, y] points as above.
function lathe(cx, pts) {
  const right = pts.map(([dx, y, q]) => [cx + dx, y, q]);
  const left = [...pts].reverse().map(([dx, y, q]) => [cx - dx, y, q]);
  return outline([...right, ...left]);
}
// An ellipse.
function oval(cx, cy, rx, ry = rx) {
  const k = 0.5523;
  const c = (x1, y1, x2, y2, x, y) => ` C${f(x1)} ${f(y1)} ${f(x2)} ${f(y2)} ${f(x)} ${f(y)}`;
  return `M${f(cx - rx)} ${f(cy)}` + c(cx - rx, cy - ry * k, cx - rx * k, cy - ry, cx, cy - ry) + c(cx + rx * k, cy - ry, cx + rx, cy - ry * k, cx + rx, cy)
    + c(cx + rx, cy + ry * k, cx + rx * k, cy + ry, cx, cy + ry) + c(cx - rx * k, cy + ry, cx - rx, cy + ry * k, cx - rx, cy) + ' Z';
}
// A leaf from its base (x, y), len long and wid wide, pointing at angle ang (radians, y down).
function leaf(x, y, len, wid, ang) {
  const tx = x + Math.cos(ang) * len;
  const ty = y + Math.sin(ang) * len;
  const mx = (x + tx) / 2;
  const my = (y + ty) / 2;
  const nx = -Math.sin(ang) * wid;
  const ny = Math.cos(ang) * wid;
  return `M${f(x)} ${f(y)} Q${f(mx + nx)} ${f(my + ny)} ${f(tx)} ${f(ty)} Q${f(mx - nx)} ${f(my - ny)} ${f(x)} ${f(y)} Z`;
}
// A strip w wide along a line of points.
function band(pts, w) {
  const side = (sgn) => pts.map(([x, y], i) => {
    const [ax, ay] = pts[Math.max(0, i - 1)];
    const [bx, by] = pts[Math.min(pts.length - 1, i + 1)];
    const l = Math.hypot(bx - ax, by - ay) || 1;
    return [x - ((by - ay) / l) * (w / 2) * sgn, y + ((bx - ax) / l) * (w / 2) * sgn];
  });
  return outline([...side(1), ...side(-1).reverse()]);
}
// A line from (x0, y0) to (x1, y1) as crest bits: half-size rules turned to its slope, end to end.
function rule(x0, y0, x1, y1, key, { k = 0.5, a = 1, ch = '─', gap = 0 } = {}) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const n = Math.max(1, Math.round(Math.hypot(dx, dy) / k));
  const rot = Math.atan2(dy, dx);
  const out = [];
  for (let i = 0; i < n; i++) {
    if (gap && i % (gap + 1) === gap) continue;
    const t = (i + 0.5) / n;
    out.push([ch, x0 + dx * t, y0 + dy * t, k, key, { a, rot }]);
  }
  return out;
}
// A laurel branch on an ellipse (centre cx, cy; radii rx, ry), from angle t0 to t1 (radians, y
// down): the stem, and n pairs of leaves leaning toward the tip.
function laurel(cx, cy, rx, ry, t0, t1, n, key) {
  const at = (t) => [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry];
  const stem = [];
  for (let i = 0; i <= 24; i++) stem.push(at(t0 + ((t1 - t0) * i) / 24));
  const leaves = [];
  const sgn = Math.sign(t1 - t0);
  for (let i = 1; i <= n; i++) {
    const t = t0 + ((t1 - t0) * (i - 0.3)) / n;
    const [x, y] = at(t);
    const dir = Math.atan2(Math.cos(t) * ry * sgn, -Math.sin(t) * rx * sgn);
    const len = 2.1 - (i / n) * 0.6;
    for (const side of [-1, 1]) leaves.push(leaf(x, y, len, 0.52, dir + side * 0.6));
  }
  leaves.push(leaf(...at(t1), 1.2, 0.36, Math.atan2(Math.cos(t1) * ry * sgn, -Math.sin(t1) * rx * sgn)));
  return [
    { d: band(stem, 0.32), key, tone: 0.3, st: 'none', edge: false, lift: 0.6 },
    { d: leaves.join(' '), key, st: 'fan', at: [cx, cy], tone: 0.05 },
  ];
}

// Black Caviar's scallop: lobes round an ellipse from the hinge, the ears either side of it.
const SHELL = (() => {
  const [hx, hy] = [9, 12.9];
  const [rx, ry] = [8.4, 11.6];
  const n = 9;
  const ang = (i) => Math.PI * (1.07 + (0.86 * i) / n);
  const edge = (t, r) => [hx + Math.cos(t) * rx * r, hy + Math.sin(t) * ry * r];
  const lobe = (i) => [[...edge(ang(i + 0.5), 1.1), 'q'], edge(ang(i + 1), 1)];
  const whole = outline([[hx, hy], edge(ang(0), 1), ...Array.from({ length: n }, (_, i) => lobe(i)).flat()]);
  const ribs = [];
  for (let i = 1; i < n; i += 2) ribs.push({ d: outline([[hx, hy], edge(ang(i), 1), ...lobe(i)]), key: 'g', st: 'fan', at: [hx, hy], tone: 0.38, lift: 0.4 });
  const ears = [-1, 1].map((s) => ({ d: outline([[hx, hy + 0.3], [hx + 0.4 * s, 10.9], [hx + 3.0 * s, 11.5], [hx + 2.8 * s, 13.4]]), key: 'g', st: 0, tone: 0.3 }));
  return [...ears, { d: whole, key: 'g', st: 'fan', at: [hx, hy], tone: 0.12 }, ...ribs];
})();

export const SASHES = {
  eureka_luft: {
    note: 'The Königsstätten Krönungsrennen, the Coronation Race. Galopprennbahn Königsstätten, 2400 m.',
    colors: { field: '#0a1322', tex: '#1d3150', edgeBg: '#30527a', edge: '#bfe3ff', trim: '#8fb3d9', ink: '#dcefff', gold: '#d9b24a', accent: '#bfe3ff', leaf: '#7fae8a', ribbon: '#ff9fb0', fringe: '#c3ceda', fringe2: '#8494a8', silver: '#c3ceda' },
    head: [['KÖNIGSSTÄTTEN', 'd'], ['KRÖNUNGSRENNEN', 'i'], ['2400 M', 'a']],
    // A crown between two lances, the middle point the tallest. The right point has lost its
    // stone; a crack runs down from the empty setting (details).
    crestSize: [18, 7],
    crestShapes: [
      // the velvet cap inside, then the gold
      { d: outline([[3.6, 9.4], [3.8, 1.6, 'q'], [9, 1.5], [14.2, 1.6, 'q'], [14.4, 9.4]]), key: 'r', st: 'fan', at: [9, 10], tone: 0.35 },
      { d: outline([[2.4, 10.2], [2.1, 3.4], [4.6, 6.4, 'q'], [6.4, 6.8], [7.9, 4.6, 'q'], [9, 0.9], [10.1, 4.6, 'q'], [11.6, 6.8], [13.4, 6.4, 'q'], [15.9, 3.4], [15.6, 10.2]]), key: 'g' },
      // the band, curved round the front
      { d: outline([[1.8, 9.0], [9, 10.0, 'q'], [16.2, 9.0], [16.2, 11.7], [9, 12.7, 'q'], [1.8, 11.7]]), key: 'g', st: 0, tone: 0.05, edge: 'a' },
      // two lances, a pennant on each
      ...[[0.4, -1], [17.6, 1]].flatMap(([x, s]) => [
        { d: outline([[x + 0.2 * s, 3.0], [x + 2.0 * s, 3.3], [x + 1.3 * s, 4.0], [x + 2.0 * s, 4.8], [x + 0.2 * s, 5.0]]), key: 'r', st: 0, tone: 0.1 },
        { d: outline([[x - 0.25, 2.4], [x + 0.25, 2.4], [x + 0.25, 13.0], [x - 0.25, 13.0]]), key: 's', st: 90, tone: 0.2, edge: false },
        { d: outline([[x, 0], [x + 0.75, 1.3, 'q'], [x, 2.8], [x - 0.75, 1.3, 'q'], [x, 0]]), key: 's', tone: 0.05 },
        { d: outline([[x, 7.9], [x + 0.85, 9.9], [x - 0.85, 9.9]]), key: 's', st: 0, tone: 0.1 },
        { d: oval(x, 13.15, 0.42, 0.38), key: 's', st: 'none', tone: 0.1, edge: false },
      ]),
    ],
    crestBits: [
      // the stones on the points (the right one's setting is empty), and the band's jewels
      ['●', 2.1, 3.25, 0.75, 'q'], ['◆', 9, 0.7, 1.0, 'a'], ['○', 15.9, 3.25, 0.75, 'd'],
      ...[[4.1, 'r', 0.8], [6.55, 'a', 0.85], [9, 'a', 1.1], [11.45, 'a', 0.85], [13.9, 'r', 0.8]].map(([x, key, k]) => ['◆', x, 10.35 + 0.5 * (1 - ((x - 9) / 7.2) ** 2), k, key]),
      // pearls along its top
      ...[2.6, 4.2, 5.8, 7.4, 9, 10.6, 12.2, 13.8, 15.4].map((x) => ['●', x, 9.25 + 0.5 * (1 - ((x - 9) / 7.2) ** 2), 0.42, 'q']),
    ],
    divider: [['─── ◊ ───', 'T'], ['', '']],
    name: ['EUREKA', 'LÜFT'],
    nameStitch: 'g',
    // Velvet ribs, half-size, with a few frost flecks over them.
    weave: (u, v, r) => (u % 2 === 0 ? ['│', 'x', 0.28 + r * 0.32] : r > 0.95 ? ['·', 'a', 0.22] : null),
    weaveStagger: 0,
    texture: (x, y, r) => (r > 0.984 ? ['·', 'a'] : null),
    details: ({ S, op }) => {
      // A crack through the crown, from the point that lost its stone.
      const c = S.boxes.crest;
      if (c && c.w >= 17) {
        // broken thread: a dark split with frayed gold either side
        const pts = [[15.5, 4.0], [15.0, 4.7], [14.75, 5.4], [14.1, 6.1], [13.85, 6.8], [13.25, 7.6], [13.0, 8.4], [12.5, 9.2], [12.35, 10.1]].map(([x, y]) => [c.x0 + x, c.y0 + y / 1.934]);
        thread(op, pts.map(([x, y]) => [x - 0.09, y - 0.05]), 7.5, 'g', 0.75);
        thread(op, pts.map(([x, y]) => [x + 0.11, y + 0.06]), 7.5, 'a', 0.4);
        thread(op, pts, 7.6, 'crack', 1);
        thread(op, pts.map(([x, y]) => [x + 0.04, y]), 7.6, 'crack', 1);
      }
      // Loose threads hanging out of the torn border.
      const y0 = S.bodyTop + S.BH * 0.62 + 0.6;
      const xr = S.cols - S.E;
      [[0, 0, 5], [1.25, 0.35, 3], [2.55, -0.2, 6]].forEach(([dy, lean, n]) => {
        const pts = [[xr, y0 + dy]];
        for (let i = 0; i < n; i++) {
          const [x, y] = pts[pts.length - 1];
          pts.push([x - (i < 2 ? 0.42 : lean * 0.25), y + 0.48]);
        }
        thread(op, pts.map(([x, y]) => [x + 0.08, y + 0.08]), 4.4, 'shadow', 0.7);
        thread(op, pts, 4.5, 'T', 0.9);
      });
    },
    // Border, with a stretch torn off the right side: exile.
    edge: (y, col, r, side, rows) => {
      const torn = side === 1 && y > rows * 0.62 && y < rows * 0.62 + 4;
      if (col === 0) return torn ? [r > 0.5 ? ',' : '\'', 'd'] : [y % 4 === 0 ? '·' : ' ', 'E'];
      return [torn ? '¦' : '│', 'T'];
    },
  },

  zugzwang_konig: {
    note: 'The 84th Prix de l’Arc de Triomphe, 2005. Longchamp, 2400 m.',
    colors: { field: '#0b0a08', tex: '#1e1a10', edgeBg: '#c9a03e', edge: '#120d04', trim: '#ffd27a', ink: '#ffd27a', gold: '#ffd27a', accent: '#8fb3ff', leaf: '#8fae6a', ribbon: '#8fb3ff', fringe: '#e3bb5c', fringe2: '#a8842e', silver: '#d8d8d8' },
    head: [['2005', 'a'], ['84e PRIX DE', 'i'], ['L’ARC DE TRIOMPHE', 'i'], ['LONGCHAMP · 2400 M', 'd']],
    // The king, in laurels tied with the Arc's blue.
    crestSize: [18, 9],
    crestShapes: [
      ...laurel(9, 8.4, 7.6, 7.4, 0.56 * Math.PI, 1.3 * Math.PI, 6, 'l'),
      ...laurel(9, 8.4, 7.6, 7.4, 0.44 * Math.PI, -0.3 * Math.PI, 6, 'l'),
      // the king, from the cross down, each ring a separate piece
      { d: outline([[8.55, 0.2], [9.45, 0.2], [9.45, 0.95], [10.3, 0.95], [10.3, 1.75], [9.45, 1.75], [9.45, 2.9], [8.55, 2.9], [8.55, 1.75], [7.7, 1.75], [7.7, 0.95], [8.55, 0.95]]), key: 'g', st: 90, tone: 0 },
      { d: lathe(9, [[0, 2.7], [2.0, 2.7], [2.5, 3.0], [2.5, 3.6], [2.2, 3.8], [1.6, 4.6, 'q'], [1.35, 5.4], [0, 5.4]]), key: 'g', st: 90, tone: 0.05 },
      { d: lathe(9, [[0, 5.2], [2.2, 5.2], [2.5, 5.55], [2.2, 5.95], [0, 5.95]]), key: 'g', st: 0, tone: 0.4 },
      { d: lathe(9, [[0, 5.9], [1.15, 5.9], [1.05, 9.4, 'q'], [2.4, 11.4], [0, 11.4]]), key: 'g', st: 90, tone: 0.1 },
      { d: lathe(9, [[0, 11.15], [2.9, 11.15], [3.2, 11.5], [3.2, 11.9], [2.9, 12.15], [0, 12.15]]), key: 'g', st: 0, tone: 0.4 },
      { d: lathe(9, [[0, 12.0], [3.0, 12.0], [3.8, 12.8, 'q'], [4.3, 14.3], [0, 14.3]]), key: 'g', st: 90, tone: 0.1 },
      { d: lathe(9, [[0, 14.15], [4.6, 14.15], [4.85, 14.6], [4.6, 15.1], [0, 15.1]]), key: 'g', st: 0, tone: 0.4 },
      // the bow that ties the laurels
      { d: leaf(9, 16.1, 1.9, 0.75, Math.PI * 1.1), key: 'r', st: 'fan', at: [9, 16.1], tone: 0.1 },
      { d: leaf(9, 16.1, 1.9, 0.75, -Math.PI * 0.1), key: 'r', st: 'fan', at: [9, 16.1], tone: 0.1 },
      { d: outline([[8.8, 16.2], [8.0, 17.6], [8.5, 17.4], [8.7, 17.8], [9.15, 16.2]]), key: 'r', st: 90, tone: 0.3 },
      { d: outline([[9.2, 16.2], [10.0, 17.6], [9.5, 17.4], [9.3, 17.8], [8.85, 16.2]]), key: 'r', st: 90, tone: 0.3 },
      { d: oval(9, 16.1, 0.5, 0.45), key: 'r', st: 'ring', at: [9, 16.1], tone: 0 },
    ],
    crestBits: [
      // the stones in the king's crown
      ['◆', 9, 3.25, 0.8, 'a'], ['●', 7.35, 3.25, 0.42, 'q'], ['●', 10.65, 3.25, 0.42, 'q'],
      ['✦', 10.0, 0.15, 0.55, 'white', { a: 0.9 }],
    ],
    divider: [['▀▄▀▄▀▄▀▄▀', 'g'], ['', '']],
    name: ['ZUGZWANG', 'KÖNIG'],
    nameStitch: 'a',
    // A chessboard under the velvet, two columns to a square; a fine grain on the light squares.
    texture: (x, y) => (((x >> 1) + y) % 2 === 0 ? ['░', 'x'] : null),
    weave: (u, v, r) => (((u >> 2) + (v >> 1)) % 2 === 1 && (u + v) % 2 === 0 ? ['·', 'x', 0.7 + r * 0.3] : null),
    weaveStagger: 0,
    details: ({ S, raised, op, tx }) => {
      const n = S.boxes.name;
      if (!n) return;
      // Beside the name: a white king standing, his pawn, and the black king knocked over. 1 - 0.
      let x = Math.floor(n.x0 - 2.2);
      if (tx(x) % 2) x -= 1;
      if (x >= S.E) {
        let yr = Math.round(n.y0 + n.h * 0.5) - S.bodyTop;
        if ((((tx(x) >> 1) + yr) % 2) !== 1) yr += 1;
        const k = 1.3;
        const at = (row) => S.bodyTop + row + (1 - k) / 2;
        raised('♙', x + 1 - k / 2, at(yr - 2), k, 'white');
        raised('♔', x + 1 - k / 2, at(yr), k, 'white');
        raised('♚', x + 1 - k / 2, at(yr + 2) + 0.15, k, 'g', { rot: -Math.PI / 2 });
      }
      // The pieces it cost, lined up by the border on the other side.
      const cx = S.cols - S.E - 1.15;
      ['♟', '♟', '♞', '♝', '♜'].forEach((ch, i) => op(4, ch, cx - 0.1, n.y0 + 0.4 + i * 0.78, 0.7, 'g', { a: 0.75 }));
    },
    // A checkered border: gold and black squares, then a gold rule.
    edge: (y, col) => (col < 2 ? [y % 2 === 0 ? '█' : ' ', 'g'] : ['║', 'T']),
    edgeWidth: 3,
  },

  man_o_war: {
    note: 'The Japan Cup Dirt, 2003. Tokyo, 2100 m on dirt.',
    colors: { field: '#0c0907', tex: '#3a2716', edgeBg: '#a8402f', edge: '#ffd27a', trim: '#e8c070', ink: '#ffd9a0', gold: '#e8c070', accent: '#ff9f8a', leaf: '#8fae6a', ribbon: '#ff9f8a', fringe: '#e3bb5c', fringe2: '#b8483a', silver: '#e8e8e8' },
    head: [['2003', 'a'], ['JAPAN CUP DIRT', 'i'], ['TOKYO · 2100 M', 'd']],
    // Hydrogen Bomb: the dust thrown up, the stem, the collar cloud round it, and the cap with the
    // fireball in it, rolling under at the bottom.
    crestSize: [18, 8],
    crestShapes: [
      { d: outline([[0.6, 15.3], [2.0, 13.2, 'q'], [4.6, 13.0], [6.4, 12.0, 'q'], [9, 12.2], [11.6, 12.0, 'q'], [13.4, 13.0], [16.0, 13.2, 'q'], [17.4, 15.3]]), key: 'd', st: 0, tone: 0 },
      { d: outline([[7.7, 8.0], [10.3, 8.0], [10.0, 10.5, 'q'], [10.9, 13.4], [7.1, 13.4], [8.0, 10.5, 'q'], [7.7, 8.0]]), key: 'g', st: 90, tone: 0.1 },
      { d: oval(9, 10.6, 3.1, 0.75), key: 'q', st: 0, tone: 0.1 },
      // the cap: a dome, billows heaped on it in tiers (each its own puff, the lower ones over the
      // upper), the fireball glowing low inside, and the dark roll where it turns under
      { d: outline([[1.4, 7.6], [0.6, 4.0, 'q'], [4.0, 1.6], [9, -0.6, 'q'], [14.0, 1.6], [17.4, 4.0, 'q'], [16.6, 7.6], [13.0, 9.0, 'q'], [9, 8.4], [5.0, 9.0, 'q'], [1.4, 7.6]]), key: 'a', st: 'ring', at: [9, 6], glow: true, tone: 0.1 },
      ...[[6.0, 1.7, 1.9, 1.25], [12.0, 1.7, 1.9, 1.25], [9.0, 1.1, 1.9, 1.2],
        [3.6, 3.7, 1.8, 1.2], [14.4, 3.8, 1.8, 1.2], [6.6, 3.2, 1.8, 1.2], [11.5, 3.3, 1.8, 1.2], [9.1, 2.9, 1.6, 1.1],
        [2.3, 6.0, 1.6, 1.15], [15.7, 6.0, 1.6, 1.15], [4.9, 5.4, 1.7, 1.15], [13.1, 5.5, 1.7, 1.15]]
        .map(([x, y, rx, ry], i) => ({ d: oval(x, y, rx, ry), key: 'a', st: 'ring', at: [x, y + ry * 0.4], glow: true, tone: [0.3, 0.2, 0.25][i % 3], lift: 0.35, edge: false })),
      { d: oval(9, 7.0, 3.3, 1.7), key: 'g', st: 'ring', at: [9, 7.2], glow: true, tone: 0, lift: 0.4, edge: false },
      { d: oval(9, 6.9, 1.5, 0.85), key: 'white', st: 'ring', at: [9, 7.0], glow: true, tone: 0.1, lift: 0.2, edge: false },
      { d: outline([[1.6, 7.2], [5.0, 9.6, 'q'], [9, 8.6], [13.0, 9.6, 'q'], [16.4, 7.2], [13.0, 8.7, 'q'], [9, 7.9], [5.0, 8.7, 'q'], [1.6, 7.2]]), key: 'w', st: 0, tone: 0, lift: 0.6 },
    ],
    crestBits: [
      ['✶', 9, 6.6, 1.2, 'white', { a: 0.95 }],
      ...rule(1.2, 15.5, 16.8, 15.5, 'd', { k: 0.42, gap: 1 }),
    ],
    divider: [['*  *  *', 'g'], ['', '']],
    name: ['MAN', 'O\'', 'WAR'],
    nameFlow: 'rows',
    nameStitch: 'a',
    // Sparks, over packed dirt.
    texture: (x, y, r) => (r > 0.965 ? [r > 0.993 ? '*' : r > 0.98 ? '+' : '·', 'x'] : null),
    weave: (u, v, r) => (r > 0.52 ? [r > 0.9 ? '∙' : '·', 'x', 0.22 + (r - 0.52) * 0.9] : null),
    details: ({ S, op, inBody }) => {
      // Shock rings going out from the cloud, under the lettering.
      const c = S.boxes.crest;
      if (!c) return;
      const cx = c.x0 + c.w / 2;
      const cy = c.y0 + 2;
      const inside = (b, x, y) => b && x > b.x0 - 0.3 && x < b.x0 + b.w + 0.3 && y > b.y0 - 0.2 && y < b.y0 + b.h + 0.2;
      [[7.4, 3.6, 0.7, '∙'], [8.9, 4.7, 0.5, '·'], [10.5, 5.9, 0.32, '·'], [12.3, 7.2, 0.2, '·']].forEach(([rx, ry, a, ch], j) => {
        const steps = Math.round(rx * 6.5);
        for (let i = 0; i <= steps; i++) {
          const th = Math.PI * (0.92 + (1.16 * i) / steps);
          const x = cx + Math.cos(th) * rx;
          const y = cy + Math.sin(th) * ry;
          if (!inBody(x, y) || inside(S.boxes.head, x, y) || inside(S.boxes.name, x, y)) continue;
          op(4, (i + j) % 7 === 0 ? '˙' : ch, x - 0.25, y - 0.25, 0.5, 'a', { a });
        }
      });
    },
    // Coral stripe with gold stars, then a gold double rule.
    edge: (y, col) => (col === 0 ? [y % 3 === 1 ? '*' : ' ', 'E'] : ['║', 'T']),
  },

  agnes_flight: {
    note: 'The Triple Crown, 2002: the Satsuki Shō, the Tokyo Yūshun and the Kikuka Shō.',
    colors: { field: '#08161d', tex: '#16394a', edgeBg: '#7d969b', edge: '#e8fffb', trim: '#a8f0e8', ink: '#e8fffb', gold: '#a8f0e8', accent: '#a8f0e8', leaf: '#8fae6a', ribbon: '#ffd27a', fringe: '#e8eeee', fringe2: '#9fb8b4', silver: '#e8eeee' },
    head: [['2002', 'a'], ['SATSUKI SHŌ', 'i'], ['TOKYO YŪSHUN', 'i'], ['KIKUKA SHŌ', 'i'], ['TRIPLE CROWN', 'd']],
    // A delta wing seen from above, the Mach cone running ahead of it and shock diamonds in the
    // exhaust.
    crestSize: [18, 9],
    crestShapes: [
      { d: outline([[9, 2.6], [17.6, 12.6], [17.4, 13.2], [10.6, 13.2], [9, 12.4], [7.4, 13.2], [0.6, 13.2], [0.4, 12.6]]), key: 's', st: 'fan', at: [9, 0], tone: 0.4, edge: 'a' },
      { d: outline([[1.3, 12.55], [7.3, 12.55], [7.2, 13.2], [1.0, 13.2]]), key: 'd', st: 90, tone: 0, lift: 0.4 },
      { d: outline([[16.7, 12.55], [10.7, 12.55], [10.8, 13.2], [17.0, 13.2]]), key: 'd', st: 90, tone: 0, lift: 0.4 },
      { d: lathe(9, [[0, 0.3], [0.55, 1.6, 'q'], [0.95, 4.0], [1.05, 12.6], [0.8, 14.0], [0, 14.0]]), key: 's', st: 90, tone: 0.2 },
      { d: outline([[8.45, 14.0], [9.55, 14.0], [9.2, 17.2], [8.8, 17.2]]), key: 'r', st: 90, glow: true, tone: 0, edge: false },
      { d: oval(9, 4.5, 0.55, 1.5), key: 'a', st: 90, glow: true, tone: 0, lift: 0.5 },
    ],
    crestBits: [
      // the Mach cone
      ...rule(9, -0.9, 0.4, 7.4, 'a', { a: 0.5, k: 0.42, gap: 1 }), ...rule(9, -0.9, 17.6, 7.4, 'a', { a: 0.5, k: 0.42, gap: 1 }),
      // panel lines in each wing
      ...rule(8.1, 5.6, 3.4, 11.4, 'a', { a: 0.45, k: 0.42 }), ...rule(9.9, 5.6, 14.6, 11.4, 'a', { a: 0.45, k: 0.42 }),
      ...rule(2.6, 11.9, 7.6, 11.9, 'a', { a: 0.35, k: 0.42 }), ...rule(10.4, 11.9, 15.4, 11.9, 'a', { a: 0.35, k: 0.42 }),
      // shock diamonds
      ['◆', 9, 15.2, 0.65, 'white', { a: 0.9 }], ['◆', 9, 16.6, 0.45, 'white', { a: 0.75 }],
    ],
    divider: [['+---+---+', 'x'], ['', '']],
    name: ['AGNES', 'FLIGHT'],
    nameStitch: 'a',
    // Blueprint grid: the major lines full size, the minor ones half size.
    texture: (x, y) => (x % 6 === 0 && y % 3 === 0 ? ['+', 'x'] : x % 6 === 0 ? ['¦', 'x'] : y % 3 === 0 ? ['·', 'x'] : null),
    weave: (u, v) => (u % 2 === 0 && v % 2 === 0 ? ['·', 'x', 0.75] : null),
    weaveStagger: 0,
    details: ({ S, op, tiny, tinyC }) => {
      const c = S.boxes.crest;
      const A = 'a';
      // registration marks in the corners
      for (const [x, y] of [[S.E + 0.45, S.bodyTop + 0.45], [S.cols - S.E - 1, S.bodyTop + 0.45], [S.E + 0.45, S.bodyBot + 0.05], [S.cols - S.E - 1, S.bodyBot + 0.05]]) op(4, '⊕', x, y, 0.55, A, { a: 0.65 });
      if (!c) return;
      // the centre line, dash-dot, through the drawing
      let i = 0;
      for (let y = c.y0 - 0.5; y < c.y0 + c.h + 0.1; y += 0.45, i++) op(4, i % 3 === 2 ? '·' : '│', S.mid - 0.225, y, 0.45, A, { a: 0.4 });
      // wingspan, sweep, and the drawing's labels
      const k = 0.42;
      const n = Math.floor(c.w / k);
      const label = ' 11.6 m ';
      const side = Math.max(1, Math.floor((n - 2 - label.length) / 2));
      tinyC(`├${'─'.repeat(side)}${label}${'─'.repeat(side)}┤`, S.mid, c.y0 + c.h + 0.08, k, A, 0.85);
      tiny('FIG.1', c.x0 + 0.2, c.y0 + 0.05, k, A, 0.8);
      tiny('60°', c.x0 + 0.1, c.y0 + 3.45, k, A, 0.8);
      tiny('AF-02', S.E + 0.55, S.endY - 1.45, k, A, 0.7);
      tiny('1:72', S.E + 0.55, S.endY - 1.0, k, A, 0.7);
    },
    // Riveted steel, then a teal rule.
    edge: (y, col) => (col === 0 ? [y % 3 === 0 ? 'o' : ' ', 'E'] : ['│', 'T']),
  },

  black_caviar: {
    note: 'The Sprinters Stakes, 2003. Nakayama, 1200 m.',
    colors: { roll: '#4a3f6e', field: '#070607', tex: '#5c3027', edgeBg: '#121018', edge: '#efe8ff', trim: '#c5b8ff', ink: '#f6cdbb', gold: '#f4a58a', accent: '#c5b8ff', leaf: '#8fae6a', ribbon: '#f4a58a', fringe: '#d6ccff', fringe2: '#f4a58a', silver: '#efe8ff' },
    head: [['2003', 'a'], ['SPRINTERS STAKES', 'i'], ['NAKAYAMA · 1200 M', 'd']],
    // The pearl, in front of a scallop shell. Its ribs fan out from the hinge, every other one a
    // separate piece in a darker thread.
    crestSize: [18, 7],
    crestShapes: [
      ...SHELL,
      { d: oval(9, 8.5, 2.7), key: 'p', st: 'ring', at: [9, 8.5], glow: true, tone: 0, edge: 'a' },
    ],
    crestBits: [
      ['●', 8.0, 7.5, 0.7, 'white', { a: 0.85 }], ['✦', 10.4, 7.0, 0.6, 'white', { a: 0.95 }],
    ],
    divider: [['o  ◦  o  ◦  o', 'p'], ['', '']],
    name: ['BLACK', 'CAVIAR'],
    nameStitch: 'a',
    // Hunter Victorium's silks: black with salmon spots, and a plum sheen in a twill.
    texture: (x, y) => ((y % 4 === 0 && x % 6 === 1) || (y % 4 === 2 && x % 6 === 4) ? ['●', 'x'] : null),
    weave: (u, v, r) => ((u + 2 * v) % 5 === 0 ? ['·', 'v', 0.3 + r * 0.3] : null),
    details: ({ S, op }) => {
      // a glint on every spot and every pearl
      for (let y = S.bodyTop; y <= S.bodyBot; y++) {
        for (let x = 0; x < S.cols; x++) {
          const cell = S.cells[y][x];
          if (!cell || S.clr[y][x]) continue;
          if (cell[0] === '●' && cell[1] === 'x') op(4, '•', x + 0.08, y + 0.1, 0.45, 'g', { a: 0.55 });
          else if ((cell[0] === '●' || cell[0] === '•') && x < S.E) op(4, '·', x + 0.12, y + 0.06, 0.45, 'white', { a: 0.9 });
          else if ((cell[0] === '●' || cell[0] === '•') && x >= S.cols - S.E) op(4, '·', x + 0.12, y + 0.06, 0.45, 'white', { a: 0.9 });
        }
      }
    },
    // A string of pearls (white, cream, lavender), then a lavender rule.
    edge: (y, col) => (col === 0 ? [y % 2 === 0 ? '●' : '•', y % 5 === 2 ? 'Eq' : y % 7 === 3 ? 'Ea' : 'Ep'] : ['│', 'T']),
  },
};
