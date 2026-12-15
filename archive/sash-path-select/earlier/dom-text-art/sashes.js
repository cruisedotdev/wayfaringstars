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
//   edge     (y, col, r) → [char, key]: the border, col 0 outermost. Keys starting with E sit on the
//            border color; everything else sits on the field.
//   note     what the sash is, for the reveal
//
// Color keys: i ink · g gold · a accent · l leaf · r ribbon · d dim ink · s silver · p pearl
// (shimmers) · x texture · E border · T trim.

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
    texture: (x, y, r) => (x % 2 === 0 ? ['¦', 'x'] : r > 0.985 ? ['·', 'x'] : null),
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
    // A chessboard under the velvet, two columns to a square.
    texture: (x, y) => (((x >> 1) + y) % 2 === 0 ? ['░', 'x'] : null),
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
    // Sparks.
    texture: (x, y, r) => (r > 0.965 ? [r > 0.993 ? '*' : r > 0.98 ? '+' : '·', 'x'] : null),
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
    // Blueprint grid.
    texture: (x, y) => (x % 6 === 0 && y % 3 === 0 ? ['+', 'x'] : x % 6 === 0 ? ['¦', 'x'] : y % 3 === 0 ? ['·', 'x'] : null),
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
    // Hunter Victorium's silks: black with salmon spots.
    texture: (x, y) => ((y % 4 === 0 && x % 6 === 1) || (y % 4 === 2 && x % 6 === 4) ? ['●', 'x'] : null),
    // A string of pearls, then a lavender rule.
    edge: (y, col) => (col === 0 ? [y % 2 === 0 ? '●' : '•', 'Ep'] : ['│', 'T']),
  },
};
