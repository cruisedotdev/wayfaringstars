// The chess read (König's career; docs/konig/PLAN.md §5, 131). Before a big race the field is a
// small board: a file for each gate (1 on the rail, at the left), a rank for each running style
// (FRT, STK, CLS, DEP), the player the ♚, the four the book fears most after her ♛ ♜ ♝ ♞ (by the
// paddock's odds) and everyone else a ♟. One scouting note says one true thing about the field. The
// player picks an opening and a runner to mark, or makes no read. The read is graded at once and
// moves her race-day stats; mid-race, one timed press (the move) springs the plan, or wastes it.
//
// What makes a read right (solveBoard; the same rules for the UI, the bots and the grade):
//   speed     a piece (not a pawn) that runs from the front, drawn inside the player (a lower gate).
//   opening   any speed → 'squeeze' (let it go, sit behind it); none, and the mark runs as a stalker
//             (she'd sit on your shoulder) → 'bait'; none, and the mark runs any other way → 'lead'.
//   mark      the ♛, unless the note says she's off ('flat': then the ♜) or names another piece as
//             the one to beat ('threat').
//   notes     'forward' (she runs from the front today), 'back' (a front runner told to sit: a
//             stalker today), 'threat', 'flat', 'none'. Each is made true in the race (applyNote).
//             The note is picked so each opening comes up about as often (the field alone mostly
//             says 'squeeze' or 'lead').
//
//   path.chess  { when(game, race), state(game) → tallies, source(game) → note label,
//                 read: { right, half, off, wrong } (race-day stats, × 1 + v),
//                 move: { at, lead, travel, win, firstWin, tight, meter, gain, early },
//                 text: { title, moveTitle, openings: { id: { label, desc, cue } }, notes: { kind(t) },
//                         help: [], legend, grades: { g: label }, why: { opening(t) }, moveLines: { o } } }
//
// io: chess(spec) → { opening, mark } | { skip: true } | undefined (no player: no read)
//     move(spec)  → { t } (ms into the move; null: never pressed) | undefined (no player)
// No path.chess: nothing happens, nothing is asked, no dice are rolled.
import { SeededRNG } from './rng.js';
import { SEGMENTS } from './racesim.js';

export const OPENINGS = ['lead', 'squeeze', 'bait'];
const PIECES = ['Q', 'R', 'B', 'N'];
const DEFAULTS = {
  read: { right: 0.03, half: 0.01, off: -0.02, wrong: -0.03 },
  move: { at: 'corner', lead: 700, travel: 1900, win: 150, firstWin: 210, tight: 50, meter: null, gain: 2, early: 1.5 },
};

export function chessConfig(game) {
  const c = game.path.chess;
  if (!c) return null;
  return { ...c, read: { ...DEFAULTS.read, ...(c.read || {}) }, move: { ...DEFAULTS.move, ...(c.move || {}) }, text: c.text || {} };
}
const tally = (game, cfg) => (cfg.state ? cfg.state(game) : (game.state.chess ||= {}));

// The style a runner runs today, after the note.
function styleToday(spec, p) {
  const n = spec.note;
  if (n?.target === p.id && n.kind === 'forward') return 'front';
  if (n?.target === p.id && n.kind === 'back') return 'stalker';
  return p.style;
}

// The right read, from what the board shows. → { opening, mark, speed: [ids] }
export function solveBoard(spec) {
  const by = Object.fromEntries(spec.pieces.map((p) => [p.id, p]));
  const of = (k) => spec.pieces.find((p) => p.piece === k);
  const n = spec.note || {};
  const mark = n.kind === 'threat' ? by[n.target] : n.kind === 'flat' ? of('R') : of('Q');
  const speed = spec.pieces.filter((p) => PIECES.includes(p.piece) && p.gate < spec.me.gate && styleToday(spec, p) === 'front');
  const opening = speed.length ? 'squeeze' : styleToday(spec, mark) === 'stalker' ? 'bait' : 'lead';
  return { opening, mark: mark.id, speed: speed.map((p) => p.id) };
}

// → { grade: 'right' | 'half' | 'off' | 'wrong', answer }
export function gradeRead(spec, pick) {
  const answer = solveBoard(spec);
  const o = pick.opening === answer.opening;
  const m = pick.mark === answer.mark;
  return { grade: o ? (m ? 'right' : 'half') : (m ? 'off' : 'wrong'), answer };
}

// The move: → 'clean' | 'early' | 'late'.
export function gradeMove(spec, t) {
  if (t == null) return 'late';
  if (t < spec.center - spec.win) return 'early';
  if (t > spec.center + spec.win) return 'late';
  return 'clean';
}

// Race-day stats after the move, × base (q: the read, as a fraction).
export function moveMult(cfg, q, out) {
  if (out === 'clean') return q > 0 ? 1 + q * cfg.move.gain : 1;
  if (out === 'early') return q > 0 ? 1 - q : 1 + q * cfg.move.early;
  return q > 0 ? 1 : 1 + q;
}

// The board, from the sim's field before the race (book styles, the paddock's odds). Null for a
// field too small to read.
function makeBoard(sim, rng) {
  const pad = sim.paddock();
  const me = pad.find((p) => p.isPlayer);
  const others = pad.filter((p) => !p.isPlayer).sort((a, b) => a.fav - b.fav);
  if (!me || others.length < 2) return null;
  const pieces = [
    { id: me.id, name: me.name, gate: me.gate, style: me.style, piece: 'K', odds: me.odds, me: true },
    ...others.map((p, i) => ({ id: p.id, name: p.name, gate: p.gate, style: p.style, piece: PIECES[i] || 'P', odds: p.odds, cast: !!p.cast })),
  ];
  const base = { pieces, me: { gate: me.gate } };
  // Every true note this field allows, weighted (a note on a piece reads better than one on a pawn),
  // then grouped by the opening it makes right: pick the opening first, so all three come up.
  const cands = [{ note: { kind: 'none' }, w: 3 }];
  for (const p of pieces) {
    if (p.me) continue;
    const w = p.piece === 'P' ? 0.5 : 4;
    cands.push({ note: { kind: p.style === 'front' ? 'back' : 'forward', target: p.id }, w });
  }
  for (const k of ['R', 'B', 'N']) { const p = pieces.find((x) => x.piece === k); if (p) cands.push({ note: { kind: 'threat', target: p.id }, w: 4 }); }
  const q = pieces.find((x) => x.piece === 'Q');
  if (q && pieces.some((x) => x.piece === 'R')) cands.push({ note: { kind: 'flat', target: q.id }, w: 4 });
  const groups = {};
  for (const c of cands) (groups[solveBoard({ ...base, note: c.note }).opening] ||= []).push(c);
  const keys = OPENINGS.filter((k) => groups[k]);
  const group = groups[rng.pick(keys)];
  let t = rng.next() * group.reduce((a, c) => a + c.w, 0);
  const { note } = group.find((c) => (t -= c.w) <= 0) || group[group.length - 1];
  return { ...base, note };
}

// The note is true: the runner it names runs that way today, or better, or worse.
function applyNote(sim, note) {
  const r = note.target && sim.runners.find((x) => x.id === note.target);
  if (!r) return;
  if (note.kind === 'forward') r.style = 'front';
  if (note.kind === 'back') r.style = 'stalker';
  const k = note.kind === 'threat' ? 1.03 : note.kind === 'flat' ? 0.95 : 1;
  if (k !== 1) r.stats = Object.fromEntries(Object.entries(r.stats).map(([s, v]) => [s, Math.round(v * k)]));
}

function setMult(sim, plan, mult) {
  plan.mult = mult;
  sim.player.stats = Object.fromEntries(Object.entries(plan.base).map(([k, v]) => [k, Math.round(v * mult)]));
}
const pct = (x) => `${x >= 0 ? '+' : '−'}${Math.round(Math.abs(x) * 100)}%`;

// Before the race (after the field and the gates are set, before the paddock). → the plan, or null.
export async function chessRead(game, io, race, sim) {
  const cfg = chessConfig(game);
  if (!cfg || !sim.player || !cfg.when?.(game, race)) return null;
  const s = game.state;
  const T = cfg.text;
  const st = tally(game, cfg);
  const rng = new SeededRNG(`chess-${s.seed}-${s.absTurn}-${race.id}`);
  const board = makeBoard(sim, rng);
  if (!board) return null;
  applyNote(sim, board.note);
  const first = !st.seen;
  const styles = game.content.styles;
  const byId = Object.fromEntries(board.pieces.map((p) => [p.id, p]));
  const target = board.note.target ? byId[board.note.target] : null;
  const spec = {
    id: 'chess', title: T.title || 'THE READ', race: { name: race.name, grade: race.grade }, first,
    pieces: board.pieces, me: board.me, note: board.note,
    noteFrom: cfg.source?.(game) || '',
    noteText: T.notes?.[board.note.kind]?.(target ? { name: target.name, gate: target.gate, style: styles[target.style]?.name || target.style } : {}) || '',
    styles: ['front', 'stalker', 'closer', 'deep'].map((id) => ({ id, short: styles[id]?.short || id, name: styles[id]?.name || id })),
    openings: OPENINGS.map((id) => ({ id, label: T.openings?.[id]?.label || id, desc: T.openings?.[id]?.desc || '' })),
    marks: board.pieces.filter((p) => PIECES.includes(p.piece)).map((p) => p.id),
    help: T.help || [], legend: T.legend || '', grades: T.grades || {},
  };
  await io.sceneStart({ id: 'sys.chess', title: spec.title, sub: race.name, card: false, kind: 'system' });
  const pick = await io.chess?.(spec);
  if (!pick) { await io.sceneEnd({}); return null; }
  st.seen = true;
  st.n = (st.n || 0) + 1;
  if (pick.skip || !OPENINGS.includes(pick.opening) || !byId[pick.mark]) {
    st.skip = (st.skip || 0) + 1;
    await io.sceneEnd({});
    return null;
  }
  const { grade, answer } = gradeRead(spec, pick);
  st[grade] = (st[grade] || 0) + 1;
  const q = cfg.read[grade] ?? 0;
  const plan = { opening: pick.opening, mark: pick.mark, markName: byId[pick.mark].name, grade, q, base: { ...sim.player.stats }, mult: 1, moved: false,
    at: Math.max(0, SEGMENTS.findIndex((g) => g.id === cfg.move.at)) };
  setMult(sim, plan, 1 + q);
  const why = T.why?.[answer.opening]?.({ mark: byId[answer.mark].name, speed: answer.speed.map((id) => `${byId[id].name} (${byId[id].gate})`) });
  if (why && grade !== 'right') await io.line({ text: why, style: 'dim' });
  await io.effects([{ text: `${T.grades?.[grade] || grade}: race stats ${pct(q)}.`, tone: q > 0 ? 'up' : 'down' }]);
  await io.sceneEnd({});
  return plan;
}

// In the race, as the plan's segment comes up: one press. Once.
export async function chessMove(game, io, sim, plan) {
  if (!plan || plan.moved || sim.seg !== plan.at || !sim.player) return;
  plan.moved = true;
  const cfg = chessConfig(game);
  const s = game.state;
  const T = cfg.text;
  const st = tally(game, cfg);
  const M = cfg.move;
  const first = !st.moved;
  const lv = M.meter ? Math.max(0, Math.min(1, (s.m[M.meter] ?? 0) / 100)) : 0;
  const rng = new SeededRNG(`chess-move-${s.seed}-${s.absTurn}`);
  const center = Math.round(M.lead + M.travel * (0.55 + rng.next() * 0.25));
  const win = Math.round((first ? M.firstWin : M.win) - M.tight * lv);
  const spec = { id: 'move', title: T.moveTitle || 'THE MOVE', caption: T.openings?.[plan.opening]?.cue?.({ mark: plan.markName }) || '', lead: M.lead, travel: M.travel, ms: M.lead + M.travel + 250, center, win, first };
  const res = await io.move?.(spec);
  if (!res) return;
  st.moved = true;
  const out = gradeMove(spec, res.t);
  st[out] = (st[out] || 0) + 1;
  const before = plan.mult;
  setMult(sim, plan, moveMult(cfg, plan.q, out));
  plan.out = out;
  const line = T.moveLines?.[out];
  const d = plan.mult - 1;
  const same = Math.abs(plan.mult - before) < 1e-9;
  const fx = Math.abs(d) < 1e-9 ? 'back to normal' : same ? `still ${pct(d)}` : `${pct(d)} to the line`;
  await io.effects([{ text: `${line ? `${line} ` : ''}Race stats ${fx}.`, tone: same ? 'info' : plan.mult > before ? 'up' : 'down' }]);
}
