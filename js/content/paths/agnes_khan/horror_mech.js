// The horror (docs/khan/PLAN.md 5, 7, 53, 60, 84, HORROR2.md and HORROR3.md): what happens at Heresy 100.
// Fifteen nights, each one a turn of its own (path.turnMode). The weeks between them go by without her, the
// world keeps racing, and it always ends in Late December 2005.
//
// Which nights those are, and in what order, is dealt on the first one, and it's different every time (horror/deal.js). The files are
// still called what they were when they had one order: act1.js the tapes, act2.js the empty academy, act3.js the offerings and the village,
// act4.js the last night. An id like n5 is the name of a night and not its place in the run. For that there's nightOf().
//
// More goes in between (docs/khan/HORROR7.md), and `days` has whatever's already happened: the normal days
// (horror/days.js), the day with the form (form.js), five strange places (strange.js), and from the fourth night
// on, a minute in her own room every evening (evenings.js).
// What the player does is kept in kh.hor: `eye` (people read right), `given` (what went on the table), `quiz`
// (tape questions right), `truth` (she turned around on the fourteenth night), `rec` (the
// mouse, from the ninth night to the tenth), `milk` (evenings that she filled the bowl, out of how many), `told` (who reported her) and `form` (how much of the truth she told the counselor). They decide the
// last night.
import { playEvent } from '../../../engine/scenes.js';
import { eventById } from '../../../engine/events.js';
import { resolveEnding } from '../../../engine/progression.js';
import { DEADLINE, kh, partnerOf } from './mech.js';
import { NIGHTS, CLASSIC, ALL, GOD, TINT, dealOut } from './horror/deal.js';

export { NIGHTS };
// LAST: nights 1 to 11 are spread over the time that's left. The last four are the same half-month.
const LAST = NIGHTS - 4;
// The horror had ten nights at first, and then fourteen (both until Dec 23 2026): where a save from the
// middle of one of those goes on, by how many nights it's had.
const OLD_NIGHTS = { 10: [0, 1, 2, 4, 5, 6, 10, 12, 13, 14], 14: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14] };
export const PEOPLE = ['luft', 'zange', 'flight', 'flora', 'caviar', 'reddesire'];
const NEAR = 55; // bond: from here on she'd come looking for you

const spread = (from, done = 0) => Array.from({ length: NIGHTS }, (_, i) => (i >= LAST ? DEADLINE : i <= done ? from : from + Math.round(((DEADLINE - from) * (i - done)) / Math.max(1, LAST - done))));

export function hor(game) {
  const k = kh(game);
  if (!k.hor) {
    const s = game.state;
    const from = Math.min(s.absTurn, DEADLINE);
    k.hor = {
      night: 0, eye: 0, given: [], truth: false, visited: null, answered: false, both: null, quiz: 0, rec: null, days: [],
      at: spread(from),
    };
  }
  if (k.hor.at.length !== NIGHTS) {
    k.hor.night = OLD_NIGHTS[k.hor.at.length]?.[k.hor.night] ?? k.hor.night;
    k.hor.at = spread(Math.min(game.state.absTurn, DEADLINE), k.hor.night);
  }
  k.hor.milk ||= { n: 0, of: 0 };
  k.hor.run ||= 1 + Math.floor(Math.random() * 0x7ffffffe);
  if (!k.hor.deal && k.hor.night) k.hor.deal = CLASSIC;
  // The waiting room was a night until Dec 26 2026, and the trench is there instead of it.
  if (k.hor.deal?.n.includes('wait')) { const D = k.hor.deal; const now = (id) => (id === 'wait' ? 'trench' : id); D.n = D.n.map(now); for (const s in D.notes) D.notes[s] = now(D.notes[s]); }
  return k.hor;
}

// Who'd come, nearest first. Anyone you put on the table has stopped trying.
export function real(game) {
  const H = hor(game);
  const mine = partnerOf(game);
  const s = game.state;
  return PEOPLE
    .filter((id) => s.bonds[id]?.met && !H.given.includes(id) && (id !== 'zange' || s.flags.zWithKhan))
    .filter((id) => id === mine || game.bond(id).bond >= NEAR)
    .sort((a, b) => (b === mine) - (a === mine) || game.bond(b).bond - game.bond(a).bond);
}
// Which run this is. It's made up once, on the first night, and it stays in the save. So nothing changes when a save's loaded again, and somebody who starts over from the same save gets something else.
// dice(game, what) → () => 0…1, the same numbers every time for the same `what`
export function dice(game, what = '') {
  let s = hor(game).run >>> 0; for (const c of what) s = Math.imul(s ^ c.charCodeAt(0), 0x01000193) >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const seedOf = (game, what) => Math.floor(dice(game, what)() * 0x7ffffffe) + 1;
// Someone whose voice she'd know, for the ones who aren't real. `not`: leave these out.
export function copyOf(game, not = []) {
  const s = game.state;
  return ['flora', 'luft', 'flight', 'caviar', 'reddesire'].find((id) => s.bonds[id]?.met && !not.includes(id)) || 'flora';
}
// Which night it is, from 1, and which one it is that's on (or is just about to be). has: it's in this run. had: it's been.
export const nightOf = (game) => hor(game).night + 1;
export const dealOf = (game) => hor(game).deal || CLASSIC;
export const cardAt = (game, n) => dealOf(game).n[n - 1];
export const has = (game, id) => { const D = dealOf(game); return D.n.includes(id) || Object.values(D.x).some((l) => l.includes(id)); };
export const had = (game, id) => { const i = dealOf(game).n.indexOf(id); return i >= 0 ? i < hor(game).night : (hor(game).days || []).includes(id); };
// What a night's called goes by when it is. The last four are the same half-month, and they count down.
const NTH = ['FIRST', 'SECOND', 'THIRD', 'FOURTH', 'FIFTH', 'SIXTH', 'SEVENTH', 'EIGHTH', 'NINTH', 'TENTH', 'ELEVENTH'];
export const countdown = (n) => (n > LAST ? ['IN 3 DAYS', 'IN 2 DAYS', 'TOMORROW', 'TODAY'][n - LAST - 1] : null);
export const titleOf = (n) => countdown(n) || `THE ${NTH[n - 1]} NIGHT`;

// What she can put on the table. The first four each cost her a question on the last night.
export const THINGS = {
  letters: { label: 'Your grandmother’s letters', sub: 'Every one of them', ask: 'eat' },
  photo: { label: 'The photograph over your bed', sub: 'You at fourteen, with Flora', ask: 'met' },
  rosary: { label: 'Your rosary', sub: 'Off your wrist', ask: 'village' },
  drum: { label: 'Your drum', sub: 'Your grandmother made it', ask: 'want' },
  labels: { label: 'Your label maker', sub: 'There’s still tape in it' },
};
const medals = (game) => game.state.career.races.filter((r) => r.place === 1).slice(-2).map((r, i) => ({ id: `medal${i}`, label: `Your medal from the ${r.name}`, sub: String(r.year) }));
export function offerings(game) {
  const H = hor(game);
  const list = [
    ...Object.entries(THINGS).map(([id, t]) => ({ id, label: t.label, sub: t.sub })),
    ...medals(game),
    ...real(game).map((id) => ({ id, label: game.name(id), sub: 'Her', person: true, color: game.content.cast[id]?.color })),
  ];
  return list.filter((x) => !H.given.includes(x.id));
}
// What's gone, in the words that it had on the table.
export const givenLabels = (game) => hor(game).given.map((id) => THINGS[id]?.label || medals(game).find((m) => m.id === id)?.label || game.name(id));
export function give(game, ids) {
  const H = hor(game);
  for (const id of ids) {
    if (H.given.includes(id)) continue;
    H.given.push(id);
    if (PEOPLE.includes(id)) game.bond(id).bond = Math.min(game.bond(id).bond, 20);
  }
}
// What she's learned by the last night, from 0 to 5: people she's read right, the letter she answered, the questions on the tapes, and telling the counselor the truth.
// It takes some of the light back that her broken rules let in, and from three up the ones who aren't real get three of the four rules wrong and not two (horror/act4.js).
export const knows = (game) => { const H = hor(game); return Math.min(2, H.eye || 0) + (H.answered ? 1 : 0) + ((H.quiz || 0) >= [2, 2, 4, 5][['n1', 'n2', 'n3'].filter((id) => has(game, id)).length] ? 1 : 0) + (honest(game) ? 1 : 0); };
// She drinks the milk herself, asleep. Without it there isn't much left of her by the end.
export const weak = (game) => { const M = hor(game).milk; return M.of >= 4 && M.n * 2 < M.of; };
export const honest = (game) => (hor(game).form || 0) >= 3;

// How many of their rules she's broken on her walks (ui/khan/rule.js). On the last night the light starts that much further in.
export const rulesBroken = (c, res) => { const H = hor(c.game); H.broke = Math.min(6, (H.broke || 0) + (res?.broke || 0)); };
// What comes before night `n`, in order: a normal day or a strange place, and then the evening. The last normal
// day needs a friend on the table.
function before(H, n) {
  const done = H.days || (H.days = []);
  return [...(H.deal.x[n] || []), (n === 14 || n === 15) && H.given.some((x) => PEOPLE.includes(x)) ? 'd3' : null, n >= 4 && n < NIGHTS ? `e${n}` : null].filter((id) => id && !done.includes(id));
}

function finish(game, how) {
  const s = game.state;
  s.flags.horrorEnd = how;
  s.flags.endBy = 'horror';
  s.pendingEnding = resolveEnding(game);
}
export const endNight = (how) => (ctx) => { finish(ctx.game, how); };

// What the next run gets to know about this one. The browser keeps it (ui/khan/recall.js), and it never goes anywhere else. `out` is what the last night gave back (act4.js).
export function summary(game) {
  const s = game.state; const H = hor(game); const o = H.out || {}; const real = o.mine || null; const let_ = o.open ? String(o.open).replace(/^x-/, '') : null;
  return { by: dealOf(game).by, how: s.flags.horrorEnd, real, let: let_ && PEOPLE.includes(let_) ? let_ : null, sentReal: !!(real && o.sent?.includes(real)), given: H.given.slice(), broke: H.broke || 0, truth: !!H.truth, milk: { n: H.milk.n, of: H.milk.of }, nights: [...dealOf(game).n, ...(H.days || []).filter((id) => !/^e\d/.test(id))] };
}
// Under the ending: whose run it was, and how much of all this they've seen. mem: recall.js
export function endNote(game, mem) {
  if (!game.state.flags.horrorEnd || !mem) return null; const { by } = dealOf(game); const k = ALL.filter((id) => mem.seen?.[id]).length;
  return `${by ? `This one was ${GOD[by]}’s. ` : ''}You’ve seen ${k} of ${ALL.length} nights.`;
}

// The save for people who only want the horror starts with a few pages for the player (horror/intro.js). The flag is the page.
// They can be read again in LOG. They're marked there, because the horror reads the log too, and they aren't something that Khan did.
const PAGES = 6;
async function intro(game, io) {
  const s = game.state; const f = s.flags;
  while (f.horrorOnly) {
    const page = eventById(game, `khan.hor.i${f.horrorOnly}`); const seq = s.backlogSeq || 0;
    await playEvent(game, io, page);
    for (const l of s.log) if (l.ref > seq) { l.page = true; l.text = page.title; }
    if (f.horrorOnly === PAGES) delete f.horrorOnly; else f.horrorOnly += 1;
    await io.checkpoint();
  }
}

// One night. path.turnMode hands the whole turn over to this.
export async function horrorTurn(game, io, { skipTurn }) {
  const s = game.state;
  const H = hor(game);
  if (s.time.phase === 'program') { s.time.phase = 'post'; s.career.status = 'solo'; }
  s.career.hailTag = 'The Church';
  s.career.entries = [];
  s.invites = [];
  s.queue = [];
  s.injury = null;
  const n = H.night + 1;
  while (s.absTurn < H.at[n - 1]) {
    skipTurn(game);
    s.m.heresy = 100;
    // The world went on without her: her rival got there by herself.
    const f = s.flags;
    if (f.oath && !f.oathLost && f.oathRank === 1) { f.endBy = 'vessel'; s.pendingEnding = resolveEnding(game); return; }
  }
  s.time.step = 'hub';
  if (!H.deal) { const T = kh(game).test || {}; H.deal = T.classic ? CLASSIC : dealOut({ at: H.at, rand: dice(game, 'deal'), mem: T.mem || (await io.fx?.('recall', { wait: true })) || null, who: (id) => game.name(id), by: T.by }); }
  await io.checkpoint();
  if (n === 1) await intro(game, io);
  const seen = (id) => io.fx?.('recall', { run: H.run, night: id, wait: true });
  for (const id of before(H, n)) { await playEvent(game, io, eventById(game, `khan.hor.${id}`)); H.days.push(id); await io.checkpoint(); if (!/^e\d/.test(id)) await seen(id); }
  const card = cardAt(game, n); const ev = eventById(game, `khan.hor.${card}`);
  await playEvent(game, io, { ...ev, title: titleOf(n), sub: ev.sub || (countdown(n) ? '' : '{date}'), tint: TINT[H.deal.by] });
  H.night = n;
  if (!s.pendingEnding && n >= NIGHTS) finish(game, 'offerance');
  await seen(card); if (s.flags.horrorEnd) await io.fx?.('recall', { run: H.run, end: summary(game), wait: true });
}
