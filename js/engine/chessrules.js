// The rules of chess, for König's read (engine/chess.js) and its puzzles. Plain and complete: legal
// moves (pins, checks, castling, en passant, every promotion), FEN in and out, SAN in and out, and a
// small mate-in-N solver. Checked against the standard perft counts (tools/chess-check.mjs).
//
// A position: { b: [64] ('' or a piece letter, upper case white: PNBRQK), turn: 'w' | 'b',
//   castle: 'KQkq' subset, ep: square index or -1, half, full }. Square index = rank * 8 + file,
//   a1 = 0, h1 = 7, a8 = 56.
// A move: { from, to, piece, cap, promo, flag: '' | 'ep' | 'K' | 'Q' (castling) | 'double' }.

const FILES = 'abcdefgh';
export const sqName = (i) => FILES[i & 7] + ((i >> 3) + 1);
export const sqIndex = (s) => (s.charCodeAt(1) - 49) * 8 + (s.charCodeAt(0) - 97);
const colorOf = (p) => (!p ? null : p === p.toUpperCase() ? 'w' : 'b');
const other = (c) => (c === 'w' ? 'b' : 'w');
const on = (f, r) => f >= 0 && f < 8 && r >= 0 && r < 8;

export function parseFEN(fen) {
  const [board, turn = 'w', castle = '-', ep = '-', half = '0', full = '1'] = fen.trim().split(/\s+/);
  const b = new Array(64).fill('');
  const rows = board.split('/');
  if (rows.length !== 8) throw new Error(`bad FEN: ${fen}`);
  rows.forEach((row, i) => {
    const r = 7 - i;
    let f = 0;
    for (const ch of row) {
      if (/\d/.test(ch)) f += Number(ch);
      else { b[r * 8 + f] = ch; f++; }
    }
    if (f !== 8) throw new Error(`bad FEN row ${row}`);
  });
  return { b, turn, castle: castle === '-' ? '' : castle, ep: ep === '-' ? -1 : sqIndex(ep), half: Number(half), full: Number(full) };
}

export function toFEN(pos) {
  const rows = [];
  for (let r = 7; r >= 0; r--) {
    let row = '';
    let n = 0;
    for (let f = 0; f < 8; f++) {
      const p = pos.b[r * 8 + f];
      if (!p) n++;
      else { if (n) row += n; n = 0; row += p; }
    }
    if (n) row += n;
    rows.push(row);
  }
  return `${rows.join('/')} ${pos.turn} ${pos.castle || '-'} ${pos.ep >= 0 ? sqName(pos.ep) : '-'} ${pos.half} ${pos.full}`;
}

export const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

const KN = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
const KG = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const ORTH = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// Is square sq attacked by colour `by`?
export function attacked(pos, sq, by) {
  const b = pos.b;
  const f = sq & 7;
  const r = sq >> 3;
  const up = by === 'w';
  // pawns
  const pr = up ? r - 1 : r + 1;
  const pawn = up ? 'P' : 'p';
  for (const df of [-1, 1]) if (on(f + df, pr) && b[pr * 8 + f + df] === pawn) return true;
  const kn = up ? 'N' : 'n';
  for (const [df, dr] of KN) if (on(f + df, r + dr) && b[(r + dr) * 8 + f + df] === kn) return true;
  const kg = up ? 'K' : 'k';
  for (const [df, dr] of KG) if (on(f + df, r + dr) && b[(r + dr) * 8 + f + df] === kg) return true;
  const [bq, rq, qq] = up ? ['B', 'R', 'Q'] : ['b', 'r', 'q'];
  for (const [dirs, slider] of [[DIAG, bq], [ORTH, rq]]) {
    for (const [df, dr] of dirs) {
      let ff = f + df;
      let rr = r + dr;
      while (on(ff, rr)) {
        const p = b[rr * 8 + ff];
        if (p) { if (p === slider || p === qq) return true; break; }
        ff += df; rr += dr;
      }
    }
  }
  return false;
}

export const kingSq = (pos, c) => pos.b.indexOf(c === 'w' ? 'K' : 'k');
export const inCheck = (pos, c = pos.turn) => { const k = kingSq(pos, c); return k >= 0 && attacked(pos, k, other(c)); };

function pseudo(pos) {
  const out = [];
  const b = pos.b;
  const me = pos.turn;
  const add = (from, to, extra = {}) => out.push({ from, to, piece: b[from], cap: extra.flag === 'ep' ? (me === 'w' ? 'p' : 'P') : b[to] || '', promo: '', flag: '', ...extra });
  for (let sq = 0; sq < 64; sq++) {
    const p = b[sq];
    if (!p || colorOf(p) !== me) continue;
    const f = sq & 7;
    const r = sq >> 3;
    const t = p.toUpperCase();
    if (t === 'P') {
      const dir = me === 'w' ? 1 : -1;
      const startR = me === 'w' ? 1 : 6;
      const lastR = me === 'w' ? 7 : 0;
      const promos = me === 'w' ? ['Q', 'R', 'B', 'N'] : ['q', 'r', 'b', 'n'];
      const push = (to, extra = {}) => { if ((to >> 3) === lastR) for (const pr of promos) add(sq, to, { ...extra, promo: pr }); else add(sq, to, extra); };
      const one = (r + dir) * 8 + f;
      if (on(f, r + dir) && !b[one]) {
        push(one);
        const two = (r + 2 * dir) * 8 + f;
        if (r === startR && !b[two]) add(sq, two, { flag: 'double' });
      }
      for (const df of [-1, 1]) {
        if (!on(f + df, r + dir)) continue;
        const to = (r + dir) * 8 + f + df;
        if (b[to] && colorOf(b[to]) !== me) push(to);
        else if (to === pos.ep) add(sq, to, { flag: 'ep' });
      }
      continue;
    }
    if (t === 'N' || t === 'K') {
      for (const [df, dr] of t === 'N' ? KN : KG) {
        if (!on(f + df, r + dr)) continue;
        const to = (r + dr) * 8 + f + df;
        if (!b[to] || colorOf(b[to]) !== me) add(sq, to);
      }
      if (t === 'K') {
        const home = me === 'w' ? 4 : 60;
        const opp = other(me);
        if (sq === home && !attacked(pos, home, opp)) {
          const [kc, qc, rook] = me === 'w' ? ['K', 'Q', 'R'] : ['k', 'q', 'r'];
          if (pos.castle.includes(kc) && b[home + 3] === rook && !b[home + 1] && !b[home + 2] && !attacked(pos, home + 1, opp) && !attacked(pos, home + 2, opp)) add(sq, home + 2, { flag: 'K' });
          if (pos.castle.includes(qc) && b[home - 4] === rook && !b[home - 1] && !b[home - 2] && !b[home - 3] && !attacked(pos, home - 1, opp) && !attacked(pos, home - 2, opp)) add(sq, home - 2, { flag: 'Q' });
        }
      }
      continue;
    }
    const dirs = t === 'B' ? DIAG : t === 'R' ? ORTH : [...DIAG, ...ORTH];
    for (const [df, dr] of dirs) {
      let ff = f + df;
      let rr = r + dr;
      while (on(ff, rr)) {
        const to = rr * 8 + ff;
        if (b[to]) { if (colorOf(b[to]) !== me) add(sq, to); break; }
        add(sq, to);
        ff += df; rr += dr;
      }
    }
  }
  return out;
}

const CASTLE_LOSS = { 0: 'Q', 7: 'K', 4: 'KQ', 56: 'q', 63: 'k', 60: 'kq' };
export function makeMove(pos, m) {
  const b = pos.b.slice();
  const me = pos.turn;
  b[m.to] = m.promo || b[m.from];
  b[m.from] = '';
  if (m.flag === 'ep') b[m.to + (me === 'w' ? -8 : 8)] = '';
  if (m.flag === 'K') { b[m.to - 1] = b[m.to + 1]; b[m.to + 1] = ''; }
  if (m.flag === 'Q') { b[m.to + 1] = b[m.to - 2]; b[m.to - 2] = ''; }
  let castle = pos.castle;
  for (const s of [m.from, m.to]) if (CASTLE_LOSS[s]) for (const c of CASTLE_LOSS[s]) castle = castle.replace(c, '');
  const pawnOrCap = m.piece.toUpperCase() === 'P' || m.cap;
  return {
    b, turn: other(me), castle,
    ep: m.flag === 'double' ? (m.from + m.to) / 2 : -1,
    half: pawnOrCap ? 0 : pos.half + 1,
    full: pos.full + (me === 'b' ? 1 : 0),
  };
}

export function legalMoves(pos) {
  const me = pos.turn;
  return pseudo(pos).filter((m) => !inCheck(makeMove(pos, m), me));
}

// 'mate' | 'stalemate' | null
export function status(pos) {
  if (legalMoves(pos).length) return null;
  return inCheck(pos) ? 'mate' : 'stalemate';
}

export function perft(pos, depth) {
  if (depth === 0) return 1;
  let n = 0;
  for (const m of legalMoves(pos)) n += depth === 1 ? 1 : perft(makeMove(pos, m), depth - 1);
  return n;
}

// ── SAN ──
export function san(pos, m, legal = legalMoves(pos)) {
  let s;
  if (m.flag === 'K') s = 'O-O';
  else if (m.flag === 'Q') s = 'O-O-O';
  else {
    const t = m.piece.toUpperCase();
    const capture = !!m.cap;
    if (t === 'P') s = (capture ? `${FILES[m.from & 7]}x` : '') + sqName(m.to) + (m.promo ? `=${m.promo.toUpperCase()}` : '');
    else {
      const twins = legal.filter((x) => x !== m && x.to === m.to && x.piece === m.piece && x.from !== m.from);
      let dis = '';
      if (twins.length) {
        const sameFile = twins.some((x) => (x.from & 7) === (m.from & 7));
        const sameRank = twins.some((x) => (x.from >> 3) === (m.from >> 3));
        if (!sameFile) dis = FILES[m.from & 7];
        else if (!sameRank) dis = String((m.from >> 3) + 1);
        else dis = sqName(m.from);
      }
      s = t + dis + (capture ? 'x' : '') + sqName(m.to);
    }
  }
  const after = makeMove(pos, m);
  const st = status(after);
  if (st === 'mate') s += '#';
  else if (inCheck(after)) s += '+';
  return s;
}

const bare = (s) => s.replace(/[+#!?]/g, '').replace(/^0-0-0$/, 'O-O-O').replace(/^0-0$/, 'O-O').replace(/=?([QRBN])$/i, (x, p) => `=${p.toUpperCase()}`).replace(/e\.p\.$/, '');
export function parseSAN(pos, str) {
  const want = bare(str.trim());
  const legal = legalMoves(pos);
  const hit = legal.filter((m) => bare(san(pos, m, legal)) === want);
  if (hit.length !== 1) throw new Error(`SAN ${str} in ${toFEN(pos)}: ${hit.length} matches`);
  return hit[0];
}
// Play a PGN move list (numbers and results stripped) from a FEN. → [positions…], with the moves.
export function playLine(fen, text) {
  let pos = parseFEN(fen);
  const tokens = text.replace(/\{[^}]*\}/g, ' ').replace(/\d+\.(\.\.)?/g, ' ').split(/\s+/).filter((x) => x && !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(x));
  const moves = [];
  const positions = [pos];
  for (const t of tokens) { const m = parseSAN(pos, t); moves.push(m); pos = makeMove(pos, m); positions.push(pos); }
  return { moves, positions, end: pos };
}

// ── mates ──
// Can the side to move force mate within n of its own moves? checksOnly: try only checking moves
// (fast; use it for long puzzles whose every move checks).
export function forcesMate(pos, n, checksOnly = false) {
  const me = pos.turn;
  const moves = legalMoves(pos);
  // Checks first: mates mostly start with one.
  const scored = [];
  for (const m of moves) {
    const after = makeMove(pos, m);
    const check = inCheck(after);
    if (!check && (n === 1 || checksOnly)) continue;
    scored.push({ m, after, check });
  }
  scored.sort((a, b) => b.check - a.check);
  for (const { after, check } of scored) {
    const replies = legalMoves(after);
    if (!replies.length) { if (check) return true; continue; } // mate, or stalemate (no good)
    if (n === 1) continue;
    let all = true;
    for (const r of replies) { if (!forcesMate(makeMove(after, r), n - 1, checksOnly)) { all = false; break; } }
    if (all) return true;
  }
  void me;
  return false;
}
// The fewest moves to a forced mate (up to max), or Infinity.
export function mateDistance(pos, max, checksOnly = false) {
  for (let k = 1; k <= max; k++) if (forcesMate(pos, k, checksOnly)) return k;
  return Infinity;
}
// The attacker's moves that keep a forced mate within n. → [{ m, k }] (k: moves to mate after it, counting it)
export function mateMoves(pos, n, checksOnly = false) {
  const out = [];
  for (const m of legalMoves(pos)) {
    const after = makeMove(pos, m);
    const check = inCheck(after);
    if ((n === 1 || checksOnly) && !check) continue;
    const replies = legalMoves(after);
    if (!replies.length) { if (check) out.push({ m, k: 1 }); continue; }
    if (n === 1) continue;
    let worst = 0;
    for (const r of replies) {
      const d = mateDistance(makeMove(after, r), n - 1, checksOnly);
      if (d === Infinity) { worst = Infinity; break; }
      worst = Math.max(worst, d);
    }
    if (worst !== Infinity) out.push({ m, k: worst + 1 });
  }
  return out.sort((a, b) => a.k - b.k);
}
// The defender's best reply: the one that puts mate furthest off (n: the attacker's moves left).
export function bestDefence(pos, n, checksOnly = false) {
  let best = null;
  for (const r of legalMoves(pos)) {
    const d = mateDistance(makeMove(pos, r), n, checksOnly);
    if (!best || d > best.d) best = { m: r, d };
    if (d === Infinity) break;
  }
  return best;
}
export const sameMove = (a, b) => a && b && a.from === b.from && a.to === b.to && (a.promo || '') === (b.promo || '');
