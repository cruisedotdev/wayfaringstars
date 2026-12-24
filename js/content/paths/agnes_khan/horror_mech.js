// The horror (docs/khan/PLAN.md 5, 7, 53, 60, 84, and docs/khan/HORROR2.md): what happens at Heresy 100.
// Fourteen nights, each one a turn of its own (path.turnMode). The weeks between them go by without her, the
// world keeps racing, and it always ends in Late December 2005.
//
//   Act 1, nights 1–4     the tapes: how to tell a real person from a copy, and who recorded them
//   Act 2, nights 5–10    the empty academy: the hub, with nobody in it, and then with somebody else at it
//   Act 3, nights 11–14   the offerings, the village, and the door
//
// What the player does is kept in kh.hor: `eye` (people read right), `given` (what went on the table), `quiz`
// (tape questions right), `caught` (on the way to the church), `truth` (she kept looking on the thirteenth
// night), `rec` (the mouse, from the ninth night to the tenth). They decide the last night.
import { playEvent } from '../../../engine/scenes.js';
import { eventById } from '../../../engine/events.js';
import { resolveEnding } from '../../../engine/progression.js';
import { DEADLINE, kh, partnerOf } from './mech.js';

export const NIGHTS = 14;
// The horror had ten nights at first (until Dec 23 2026): where a save from the middle of it goes on.
const OLD_NIGHTS = [0, 1, 2, 4, 5, 6, 10, 11, 12, 13];
export const PEOPLE = ['luft', 'zange', 'flight', 'flora', 'caviar', 'reddesire'];
const NEAR = 55; // bond: from here on she'd come looking for you

// Nights 1 to 10 are spread over the time that's left. The last four are the same half-month.
const spread = (from, done = 0) => Array.from({ length: NIGHTS }, (_, i) => (i >= 10 ? DEADLINE : i <= done ? from : from + Math.round(((DEADLINE - from) * (i - done)) / Math.max(1, 10 - done))));

export function hor(game) {
  const k = kh(game);
  if (!k.hor) {
    const s = game.state;
    const from = Math.min(s.absTurn, DEADLINE);
    k.hor = {
      night: 0, eye: 0, given: [], truth: false, visited: null, answered: false, both: null, quiz: 0, caught: 0, rec: null,
      at: spread(from),
    };
  }
  if (k.hor.at.length !== NIGHTS) {
    k.hor.night = OLD_NIGHTS[k.hor.night] ?? k.hor.night;
    k.hor.at = spread(Math.min(game.state.absTurn, DEADLINE), k.hor.night);
  }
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
  labels: { label: 'Your label maker', sub: '' },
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
// How many questions she gets at the door. Being caught costs one, however often it happened.
export const asks = (game) => { const H = hor(game); return Math.max(1, 2 + Math.min(3, H.eye) + (H.answered ? 1 : 0) + ((H.quiz || 0) >= 5 ? 1 : 0) - (H.caught ? 1 : 0)); };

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
  await playEvent(game, io, eventById(game, `khan.hor.n${n}`));
  H.night = n;
  if (s.pendingEnding) return;
  if (n >= NIGHTS) finish(game, 'offerance');
}
