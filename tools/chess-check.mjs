// Checks König's chess read (engine/chessrules.js, features/chess_puzzles.js):
//   1. the rules: the standard perft counts (start position, "Kiwipete", and three more);
//   2. every puzzle: a legal position, a forced mate in exactly n (none shorter), a book line that
//      plays legally to mate in n, its `quiet` flag right, and the puzzle playable to the end by
//      engine/chess.js's ChessPuzzle (the book line and the solver's own answers);
//   3. the set: at least 25, every tier 1–5 there.
//   node tools/chess-check.mjs [--quick] (--quick skips the deep perft)
import * as C from '../js/engine/chessrules.js';
import { ChessPuzzle, puzzleFEN } from '../js/engine/chess.js';
import { PUZZLES } from '../js/content/paths/zugzwang_konig/features/chess_puzzles.js';

const quick = process.argv.includes('--quick');
let bad = 0;
const fail = (msg) => { bad++; console.log(`  ✗ ${msg}`); };

const PERFT = [
  [C.START, quick ? [20, 400, 8902] : [20, 400, 8902, 197281]],
  ['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', quick ? [48, 2039] : [48, 2039, 97862]],
  ['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1', [14, 191, 2812]],
  ['r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1', [6, 264, 9467]],
  ['rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8', [44, 1486]],
];
for (const [fen, want] of PERFT) {
  const p = C.parseFEN(fen);
  want.forEach((n, i) => { const got = C.perft(p, i + 1); if (got !== n) fail(`perft ${i + 1} of ${fen}: ${got}, want ${n}`); });
}
console.log(bad ? 'perft: FAILED' : 'perft: ok');

const ids = new Set();
const tiers = {};
for (const p of PUZZLES) {
  const t0 = Date.now();
  const where = `${p.id} (tier ${p.tier}, mate in ${p.n})`;
  if (ids.has(p.id)) fail(`${p.id}: duplicate id`);
  ids.add(p.id);
  tiers[p.tier] = (tiers[p.tier] || 0) + 1;
  let fen;
  try { fen = puzzleFEN(p); } catch (e) { fail(`${where}: ${e.message}`); continue; }
  const pos = C.parseFEN(fen);
  const kings = pos.b.filter((x) => x === 'K').length + pos.b.filter((x) => x === 'k').length * 10;
  if (kings !== 11) fail(`${where}: needs one king a side`);
  if (C.inCheck(pos, pos.turn === 'w' ? 'b' : 'w')) fail(`${where}: the side not to move is in check`);
  if (C.status(pos)) fail(`${where}: the game is already over`);
  // The book line: legal, her moves only, ends in mate after n of them.
  let q = pos;
  let quiet = false;
  try {
    p.line.forEach((s, i) => { const m = C.parseSAN(q, s); q = C.makeMove(q, m); if (i % 2 === 0 && !C.inCheck(q)) quiet = true; });
  } catch (e) { fail(`${where}: book line: ${e.message}`); continue; }
  if (C.status(q) !== 'mate') fail(`${where}: the book line doesn't end in mate`);
  if (p.line.length !== 2 * p.n - 1) fail(`${where}: the book line has ${p.line.length} moves, want ${2 * p.n - 1}`);
  if (!!p.quiet !== quiet) fail(`${where}: quiet should be ${quiet}`);
  const checksOnly = !quiet && p.n > 2;
  if (!C.forcesMate(pos, p.n, checksOnly)) fail(`${where}: no forced mate in ${p.n}`);
  for (let k = 1; k < p.n; k++) if (C.forcesMate(pos, k, false)) { fail(`${where}: there's a mate in ${k}`); break; }
  // Play it through: the book line, then the solver against the best defence from the first move on.
  const a = new ChessPuzzle(p);
  for (let g = 0; g < 20 && !a.done; g++) a.play(C.parseSAN(a.pos, p.line[a.ply]));
  if (!a.solved) fail(`${where}: ChessPuzzle doesn't solve the book line`);
  const b = new ChessPuzzle(p);
  b.onLine = false;
  for (let g = 0; g < 20 && !b.done; g++) { const m = b.answer(); if (!m) break; b.play(m); }
  if (!b.solved) fail(`${where}: the solver can't finish it against the best defence`);
  const keys = C.mateMoves(pos, p.n, checksOnly).filter((x) => x.k <= p.n).map((x) => C.san(pos, x.m));
  console.log(`  ${b.solved && a.solved ? '✓' : '✗'} ${where.padEnd(34)} ${pos.turn === 'w' ? 'White' : 'Black'} · keys: ${keys.join(', ')} · ${Date.now() - t0} ms`);
}
for (let t = 1; t <= 5; t++) if (!tiers[t]) fail(`no puzzle at tier ${t}`);
if (PUZZLES.length < 25) fail(`only ${PUZZLES.length} puzzles (want 25+)`);
console.log(`puzzles: ${PUZZLES.length} · by tier ${JSON.stringify(tiers)}`);
console.log(bad ? `FAILED: ${bad}` : 'All good.');
process.exit(bad ? 1 : 0);
