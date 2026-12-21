// The chess read (König's career; docs/konig/PLAN.md §5, 131, remade after the playtest). Before a
// big race she solves a chess puzzle: a real position, "White to move, mate in N", from a famous game,
// a published problem or the Lichess puzzle database (the path's puzzle list). The harder her strongest rival, the harder
// the puzzle. One wrong move gets one retry; a second one fails the read. Fail: her race-day stats
// drop. Solve it: she races as she is.
//
//   path.chess  { when(game, race), state(game) → tallies, puzzles: [puzzle], tier(game, race, { me, rival }) → 1–5,
//                 fail: −0.06 (race-day stats × 1 + fail), hint: { stat, gte } (a hint a move),
//                 helper(game) → null | { mode: 'hint' | 'answer', name, color, lines: { hint: […'{hint}'],
//                 answer: […'{move}'] }, seed, marks: n } (someone who puts the hint, or the move, up before
//                 each of her moves, and marks n squares on the board, one of them where the move goes:
//                 König's Parcae), text: { title, sub, pass, fail } }
//   puzzle      { id, name, source, tier, n (mate in n), fen | { pgn, ply } (the position after
//                 ply half-moves of the game), line: [SAN, …] (the book solution, both sides), quiet? }
//                 quiet: the solution has a move that isn't a check (the checker then searches every
//                 move, not only checks, past mate in 2). tools/chess-check.mjs proves every one.
//
// io: chess(spec) → { solved, tries, hints } | undefined (no player: no read)
// No path.chess: nothing happens, nothing is asked, no dice are rolled.
import { SeededRNG } from './rng.js';
import {
  parseFEN, toFEN, playLine, START, legalMoves, makeMove, san, parseSAN, status, inCheck,
  forcesMate, mateMoves, bestDefence, sameMove, sqName,
} from './chessrules.js';

export function chessConfig(game) { return game.path?.chess || null; }
const tally = (game, cfg) => (cfg.state ? cfg.state(game) : (game.state.chess ||= {}));

// The puzzle's starting position, as FEN.
const fenCache = new Map();
export function puzzleFEN(p) {
  if (p.fen) return p.fen;
  if (!fenCache.has(p.id)) fenCache.set(p.id, toFEN(playLine(START, p.pgn).positions[p.ply]));
  return fenCache.get(p.id);
}

const PIECE_WORD = { P: 'pawn', N: 'knight', B: 'bishop', R: 'rook', Q: 'queen', K: 'king' };

// One puzzle being played (the UI and the bots both use it).
export class ChessPuzzle {
  constructor(p, { retries = 1 } = {}) {
    this.p = p;
    this.pos = parseFEN(puzzleFEN(p));
    this.side = this.pos.turn;
    this.left = p.n;           // her moves left
    this.retries = retries;
    this.wrong = 0;
    this.ply = 0;              // where we are in the book line, while we're on it
    this.onLine = true;
    this.solved = false;
    this.failed = false;
    this.history = [];         // [{ san, side }]
  }
  get fen() { return toFEN(this.pos); }
  get done() { return this.solved || this.failed; }
  // Past mate in 2, a puzzle whose every move checks is searched over checks only.
  get checksOnly() { return !this.p.quiet && this.left > 2; }
  legal() { return this.pos.turn === this.side && !this.done ? legalMoves(this.pos) : []; }
  targets(from) { return this.legal().filter((m) => m.from === from); }
  bookMove() {
    if (!this.onLine || !this.p.line?.[this.ply]) return null;
    try { return parseSAN(this.pos, this.p.line[this.ply]); } catch { return null; }
  }
  // Does this move keep a forced mate within her moves left?
  keeps(m) {
    const after = makeMove(this.pos, m);
    const st = status(after);
    if (st === 'mate') return true;
    if (st === 'stalemate' || this.left === 1) return false;
    const book = this.bookMove();
    if (book && sameMove(book, m)) return true;
    return legalMoves(after).every((r) => forcesMate(makeMove(after, r), this.left - 1, this.checksOnly));
  }
  // Her move. → { ok, san, mate, reply: { from, to, san } | null, retry, failed, solved }
  play(m) {
    if (this.done || this.pos.turn !== this.side) return { ok: false };
    const legal = legalMoves(this.pos);
    const mv = legal.find((x) => sameMove(x, m));
    if (!mv) return { ok: false, illegal: true };
    const text = san(this.pos, mv, legal);
    if (!this.keeps(mv)) {
      this.wrong++;
      if (this.wrong > this.retries) { this.failed = true; return { ok: false, san: text, failed: true }; }
      return { ok: false, san: text, retry: true };
    }
    const book = this.bookMove();
    if (!(book && sameMove(book, mv))) this.onLine = false;
    this.history.push({ san: text, side: this.side });
    this.pos = makeMove(this.pos, mv);
    this.mid = this.pos;       // (after her move, before the reply: the UI shows it a moment)
    this.ply++;
    this.left--;
    if (status(this.pos) === 'mate') { this.solved = true; return { ok: true, san: text, mate: true, solved: true }; }
    // The defence: the book reply while she's on the book line, else the one that holds out longest.
    let r = null;
    if (this.onLine && this.p.line?.[this.ply]) { try { r = parseSAN(this.pos, this.p.line[this.ply]); } catch { r = null; } }
    if (!r) { this.onLine = false; r = bestDefence(this.pos, this.left, this.checksOnly)?.m; }
    const rs = san(this.pos, r);
    this.history.push({ san: rs, side: this.pos.turn });
    this.pos = makeMove(this.pos, r);
    this.ply++;
    return { ok: true, san: text, reply: { from: r.from, to: r.to, promo: r.promo || '', san: rs, cap: !!r.cap } };
  }
  // The move to make now (the book's, else the solver's).
  answer() {
    if (this.done) return null;
    return this.bookMove() || mateMoves(this.pos, this.left, this.checksOnly)[0]?.m || null;
  }
  // `n` squares to mark on the board, one of them where the move goes: the rest are other squares
  // the same piece can go to, then (if it has too few) squares her other pieces can. In a fixed
  // order for `seed`, so a redraw marks the same ones.
  marks(n = 1, seed = 0) {
    const m = this.answer();
    if (!m) return [];
    const legal = legalMoves(this.pos);
    const rnd = (k) => { const x = Math.sin((seed + 1) * 9301 + (this.ply + 1) * 49297 + k * 233) * 43758.5453; return x - Math.floor(x); };
    const pick = (list) => [...new Set(list)].filter((s) => s !== m.to).map((s, k) => [rnd(k + s), s]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    const same = pick(legal.filter((x) => x.from === m.from).map((x) => x.to));
    const other = pick(legal.filter((x) => x.from !== m.from).map((x) => x.to)).filter((s) => !same.includes(s));
    return [m.to, ...same, ...other].slice(0, Math.max(1, n));
  }
  // A short hint for the move to make now.
  hint() {
    const m = this.answer();
    if (!m) return null;
    const t = m.piece.toUpperCase();
    const after = makeMove(this.pos, m);
    const check = inCheck(after);
    if (m.promo) return m.promo.toUpperCase() === 'Q' ? 'Promote.' : 'Promote. Not to a queen.';
    const w = PIECE_WORD[t];
    if (m.flag === 'K' || m.flag === 'Q') return 'Castle.';
    if (m.cap && check) return `Your ${w} takes, with check.`;
    if (check) return `Your ${w}. Check.`;
    if (m.cap) return `Your ${w} takes.`;
    return `A quiet ${w} move.`;
  }
}

// Which puzzle: one she hasn't seen at this tier, then the tier below, then above, then the one
// she saw longest ago.
export function pickPuzzle(cfg, st, tier, rng) {
  const all = cfg.puzzles || [];
  const seen = st.seenIds || [];
  for (const t of [tier, tier - 1, tier + 1, tier - 2, tier + 2]) {
    const fresh = all.filter((p) => p.tier === t && !seen.includes(p.id));
    if (fresh.length) return fresh[rng.int(0, fresh.length - 1)];
  }
  const same = all.filter((p) => p.tier === tier);
  const pool = same.length ? same : all;
  return pool.slice().sort((a, b) => seen.indexOf(a.id) - seen.indexOf(b.id))[0];
}

const pct = (x) => `${x >= 0 ? '+' : '−'}${Math.round(Math.abs(x) * 100)}%`;

export async function chessRead(game, io, race, sim) {
  const cfg = chessConfig(game);
  if (!cfg || !sim.player || !cfg.when?.(game, race) || !cfg.puzzles?.length) return null;
  const s = game.state;
  const T = cfg.text || {};
  const st = tally(game, cfg);
  const pad = sim.paddock();
  const me = pad.find((p) => p.isPlayer);
  const rival = pad.filter((p) => !p.isPlayer).sort((a, b) => a.odds - b.odds)[0];
  if (!me || !rival) return null;
  const tier = Math.max(1, Math.min(5, cfg.tier?.(game, race, { me, rival }) ?? 2));
  const rng = new SeededRNG(`chess-${s.seed}-${s.absTurn}-${race.id}`);
  const p = pickPuzzle(cfg, st, tier, rng);
  const hint = cfg.hint ? (s.stats[cfg.hint.stat] ?? 0) > cfg.hint.gte : false;
  const helper = cfg.helper?.(game) || null;
  const spec = {
    id: 'chess', title: T.title || 'THE READ', sub: T.sub || '', first: !st.n,
    race: { name: race.name, grade: race.grade }, rival: { name: rival.name, odds: rival.odds }, me: { odds: me.odds },
    tier, hint, helper, retries: 1, passText: T.pass || '', failText: T.fail || '',
    puzzle: { id: p.id, name: p.name, source: p.source, n: p.n, fen: puzzleFEN(p), line: p.line || [], quiet: !!p.quiet },
  };
  await io.sceneStart({ id: 'sys.chess', title: spec.title, sub: race.name, card: false, kind: 'system' });
  const res = await io.chess?.(spec);
  if (!res) { await io.sceneEnd({}); return null; }
  st.n = (st.n || 0) + 1;
  st.seenIds = [...(st.seenIds || []).filter((x) => x !== p.id), p.id];
  if (res.solved) {
    st.solved = (st.solved || 0) + 1;
  } else {
    st.failed = (st.failed || 0) + 1;
    const q = cfg.fail ?? -0.06;
    sim.player.stats = Object.fromEntries(Object.entries(sim.player.stats).map(([k, v]) => [k, Math.round(v * (1 + q))]));
    await io.effects([{ text: `Race stats ${pct(q)}.`, tone: 'down' }]);
  }
  await io.sceneEnd({});
  return { solved: !!res.solved, tier, id: p.id };
}

export { sqName };
