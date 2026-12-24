// What the dreams can ask about the day (dreams.js and dreams/*.js). Conditions for `when`, and the
// name of the girl she's pushing. The counters are compared with a snapshot taken at the start of the
// turn (snapshot, dreams.js hooks), kept in state.kh.dr.
import { between, kh, oathOf, target } from '../mech.js';

const is = (fn) => ({ fn: (ctx) => !!fn(ctx.game, ctx.game.state) });
const COUNTED = ['cruelties', 'eejeeObeyed', 'eejeeIgnored', 'church_pray', 'church_work', 'church_offer', 'church_preach', 'heard'];
export function snapshot(game) {
  const f = game.state.flags;
  const k = kh(game);
  if (game.state.evening?.action === 'call') k.called = game.state.absTurn;
  k.dr = Object.fromEntries(COUNTED.map((x) => [x, f[x] || 0]));
}
// Has this counter gone up since the morning?
const today = (key) => is((g, s) => (s.flags[key] || 0) > (kh(g).dr?.[key] ?? s.flags[key] ?? 0));

// The girl she's pushing now, or has sworn, or pushed last.
const lastOne = (g) => target(g) || oathOf(g) || (g.bond('sunrise').met ? 'sunrise' : g.bond('rosebud').met ? 'rosebud' : null);
const NAMES = { luft: 'Lüft', flight: 'Flight', flora: 'Flora', caviar: 'Caviar', rosebud: 'Rosebud', sunrise: 'Sunrise' };
export const nameOf = (g) => NAMES[lastOne(g)] || 'her';
// A line with {her} in it: the name of the girl she's pushing.
export const H = (text) => (ctx) => [text.replaceAll('{her}', nameOf(ctx.game))];

const pushes = (g, s) => { const r = s.kh?.push?.[target(g)]; return r ? { r, hit: Object.values(r.used).some((l) => l.includes(s.absTurn)) } : null; };
// From the steppe it's all letters and the telephone, unless it's Lüft and they're together (she came along).
const byPost = (g, s) => s.time.phase === 'post' && s.flags.kHome === 'steppe' && !(oathOf(g) === 'luft' && (g.bond('luft').rstage ?? 0) >= 3);
export const BY_POST = is(byPost);
export const NEAR_HER = { not: BY_POST };
// Pushed her today, face to face.
export const pushedToday = is((g, s) => !byPost(g, s) && pushes(g, s)?.hit);
export const letHerRest = is((g, s) => { const p = pushes(g, s); return p && !p.hit && p.r.last === s.absTurn; });
export const cruelToday = today('cruelties');
export const obeyedToday = today('eejeeObeyed');
export const ignoredToday = today('eejeeIgnored');
export const prayedToday = today('church_pray');
export const workedToday = today('church_work');
export const offeredToday = today('church_offer');
export const preachedToday = today('church_preach');
export const heardToday = today('heard');
// On the steppe the call goes to Tokyo.
export const calledHome = is((g, s) => s.evening?.action === 'call' && s.flags.kHome !== 'steppe');
// She hasn't rung home in this many turns.
export const noCallFor = (n) => is((g, s) => s.evening?.action !== 'call' && s.absTurn - (s.kh?.called ?? 0) >= n);
export const sawTonight = (id) => is((g, s) => ['visit', 'invite', 'date'].includes(s.evening?.action) && s.evening.id === id);
export const wonToday = { lastRace: { won: true, recent: 0 } };
export const lostToday = { lastRace: { placeGte: 4, recent: 0 } };
export const lastToday = is((g, s) => { const r = s.career.races.at(-1); return r && r.abs === s.absTurn && r.field > 5 && r.place >= r.field - 1; });
export const vigilLately = is((g, s) => (s.kh?.vigils || []).some((t) => s.absTurn - t <= 2));
export const hasRival = is((g) => !!target(g));
export const hating = (n) => is((g) => { const id = target(g); return id && g.bond(id).rivalry >= n; });
export const straining = (n) => is((g, s) => { const id = target(g); return id && (s.kh?.push?.[id]?.strain ?? 0) >= n; });
// She won, or came second or worse, in the last fortnight.
export const sheWon = is((g, s) => (s.lastCastResults || []).some((r) => r.id === target(g) && r.place === 1));
export const sheLost = is((g, s) => (s.lastCastResults || []).some((r) => r.id === target(g) && r.place > 3));

export const SWORN = { all: [{ flag: 'oath' }, { notFlag: 'oathLost' }] };
export const OATH = (id) => ({ flag: 'oath', eq: id });
export const IN_LOVE = { any: [{ rstage: 'luft', gte: 3 }, { rstage: 'zange', gte: 3 }] };
export const WITH = (id) => ({ rstage: id, gte: 3 });
// She swore Lüft, and they're together.
export const BOTH = { all: [OATH('luft'), WITH('luft')] };
export const ALONE = { not: IN_LOVE };
export const FALLING = { all: [ALONE, { any: [{ rstage: 'luft', gte: 2 }, { rstage: 'zange', gte: 2 }] }] };
export const HERESY = (n) => ({ meter: 'heresy', gte: n });
export const WINTER = { month: { in: [12, 1, 2] } };
export const SUMMER = { month: { in: [7, 8] } };
export const RAINS = { month: { eq: 6 } };
export const YEAR = (y) => ({ calYear: { gte: y } });
export const REFUSED = { flag: 'prophecyRefused' };
export const NOT_COLD = { notFlag: 'prophecyRefused' };
// Darley never comes again once she's been refused: a line with all three of them, and the same one with two.
export const three = (all, two) => ({ if: NOT_COLD, then: [].concat(all), else: [].concat(two) });
export const TRACEN = { all: [{ phase: 'program' }, { notFlag: 'expelled' }] };
// Still sharing 214 with Lüft, and Lüft still lets her (and she isn't in the infirmary, fall 2003).
export const ROOM214 = { all: [TRACEN, { met: 'luft' }, { notFlag: 'dormD' }, { notFlag: 'luftShutOut' }, { not: { all: [{ flag: 'luftHurt' }, between([2003, 16], [2003, 22])] } }] };
export const STEPPE = { all: [{ phase: 'post' }, { flag: 'kHome', eq: 'steppe' }] };
// Lüft's asleep in the same room: 214, the same room as alumnae, or the ger.
export const BY_LUFT = { any: [
  ROOM214,
  { all: [{ phase: 'post' }, { flag: 'kHome', eq: 'follow' }, { met: 'luft' }, { notFlag: 'dormD' }, { notFlag: 'luftShutOut' }] },
  { all: [STEPPE, WITH('luft')] },
] };
// The girl she's with is asleep in the same room. (Zange keeps her bed in Dormitory D if Khan's expelled out of it.)
export const BESIDE = { any: [{ all: [WITH('luft'), BY_LUFT] }, { all: [WITH('zange'), { not: { all: [{ flag: 'expelled' }, { flag: 'dormD' }] } }] }] };
