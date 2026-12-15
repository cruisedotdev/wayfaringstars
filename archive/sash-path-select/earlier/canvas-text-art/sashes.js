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
//   crest    ASCII art, with an optional paint mask of the same shape (one color key per character;
//            a space means the crest's default color, `ink`)
//   name     the name, one column of stitched letters per word, left to right (nameAlign:
//            'center' centres the shorter columns)
//   foot     a motif under the name: [text, colorKey] lines
//   texture  (x, y, r) → [char, key] or null: marks on the velvet. r is a stable random 0–1 per cell.
//            x counts from the middle column (plus 120), so every width of the sash agrees.
//   weave    (u, v, r) → [char, key, alpha] or null: the half-size layer under the texture, the nap
//            of the velvet. u, v count half cells. weaveStagger: how far every other half-row sits
//            over, in cells (default 0.25; 0 for straight ribs).
//   details  ({ S, op, raised, tiny, tinyC, tx, inBody, cleared }) → places tiny glyphs in the free
//            velvet. S.boxes holds where the head, crest, name and foot went (x0, y0, w, h in cells).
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

export const SASHES = {
  eureka_luft: {
    note: 'The Königsstätten Krönungsrennen, the Coronation Race. Galopprennbahn Königsstätten, 2400 m.',
    colors: { field: '#0a1322', tex: '#1d3150', edgeBg: '#30527a', edge: '#bfe3ff', trim: '#8fb3d9', ink: '#dcefff', gold: '#d9b24a', accent: '#bfe3ff', leaf: '#7fae8a', ribbon: '#ff9fb0', fringe: '#c3ceda', fringe2: '#8494a8', silver: '#c3ceda' },
    head: [['KÖNIGSSTÄTTEN', 'd'], ['KRÖNUNGSRENNEN', 'i'], ['2400 M', 'a']],
    // A crown between two lances. The right point has lost its stone.
    crest: [
      ['▲ ◊     ◊     · ▲', 's a     a     d s'],
      ['║ |\\   /|\\   /| ║', 's ggg ggggg ggg s'],
      ['║ | \\ / | \\ / | ║', 's ggggggggggggg s'],
      ['║ |  V  |  V  | ║', 's ggggggggggggg s'],
      ['╫ |=◊=◊=◊=◊=◊=| ╫', 's gagagagagagag s'],
      ['║ \'-----------\' ║', 's ggggggggggggg s'],
      ['╨  ~-.,_ _,.-~  ╨', 's  rrrrrr rrrrr s'],
    ],
    divider: [['─── ◊ ───', 'T'], ['', '']],
    name: ['EUREKA', 'LÜFT'],
    // The sound that put her on the ground, stitched in small.
    foot: [['▁▂▃▅▇▅▃▂▁▁▂▃▂▁', 'a'], ['SEAT 7', 'd']],
    // Velvet ribs, half-size, with a few frost flecks over them.
    weave: (u, v, r) => (u % 2 === 0 ? ['│', 'x', 0.28 + r * 0.32] : r > 0.95 ? ['·', 'a', 0.22] : null),
    weaveStagger: 0,
    texture: (x, y, r) => (r > 0.984 ? ['·', 'a'] : null),
    details: ({ S, op }) => {
      // A crack through the crown, from the point that lost its stone.
      const c = S.boxes.crest;
      if (c && c.w >= 17) {
        // broken thread: a dark split with frayed gold either side
        const pts = [[14.6, 0.75], [13.9, 1.3], [13.35, 1.75], [12.6, 2.45], [12.15, 2.95], [11.35, 3.6], [10.9, 4.2], [10.1, 4.85], [9.7, 5.45]].map(([x, y]) => [c.x0 + x, c.y0 + y]);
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
    // The king, in laurels.
    crest: [
      ['       _+_       ', '       gag       '],
      ['      \'-.-\'      ', '      ggggg      '],
      [' .,  __.\'.__  ,. ', ' ll  ggggggg  ll '],
      [' (( |_______| )) ', ' ll ggggggggg ll '],
      [' {(  \\=====/  )} ', ' ll  ggggggg  ll '],
      [' ((   )___(   )) ', ' ll   ggggg   ll '],
      ['  `\\ /_____\\ /`  ', '  ll ggggggg ll  '],
      ['    (_______)    ', '    ggggggggg    '],
      ['  ~-.,_____,.-~  ', '  rrrrrrrrrrrrr  '],
    ],
    divider: [['▀▄▀▄▀▄▀▄▀', 'g'], ['', '']],
    name: ['ZUGZWANG', 'KÖNIG'],
    foot: [['▄▀▄▀▄▀▄▀', 'g'], ['1 - 0', 'd']],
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
    // Hydrogen Bomb.
    crest: [
      ['    _.-~~~-._    ', '    aaaaaaaaa    '],
      ['  .(  (   )  ).  ', '  aagaaagaaagaa  '],
      [' ( (  `~ ~\'  ) ) ', ' a a  ggggg  a a '],
      ['  `-._(   )_.-\'  ', '  aaaaagggaaaaa  '],
      ['       ) (       ', '       ggg       '],
      ['    _.-\' \'-._    ', '    ggggg gggg   '],
      ['  ~~~~~~~~~~~~~  ', '  ddddddddddddd  '],
    ],
    divider: [['*  *  *', 'g'], ['', '']],
    name: ['MAN', 'O\'', 'WAR'],
    nameAlign: 'center',
    foot: [['RIDDLE’S FARAWAY', 'd']],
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
    // A delta wing, with shock diamonds in the exhaust.
    crest: [
      ['        A        ', '        g        '],
      ['       /|\\       ', '       sgs       '],
      ['  )   / | \\   (  ', '  a   s g s   a  '],
      [' )   /  |  \\   ( ', ' a   s  g  s   a '],
      ['  ) /  /|\\  \\ (  ', '  a s  sgs  s a  '],
      ['   /__/ | \\__\\   ', '   ssss g ssss   '],
      ['       /_\\       ', '       sss       '],
      ['        ◊        ', '        r        '],
    ],
    divider: [['+---+---+', 'x'], ['', '']],
    name: ['AGNES', 'FLIGHT'],
    foot: [['◄── MACH 1.0 ──►', 'a']],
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
      tiny('AF-02', S.E + 0.55, S.footTop - 1.45, k, A, 0.7);
      tiny('1:72', S.E + 0.55, S.footTop - 1.0, k, A, 0.7);
    },
    // Riveted steel, then a teal rule.
    edge: (y, col) => (col === 0 ? [y % 3 === 0 ? 'o' : ' ', 'E'] : ['│', 'T']),
  },

  black_caviar: {
    note: 'The Sprinters Stakes, 2003. Nakayama, 1200 m.',
    colors: { roll: '#4a3f6e', field: '#070607', tex: '#5c3027', edgeBg: '#121018', edge: '#efe8ff', trim: '#c5b8ff', ink: '#f6cdbb', gold: '#f4a58a', accent: '#c5b8ff', leaf: '#8fae6a', ribbon: '#f4a58a', fringe: '#d6ccff', fringe2: '#f4a58a', silver: '#efe8ff' },
    head: [['2003', 'a'], ['SPRINTERS STAKES', 'i'], ['NAKAYAMA · 1200 M', 'd']],
    // The pearl, in its shell.
    crest: [
      ['     _.-"""-._     ', '     aaaaaaaaa     '],
      ['   .\'  .---.  \'.   ', '   aa  ggggg  aa   '],
      ['  /   ( (O) )   \\  ', '  a   gg p gg   a  '],
      ['  \\    \'---\'    /  ', '  a    ggggg    a  '],
      ['   \'-._______.-\'   ', '   aaaaaaaaaaaaa   '],
      ['    \\_________/    ', '    aaaaaaaaaaa    '],
    ],
    divider: [['o  ◦  o  ◦  o', 'p'], ['', '']],
    name: ['BLACK', 'CAVIAR'],
    // The Southern Cross over home.
    foot: [['+', 'a'], ['+     +', 'a'], ['· +', 'a'], ['UNBEATEN', 'd']],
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
      // and a sparkle on the pearl in the shell
      const c = S.boxes.crest;
      if (c) op(7.5, '✦', c.x0 + 9.75, c.y0 + 1.45, 0.5, 'white', { a: 0.95 });
    },
    // A string of pearls (white, cream, lavender), then a lavender rule.
    edge: (y, col) => (col === 0 ? [y % 2 === 0 ? '●' : '•', y % 5 === 2 ? 'Eq' : y % 7 === 3 ? 'Ea' : 'Ep'] : ['│', 'T']),
  },
};
