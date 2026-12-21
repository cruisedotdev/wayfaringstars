// Zugzwang König: the Institute's knights, as lore (docs/konig/PLAN.md §5, 130). The house's school
// has three tiers: the knights (the house's recognized runners, named), the squires (200 at full
// strength) and the aspirants (a little over a thousand). Running it (the INSTITUTE window, the day
// action, the regime, the knights' league, trials, a squire put up for a G1, Beloved of the Institute)
// was cut after the round-three playtest and lives in archive/konig-institute/. What stays is the
// roster the war and the scenes use.
//
// API (features/war_council.js, duels.js, crises.js): ensureInstitute, activeKnights, knightsAt,
// sendToFront, knightFalls, returnFromFront, sendSquires. State: s.kp.institute { knights, squires,
// aspirants, squiresFront } (old saves carry the cut window's fields too; nothing reads them).
import { SeededRNG } from '../../../../engine/rng.js';
import { slug } from '../../../../engine/util.js';

// ── the roster ──
// The named knights from the world sim (content.knights, cast.js KNIGHTS), plus five more of the
// house's knights who don't race in the world's news.
// `house`: the house she came up from (the house that grieves if she falls; 'konig' = the Institute's own).
const ROSTER = {
  'Nachtkaiserin': { house: 'beowulf', years: 3, since: 1996 },
  'Fürstin der Klingen': { house: 'konig', years: 4, since: 1997 },
  'Die Fürstin im Nebel': { house: 'muller', years: 5, since: 1998 },
  'Dornenfürstin': { house: 'konig', years: 4, since: 1998 },
  'Königin im Endspiel': { house: 'asche', years: 6, since: 1999 },
  'Aschenkönigin': { house: 'geriat', years: 3, since: 1995 },
  'Silberfürstin': { house: 'fritz', years: 5, since: 1999 },
  'Rabenherrin': { house: 'geriat', years: 2, since: 1994 },
  'Hannah Schulz': { house: 'schulz', years: 7, since: 2001 },
};
const EXTRA_KNIGHTS = [
  { name: 'Kronwächterin', talent: 710, style: 'front', house: 'beowulf', years: 4, since: 1998 },
  { name: 'Eisgräfin', talent: 700, style: 'stalker', house: 'auzmuerzer', years: 5, since: 2000 },
  { name: 'Herzogin im Schnee', talent: 690, style: 'closer', house: 'konig', years: 2, since: 1995 },
  { name: 'Morgenfürstin', talent: 670, style: 'front', house: 'linder', years: 6, since: 2000 },
  { name: 'Wolfsgräfin', talent: 660, style: 'deep', house: 'konig', years: 3, since: 1997 },
];
const STYLES = ['front', 'stalker', 'closer', 'deep'];
const FULL_SQUIRES = 200;

const kp = (s) => (s.kp ||= { goals: [], last: {}, touch: {} });
const rngFor = (game, key) => new SeededRNG(`inst-${key}-${game.state.seed}-${game.state.absTurn}`);
const byRating = (a, b) => b.rating - a.rating;

export function ensureInstitute(game) {
  const s = game.state;
  const k = kp(s);
  if (k.institute) return k.institute;
  const rng = new SeededRNG(`inst-init-${s.seed}`);
  const world = (game.content.knights || []).map((x) => ({ ...x, ...(ROSTER[x.name] || {}) }));
  const knights = [...world, ...EXTRA_KNIGHTS].map((x) => ({
    id: slug(x.name), name: x.name, rating: Math.round((x.talent || 680) - 10 + rng.int(-8, 8)), style: x.style || rng.pick(STYLES),
    house: x.house || 'konig', since: x.since || 2000, status: 'active',
  }));
  return (k.institute = { v: 2, knights, squires: FULL_SQUIRES, aspirants: 1060 });
}

// The knights she can use: status 'active', best first.
export function activeKnights(game) {
  return ensureInstitute(game).knights.filter((x) => x.status === 'active').sort(byRating);
}
export function knightsAt(game, status) {
  return ensureInstitute(game).knights.filter((x) => x.status === status);
}
// Send n knights to the front: the best active ones (the house sends its best). → the knights sent.
// They leave the world's races until returnFromFront.
export function sendToFront(game, n = 1) {
  const sent = activeKnights(game).slice(0, Math.max(0, n));
  for (const x of sent) { x.status = 'front'; x.frontAt = game.state.absTurn; worldNpc(game, x, 'front'); }
  return sent;
}
// Send squires (a count) with them. → how many went. They come back with returnFromFront.
export function sendSquires(game, n) {
  const inst = ensureInstitute(game);
  const k = Math.max(0, Math.min(inst.squires, Math.round(n)));
  inst.squires -= k;
  inst.squiresFront = (inst.squiresFront || 0) + k;
  return k;
}
// One of the knights at the front falls (or, with none there, null). Marks her 'fallen' and says so.
// `why`: where or how, as a phrase ("at Strasbourg", "on the Saar"). → the knight ({ name, house, … }).
export function knightFalls(game, why = 'at the front') {
  const at = knightsAt(game, 'front');
  if (!at.length) return null;
  const x = rngFor(game, `fall-${at.length}`).pick(at);
  x.status = 'fallen';
  x.fellAt = game.state.absTurn;
  x.fellYear = game.state.time.year;
  x.why = why;
  worldNpc(game, x, 'gone');
  game.notice(`${x.name}, knight of the house, has fallen ${why}.`, 'bad');
  return x;
}
// The war's over (or she calls them home): everyone at the front comes back. → the knights.
export function returnFromFront(game) {
  const inst = ensureInstitute(game);
  const back = inst.knights.filter((x) => x.status === 'front');
  for (const x of back) { x.status = 'active'; delete x.frontAt; worldNpc(game, x, 'back'); }
  if (inst.squiresFront) { inst.squires = Math.min(FULL_SQUIRES, inst.squires + inst.squiresFront); inst.squiresFront = 0; }
  return back;
}

// Keep the world sim in step: a knight at the front or dead doesn't race in the news.
function worldNpc(game, x, what) {
  const w = game.state.world;
  if (!w?.npcs) return;
  const npc = Object.values(w.npcs).find((n) => n.knight && n.n === x.name);
  if (!npc) return;
  if (what === 'front') npc.out = 9999;
  else if (what === 'back') delete npc.out;
  else npc.ret = true;
}

export default {
  // Kept so old saves that earned it still show it (it isn't earned any more).
  traitDefs: {
    k_beloved: { name: 'Beloved of the Institute', kind: 'gift', desc: 'The squires come out for you.' },
  },
};
