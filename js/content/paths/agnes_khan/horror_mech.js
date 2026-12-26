// The horror (docs/khan/PLAN.md 5, 7, 53, 60, 84, HORROR2.md and HORROR3.md): what happens at Heresy 100.
// Fifteen nights, each one a turn of its own (path.turnMode). The weeks between them go by without her, the
// world keeps racing, and it always ends in Late December 2005.
//
//   Act 1, nights 1–4     the tapes: how to tell a real person from a copy, and who recorded them
//   Act 2, nights 5–11    the empty academy: the hub, with nobody in it, and then with somebody else at it
//   Act 3, nights 12–15   the offerings, the village, and the door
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

export const NIGHTS = 15;
// The horror had ten nights at first, and then fourteen (both until Dec 23 2026): where a save from the
// middle of one of those goes on, by how many nights it's had.
const OLD_NIGHTS = { 10: [0, 1, 2, 4, 5, 6, 10, 12, 13, 14], 14: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14] };
export const PEOPLE = ['luft', 'zange', 'flight', 'flora', 'caviar', 'reddesire'];
const NEAR = 55; // bond: from here on she'd come looking for you

// Nights 1 to 11 are spread over the time that's left. The last four are the same half-month.
const LAST = NIGHTS - 4;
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
// Someone whose voice she'd know, for the ones who aren't real. `not`: leave these out.
export function copyOf(game, not = []) {
  const s = game.state;
  return ['flora', 'luft', 'flight', 'caviar', 'reddesire'].find((id) => s.bonds[id]?.met && !not.includes(id)) || 'flora';
}
export const nightOf = (game) => hor(game).night + 1;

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
// How many questions she gets at the door, for the three of them together: whoever's out there answers it. Having no
// label maker costs one, and so does having hardly any strength left. Telling the counselor the truth is worth one.
export const asks = (game) => { const H = hor(game); const w = weak(game); return Math.min(7, Math.max(w ? 2 : 3, 3 + Math.min(2, H.eye) + (H.answered ? 1 : 0) + ((H.quiz || 0) >= 5 ? 1 : 0) - (H.given.includes('labels') ? 1 : 0) + (honest(game) ? 1 : 0) - (w ? 1 : 0))); };
// She drinks the milk herself, asleep. Without it there isn't much left of her by the end.
export const weak = (game) => { const M = hor(game).milk; return M.of >= 4 && M.n * 2 < M.of; };
export const honest = (game) => (hor(game).form || 0) >= 3;

// What comes before night `n`, in order: a normal day or a strange place, and then the evening. The last normal
// day needs a friend on the table.
// A save from before race day was moved still has it before the eleventh.
const BEFORE = { 4: ['d1'], 6: ['late'], 7: ['form'], 8: ['bend'], 9: ['d2', 'milk'], 11: ['late'], 12: ['d4'], 13: ['big'] };
// How many of their rules she's broken on her walks (ui/khan/rule.js). On the last night the light starts that much further in.
export const rulesBroken = (c, res) => { const H = hor(c.game); H.broke = Math.min(6, (H.broke || 0) + (res?.broke || 0)); };
function before(H, n) {
  const had = H.days || (H.days = []);
  return [...(BEFORE[n] || []), (n === 14 || n === 15) && H.given.some((x) => PEOPLE.includes(x)) ? 'd3' : null, n >= 4 && n < NIGHTS ? `e${n}` : null].filter((id) => id && !had.includes(id));
}

function finish(game, how) {
  const s = game.state;
  s.flags.horrorEnd = how;
  s.flags.endBy = 'horror';
  s.pendingEnding = resolveEnding(game);
}
export const endNight = (how) => (ctx) => { finish(ctx.game, how); };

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
  await io.checkpoint();
  for (const id of before(H, n)) { await playEvent(game, io, eventById(game, `khan.hor.${id}`)); H.days.push(id); await io.checkpoint(); }
  await playEvent(game, io, eventById(game, `khan.hor.n${n}`));
  H.night = n;
  if (s.pendingEnding) return;
  if (n >= NIGHTS) finish(game, 'offerance');
}
