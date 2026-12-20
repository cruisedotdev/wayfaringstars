// Zugzwang König, round three (docs/konig/PLAN.md §5, 130, 134, 140, 144): the Institute, the house's
// school, as something she runs. The three tiers: the knights (the house's recognized runners, named,
// each with a rating and a status), the squires (200 at full strength) and the aspirants (a little over a
// thousand). Zwischenzug is the headmistress; while König is in Japan she runs it for her, by letter.
//
//   THE INSTITUTE window (KÖNIGSSTÄTTEN box): the knights, the yard, the regime (set from the window,
//     free), the knights' league table and the last results.
//   The Institute (day action, costs the day): hold trials (aspirants to squires), put a squire up for a
//     G1 (the codex: a squire who wins a G1 is a knight, and the Head of Estate gives the spurs; luft.js
//     konig.luft.knight), or spend the day with the knights, the squires or the aspirants (toward Beloved
//     of the Institute). During the Program (2002–04) it's all by letter through Zwischenzug, and a day
//     by letter counts half toward Beloved; from 2005 (or the recall) she's there.
//   The knights' league: a round every month from March to November (Late half), six teams; results in
//     THIS MORNING, the table in the window, the season settled in December. Good rounds: Honor and
//     Beowulf up. Bad ones: down, and Pressure. Suspended at war (European racing stops); a season
//     the war cut short (under five rounds) isn't judged.
//   The regime: steady / hard drill / race the league / go easy. Ratings, injuries, league form, the
//     yard's mood, and Beowulf (likes it hard) against Schulz (likes the staff and girls treated decently).
//   Knights retire at the end of their last season; the house has to keep making new ones.
//
// API for the war (features/war_council.js and others): ensureInstitute, activeKnights, sendToFront,
// knightFalls, returnFromFront, knightsAt, sendSquires. State: s.kp.institute (see ensureInstitute).
// Flags: beloved (Beloved of the Institute; the squires come out for her in scenes), instSpurs (the
// last knight she gave the spurs to, by name).
import { SeededRNG } from '../../../../engine/rng.js';
import { slug } from '../../../../engine/util.js';
import * as C from '../committee.js';

// ── the roster ──
// The named knights from the world sim (content.knights, cast.js KNIGHTS), plus five more of the
// house's knights who don't race in the world's news. `years`: seasons left before she retires.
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
// The squires worth watching come from this list (house = where she came from; 'intake' = from abroad).
const SQUIRE_NAMES = [
  ['Greta Vogt', 'muller'], ['Ida Brandt', 'fritz'], ['Liesel Hartmann', 'asche'], ['Marlene Koch', 'schulz'],
  ['Ottilie Wendt', 'auzmuerzer'], ['Frieda Lorenz', 'geriat'], ['Johanna Keller', 'beowulf'], ['Romy Seidel', 'linder'],
  ['Saoirse Byrne', 'intake', 'Kildare'], ['Chiara Bellandi', 'intake', 'Milan'], ['Elin Sandvik', 'intake', 'Bergen'],
  ['Agata Nowak', 'intake', 'Kraków'], ['Zuzana Holub', 'intake', 'Brno'], ['Margaux Vidal', 'intake', 'Lyon'],
  ['Anni Kraus', 'muller'], ['Thea Brenner', 'beowulf'], ['Mina Albrecht', 'fritz'], ['Lotte Engel', 'geriat'],
  ['Paula Ritter', 'asche'], ['Hanne Wolff', 'schulz'], ['Clara Busch', 'linder'], ['Wilma Haas', 'auzmuerzer'],
];
const STYLES = ['front', 'stalker', 'closer', 'deep'];
const STYLE_WORD = { front: 'front runner', stalker: 'stalker', closer: 'closer', deep: 'deep closer' };

// The knights' league: six houses' teams. Strengths rise 8 a year (everyone else gets better too).
export const TEAMS = [
  { id: 'konig', name: 'Königsstätten' },
  { id: 'chantilly', name: 'Chantilly', base: 790 },
  { id: 'newmarket', name: 'Newmarket', base: 785 },
  { id: 'curragh', name: 'The Curragh', base: 770 },
  { id: 'sansiro', name: 'San Siro', base: 760 },
  { id: 'hoppegarten', name: 'Hoppegarten', base: 745 },
];
const POINTS = [10, 7, 5, 3, 2, 1];
const VENUES = ['Baden-Baden', 'Munich-Riem', 'Hoppegarten', 'Cologne', 'Newmarket', 'the Curragh', 'San Siro', 'Chantilly', 'the Galopprennbahn'];
// Rounds: the Late half of March to November (turns 5, 7 … 21): nine a season.
const ROUND_TURNS = [5, 7, 9, 11, 13, 15, 17, 19, 21];

// The regime (set from the window, free). Monthly: rating change, injury chance per knight, league
// form, the yard's mood, squires washing out; Beowulf likes it hard, Schulz doesn't (every other month).
export const REGIMES = {
  steady: { label: 'The usual week', desc: 'Knights improve a little.', rate: 1, hurt: 0.02, form: 0, mood: 0, wash: 1 },
  drill: { label: 'Hard drill', desc: 'Worse league form. Unhappy yard.', rate: 3, hurt: 0.06, form: -15, mood: -3, wash: 3, houses: { beowulf: 1, schulz: -1 } },
  season: { label: 'Race the league', desc: 'Best league form.', rate: 0, hurt: 0.04, form: 20, mood: -1, wash: 1 },
  light: { label: 'Go easy', desc: 'Worse league form. Happy yard.', rate: -1, hurt: 0, form: -10, mood: 4, wash: 0, houses: { beowulf: -1, schulz: 1 } },
};

const FULL_SQUIRES = 200;
const BELOVED_DAYS = 8;      // days with them (letters count half), at least 2 with each tier
const TRIALS_GAP = 6;        // turns between trials
const PUT_UP_GAP = 4;        // turns between squires put up for a G1
const MAX_KNIGHTS = 18;

const kp = (s) => (s.kp ||= { goals: [], last: {}, touch: {} });
const rngFor = (game, key) => new SeededRNG(`inst-${key}-${game.state.seed}-${game.state.absTurn}`);
const home = (game) => game.state.time.phase === 'post';
const HOUSE_SHORT = (id) => (id === 'konig' ? 'the Institute' : id === 'intake' ? 'abroad' : C.HOUSE_BY_ID[id]?.short || id);

// ── state ──
//   s.kp.institute = {
//     knights: [{ id, name, rating, pot, style, house, since, years, status: 'active' | 'front' | 'hurt'
//                 | 'fallen' | 'retired', until?, form: [places], pts, wins, fellAt?, why? }],
//     squires, aspirants, mood, regime, regimeSince,
//     yard: [{ id, name, house, from?, rating }]   the squires worth watching (put one up for a G1)
//     league: { year, table: { team: pts }, round, last: [{ year, round, venue, place, top, teams }], champs: [] },
//     days: { knights, squires, aspirants }, lastDay, trialsAt, putUp: { id, name, house, race, at }?, putUpAt,
//     made: [{ name, year }]   the squires who won their spurs
//   }
export function ensureInstitute(game) {
  const s = game.state;
  const k = kp(s);
  if (k.institute) return k.institute;
  const rng = new SeededRNG(`inst-init-${s.seed}`);
  const world = (game.content.knights || []).map((x) => ({ ...x, ...(ROSTER[x.name] || {}) }));
  const list = [...world, ...EXTRA_KNIGHTS];
  const knights = list.map((x) => {
    const rating = Math.round((x.talent || 680) - 10 + rng.int(-8, 8));
    return {
      id: slug(x.name), name: x.name, rating, pot: rating + 30 + rng.int(0, 20), style: x.style || rng.pick(STYLES),
      house: x.house || 'konig', since: x.since || 2000, years: x.years ?? rng.int(2, 6), status: 'active', form: [], pts: 0, wins: 0,
    };
  });
  const inst = (k.institute = {
    v: 1, knights, squires: FULL_SQUIRES, aspirants: 1060, mood: 60, regime: 'steady', regimeSince: s.absTurn,
    yard: [], used: [], league: { year: s.time.year, table: freshTable(), round: 0, last: [], champs: [] },
    days: { knights: 0, squires: 0, aspirants: 0 }, lastDay: null, trialsAt: null, putUp: null, putUpAt: null, made: [],
  });
  refillYard(game, inst, 3, 0);
  return inst;
}
const freshTable = () => Object.fromEntries(TEAMS.map((t) => [t.id, 0]));
const byRating = (a, b) => b.rating - a.rating;

// The knights she can use: status 'active', best first.
export function activeKnights(game) {
  return ensureInstitute(game).knights.filter((x) => x.status === 'active').sort(byRating);
}
export function knightsAt(game, status) {
  return ensureInstitute(game).knights.filter((x) => x.status === status);
}
// Send n knights to the front: the best active ones (the house sends its best). → the knights sent.
// They leave the league and the world's races until returnFromFront.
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

// ── the yard ──
function refillYard(game, inst, n, quality) {
  const rng = rngFor(game, `yard-${inst.used.length}`);
  const taken = new Set([...inst.used, ...inst.yard.map((y) => y.name)]);
  const free = SQUIRE_NAMES.filter(([nm]) => !taken.has(nm));
  const pool = rng.shuffle(free);
  // Intakes from abroad only when she took the fastest (quality > 0); otherwise the houses' girls.
  const pick = quality > 0 ? pool : pool.filter(([, h]) => h !== 'intake').concat(pool.filter(([, h]) => h === 'intake'));
  while (inst.yard.length < n && pick.length) {
    const [name, house, from] = pick.shift();
    inst.yard.push({ id: slug(name), name, house, from: from || null, rating: 630 + quality + rng.int(0, 50) + (house === 'intake' ? 15 : 0) });
  }
}

// ── the team, the league ──
function teamStrength(game, inst) {
  const top = inst.knights.filter((x) => x.status === 'active').sort(byRating).slice(0, 4);
  // Short of four, the empty places are run by squires.
  const vals = top.map((x) => x.rating);
  while (vals.length < 4) vals.push(620);
  const mean = vals.reduce((a, v) => a + v, 0) / 4;
  return mean + (REGIMES[inst.regime]?.form || 0) + (inst.mood - 60) / 4;
}
function rivalStrength(game, t) {
  return t.base + 8 * (game.state.time.year - 2002);
}

function leagueRound(game, inst, notes, eff) {
  const s = game.state;
  const L = inst.league;
  const rng = rngFor(game, 'league');
  L.round += 1;
  const venue = VENUES[(L.round - 1 + s.time.year) % VENUES.length];
  const teams = TEAMS;
  const scored = teams.map((t) => ({ id: t.id, name: t.name, v: (t.id === 'konig' ? teamStrength(game, inst) : rivalStrength(game, t)) + rng.normal(0, 22) }))
    .sort((a, b) => b.v - a.v);
  scored.forEach((t, i) => { L.table[t.id] = (L.table[t.id] || 0) + POINTS[i]; });
  const place = scored.findIndex((t) => t.id === 'konig') + 1;
  // Each active knight's place in the round's feature race (field of 12).
  let top = null;
  const mine = inst.knights.filter((x) => x.status === 'active');
  const field = mine.map((x) => ({ x, v: x.rating + (REGIMES[inst.regime]?.form || 0) + rng.normal(0, 30) }));
  const others = Array.from({ length: Math.max(0, 12 - Math.min(5, field.length)) }, () => ({ v: (rivalStrength(game, rng.pick(TEAMS.slice(1))) + rng.normal(0, 30)) }));
  const run = [...field.sort((a, b) => b.v - a.v).slice(0, 5), ...others].sort((a, b) => b.v - a.v);
  run.forEach((r, i) => {
    if (!r.x) return;
    r.x.form = [...r.x.form, i + 1].slice(-5);
    if (i === 0) { r.x.wins += 1; top = r.x; }
    r.x.pts += POINTS[Math.min(5, i)] || 0;
  });
  L.last = [{ year: s.time.year, round: L.round, venue, place, top: top?.name || null, teams: scored.length }, ...L.last].slice(0, 6);
  const head = `KNIGHTS’ LEAGUE · Round ${L.round}, ${venue}: ${ordinalOf(place)} of ${scored.length}.${top ? ` Feature: ${top.name}.` : ''}`;
  if (place === 1) { add(eff, 'honor', 1); add(eff, C.meterOf('beowulf'), 1); notes.push(`${head} Honor +1, Beowulf +1.`); }
  else if (place >= scored.length - 1) { add(eff, 'honor', -1); add(eff, C.meterOf('beowulf'), -1); add(eff, 'pressure', 1); notes.push(`${head} Honor −1, Beowulf −1, Pressure +1.`); }
  else notes.push(head);
}

function seasonEnd(game, inst, eff) {
  const s = game.state;
  const L = inst.league;
  // A season the war cut short isn't judged.
  if (L.round < 5) return;
  const table = Object.entries(L.table).sort((a, b) => b[1] - a[1]);
  const place = table.findIndex(([id]) => id === 'konig') + 1;
  const n = table.length;
  if (place === 1) {
    L.champs.push(s.time.year);
    add(eff, 'honor', 3); add(eff, C.meterOf('beowulf'), 3); add(eff, C.meterOf('geriat'), 2); add(eff, 'pressure', -3);
    game.notice(`The knights win the league for ${s.time.year}. Honor +3, Beowulf +3, Geriat +2, Pressure −3.`, 'good');
  } else if (place > Math.ceil(n / 2)) {
    add(eff, 'honor', -3); add(eff, C.meterOf('beowulf'), -2); add(eff, 'pressure', 3);
    game.notice(`The knights finish ${ordinalOf(place)} in the ${s.time.year} league. Honor −3, Beowulf −2, Pressure +3.`, 'bad');
  } else game.notice(`The knights finish ${ordinalOf(place)} in the ${s.time.year} league.`, 'info');
  L.prev = { year: s.time.year, place, table };
}

// Year end (Late December): retirements, the new season.
function newSeason(game, inst) {
  const s = game.state;
  for (const x of inst.knights) {
    if (x.status === 'fallen' || x.status === 'retired') continue;
    x.years -= 1;
    x.pts = 0;
    if (x.years <= 0 && x.status !== 'front') {
      x.status = 'retired';
      x.retiredYear = s.time.year;
      worldNpc(game, x, 'gone');
      game.notice(`${x.name} retires. A knight since ${x.since}.`, 'info');
    }
  }
  inst.league = { year: s.time.year + 1, table: freshTable(), round: 0, last: inst.league.last, champs: inst.league.champs, prev: inst.league.prev };
}

const add = (eff, k, v) => { (eff.m ||= {})[k] = (eff.m[k] || 0) + v; };
const ordinalOf = (n) => ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth'][n] || `${n}th`;

// ── hooks ──
function turnStart(game) {
  const s = game.state;
  if (s.time.phase === 'pre') return null;
  const inst = ensureInstitute(game);
  const eff = {};
  const notes = [];
  // A squire put up for a G1 runs it.
  if (inst.putUp && s.absTurn >= inst.putUp.at) runPutUp(game, inst, notes);
  // At war European racing stops (PLAN §4, 111), and the league with it.
  if (s.time.turn % 2 === 1 && ROUND_TURNS.includes(s.time.turn)) {
    if (!C.atWar(game)) leagueRound(game, inst, notes, eff);
    else if (!inst.league.off) { inst.league.off = true; notes.push('KNIGHTS’ LEAGUE · Suspended for the war.'); }
  }
  // Hurt knights come back.
  for (const x of inst.knights) if (x.status === 'hurt' && s.absTurn >= (x.until ?? 0)) { x.status = 'active'; delete x.until; }
  if (notes.length) s.turnNotes.push(...notes);
  return Object.keys(eff).length ? eff : null;
}

// Monthly (Early turns): the regime's work, the mood, the squires; Beloved's Honor; December: the season.
function turnEnd(game) {
  const s = game.state;
  if (s.time.phase === 'pre') return null;
  const inst = ensureInstitute(game);
  const eff = {};
  if (s.time.turn % 2 === 0) {
    const R = REGIMES[inst.regime] || REGIMES.steady;
    const rng = rngFor(game, 'month');
    const hurtNotes = [];
    for (const x of inst.knights) {
      if (x.status !== 'active') continue;
      x.rating = Math.max(560, Math.min(x.pot, x.rating + R.rate));
      if (R.hurt && rng.next() < R.hurt) {
        x.status = 'hurt';
        x.until = s.absTurn + rng.int(2, 6);
        hurtNotes.push(x.name);
      }
    }
    if (hurtNotes.length) game.notice(`${hurtNotes.join(' and ')} hurt in training. Out a few weeks.`, 'bad');
    // The yard's mood drifts back toward 55, then the regime moves it.
    inst.mood = Math.max(0, Math.min(100, inst.mood + (inst.mood > 55 ? -1 : inst.mood < 55 ? 1 : 0) + R.mood));
    inst.squires = Math.max(0, inst.squires - R.wash);
    if (R.houses && s.time.turn % 4 === 0) for (const [h, v] of Object.entries(R.houses)) add(eff, C.meterOf(h), v);
    // A thin yard looks bad: under 160 squires, Honor −1 a month.
    if (inst.squires < 160) add(eff, 'honor', -1);
    // September: the new aspirants arrive.
    if (s.time.turn === 16) inst.aspirants += 110;
    // Beloved of the Institute: a little Honor every month.
    if (s.traits.includes('k_beloved')) add(eff, 'honor', 1);
  }
  if (s.time.turn === 23) { seasonEnd(game, inst, eff); newSeason(game, inst); }
  // Earned: enough days with all three tiers.
  if (!s.traits.includes('k_beloved') && belovedReady(inst)) {
    s.queue.push({ id: 'konig.institute.beloved', at: s.absTurn + 1 });
    inst.belovedQueued = true;
  }
  return Object.keys(eff).length ? eff : null;
}
const belovedReady = (inst) => !inst.belovedQueued && ['knights', 'squires', 'aspirants'].every((t) => inst.days[t] >= 2)
  && inst.days.knights + inst.days.squires + inst.days.aspirants >= BELOVED_DAYS && inst.mood >= 50;

// ── a squire up for a G1 ──
function g1For(game) {
  const s = game.state;
  const cal = game.content.calendar;
  const war = C.atWar(game);
  const ok = Object.values(cal.byId).filter((r) => r.grade === 'G1' && r.circuit === 'EU' && !r.generated && r.turn >= s.time.turn + 2 && !(war && C.isFrench(r.id)))
    .sort((a, b) => a.turn - b.turn);
  return ok[0] || null;
}
function putUpChance(game, inst, sq) {
  return Math.max(0.08, Math.min(0.7, (sq.rating - 640) / 180 + (inst.mood - 55) / 400 + (game.state.flags.beloved ? 0.04 : 0)));
}
function runPutUp(game, inst, notes) {
  const s = game.state;
  const p = inst.putUp;
  inst.putUp = null;
  const sq = inst.yard.find((y) => y.id === p.id);
  if (!sq) return;
  const won = rngFor(game, `putup-${p.id}`).next() < p.chance;
  if (won) {
    s.queue.push({ id: 'konig.institute.spurs', at: s.absTurn });
    inst.spursFor = { ...sq, race: p.race };
  } else {
    const place = rngFor(game, `putup-place-${p.id}`).int(2, 9);
    sq.rating = Math.min(sq.rating + 6, 760);
    sq.tries = (sq.tries || 0) + 1;
    notes.push(`${sq.name} runs ${ordinalOf(place) || `${place}th`} in the ${p.race}. No spurs. Her rating +6.`);
  }
}
// The spurs: she's a knight. Off the yard list, onto the roster.
function makeKnight(game, inst, sq) {
  const s = game.state;
  inst.yard = inst.yard.filter((y) => y.id !== sq.id);
  inst.used.push(sq.name);
  inst.squires = Math.max(0, inst.squires - 1);
  inst.knights.push({ id: slug(sq.name), name: sq.name, rating: sq.rating, pot: sq.rating + 60, style: STYLES[(sq.name.length + s.seed) % 4], house: sq.house === 'intake' ? 'konig' : sq.house,
    from: sq.from || null, since: s.time.year, years: 7, status: 'active', form: [], pts: 0, wins: 0, made: true });
  inst.made.push({ name: sq.name, year: s.time.year });
}
// Who the house's knighting pleases: her own house, and its rival not so much; a girl from abroad: Fritz
// likes the papers, Geriat doesn't like the blood.
function spursHouses(sq) {
  if (sq.house === 'intake') return { fritz: 2, geriat: -3 };
  const d = { [sq.house]: 5, beowulf: 1 };
  const rival = C.RIVAL[sq.house];
  if (rival) d[rival] = (d[rival] || 0) - 2;
  return d;
}
const fmtHouses = (d) => Object.entries(d).map(([h, v]) => `${C.HOUSE_BY_ID[h].short} ${v > 0 ? '+' : ''}${v}`).join(', ');

// ── the day action (konig.institute.day) ──
function dayBeats(game) {
  const s = game.state;
  const f = s.flags;
  const inst = ensureInstitute(game);
  const atHome = home(game);
  const choice = [];
  const trialsOk = inst.trialsAt == null || s.absTurn - inst.trialsAt >= TRIALS_GAP;
  const putOk = !inst.putUp && (inst.putUpAt == null || s.absTurn - inst.putUpAt >= PUT_UP_GAP);
  const race = g1For(game);
  const knights = inst.knights.filter((x) => x.status === 'active' || x.status === 'hurt' || x.status === 'front').length;
  const intake = Math.min(inst.aspirants, FULL_SQUIRES - inst.squires);

  // Trials: aspirants to squires, refills the yard list.
  choice.push({
    text: atHome ? 'Hold trials.' : 'Ask your grandmother to hold trials.',
    hint: `Squires +${intake}. Yard mood +2.`,
    req: { fn: () => trialsOk && intake > 0 }, lockText: intake <= 0 ? 'Squires at full strength.' : `Trials again in ${TRIALS_GAP - (s.absTurn - inst.trialsAt)} turn${TRIALS_GAP - (s.absTurn - inst.trialsAt) === 1 ? '' : 's'}.`,
    then: [
      atHome
        ? 'Trials are on the long gallop, in fours, from seven in the morning until the light goes. The aspirants run, and you stand at the rail with Linder and the stopwatch.'
        : 'You write to your grandmother on Sunday night. Her answer comes back by fax on Wednesday, a list of names in her small handwriting, and a question at the bottom.',
      atHome ? null : 'zwischenzug: Who do you want? The fastest, or the houses’ girls? I can’t give you both.',
      { prompt: 'Who do you take?', choice: [
        { text: 'The fastest, wherever they’re from.', hint: `Better squires. Honor +1, Geriat −2, Stress +2${atHome ? ', Energy −10' : ''}.`,
          do: { fn: (ctx) => { trials(ctx.game, 'fast'); }, m: { honor: 1, ...C.H({ geriat: -2 }), stress: 2, ...(atHome ? { energy: -10 } : {}) } },
          then: [atHome
            ? 'You take the fastest, and you don’t look at where they came from. A girl from Kildare cries into her hands at the rail. Hedwig Geriat hears about it before dinner.'
            : 'You fax one word back. Fastest. Your grandmother takes the fastest, and Hedwig Geriat writes to you about it.'] },
        { text: 'The houses’ girls first.', hint: `Two houses +3. Weaker squires. Stress +1${atHome ? ', Energy −10' : ''}.`,
          do: { fn: (ctx) => trials(ctx.game, 'houses'), m: { stress: 1, ...(atHome ? { energy: -10 } : {}) } },
          then: [atHome
            ? 'You take the houses’ girls first and fill the rest with the fastest of what’s left. Two of the heads are on the phone to you before dinner, pleased.'
            : 'You write back: the houses’ girls first. Your grandmother faxes the list back without a word on it.'] },
      ] },
    ],
  });

  // A squire up for a G1: if she wins it she's a knight, and the Head of Estate gives the spurs.
  if (inst.yard.length && race) {
    const room = knights < MAX_KNIGHTS;
    choice.push({
      text: `Put a squire up for the ${race.name}.`,
      hint: 'If she wins it, she’s a knight.',
      req: { fn: () => putOk && room }, lockText: !room ? `Knights at the limit (${MAX_KNIGHTS}).` : inst.putUp ? `${inst.putUp.name} is already entered.` : `Again in ${PUT_UP_GAP - (s.absTurn - inst.putUpAt)} turn${PUT_UP_GAP - (s.absTurn - inst.putUpAt) === 1 ? '' : 's'}.`,
      then: [
        atHome
          ? 'The entry has to be in the secretary’s office by Friday. You go down to the yard to look at them first.'
          : 'Your grandmother sends the three names she’d put up, with their times underneath.',
        { prompt: 'Which squire?', choice: inst.yard.map((sq) => {
          const p = putUpChance(game, inst, sq);
          return {
            text: `${sq.name} · ${sq.from ? `from ${sq.from}` : `House ${HOUSE_SHORT(sq.house)}`} · ${sq.rating}`,
            hint: `${Math.round(p * 100)}% to win.${sq.tries ? ' Tried before.' : ''} Stress +1.`,
            do: { fn: (ctx) => {
              const g = ctx.game; const i = ensureInstitute(g);
              i.putUp = { id: sq.id, name: sq.name, race: race.name, at: g.state.absTurn + Math.max(1, race.turn - g.state.time.turn), chance: p };
              i.putUpAt = g.state.absTurn;
            }, m: { stress: 1 } },
            then: [`${sq.name} is entered for the ${race.name}. The yard knows by lunch.`],
          };
        }) },
      ],
    });
  }

  // Days with them (toward Beloved). By letter during the Program: half a day.
  const w = atHome ? 1 : 0.5;
  const dayFor = (tier) => ({ fn: (ctx) => {
    const i = ensureInstitute(ctx.game);
    i.days[tier] += w;
    i.lastDay = ctx.game.state.absTurn;
    i.mood = Math.min(100, i.mood + (atHome ? 3 : 1));
    if (tier === 'knights') for (const x of i.knights) if (x.status === 'active') x.rating = Math.min(x.pot, x.rating + 1);
    if (tier === 'squires') for (const y of i.yard) y.rating = Math.min(760, y.rating + 4);
    if (tier === 'aspirants') i.aspirants += 10;
  } });
  const lines = DAY_LINES;
  if (atHome) {
    choice.push({ text: 'Run with the knights.', hint: 'Knights’ ratings +1. Stress −3, Energy −8, Pressure −1. Beloved: 1 day.',
      do: { ...dayFor('knights'), m: { stress: -3, energy: -8, pressure: -1 } }, then: [(ctx) => [pickLine(ctx.game, lines.knights)]] });
    choice.push({ text: 'Drill the squires.', hint: 'Best squires +4. Stress −3, Energy −4, Pressure −1. Beloved: 1 day.',
      do: { ...dayFor('squires'), m: { stress: -3, energy: -4, pressure: -1 } }, then: [(ctx) => [pickLine(ctx.game, lines.squires)]] });
    choice.push({ text: 'Watch the aspirants.', hint: 'Aspirants +10. Stress −3, Pressure −1. Beloved: 1 day.',
      do: { ...dayFor('aspirants'), m: { stress: -3, pressure: -1 } }, then: [(ctx) => [pickLine(ctx.game, lines.aspirants)]] });
  } else {
    choice.push({ text: 'Write to the squires.', hint: 'Best squires +4. Stress −2. Beloved: ½ day.',
      do: { ...dayFor('squires'), m: { stress: -2 } }, then: [(ctx) => [pickLine(ctx.game, lines.letter)]] });
    choice.push({ text: 'Call the knights’ room.', hint: 'Knights’ ratings +1. Stress −2. Beloved: ½ day.',
      do: { ...dayFor('knights'), m: { stress: -2 } }, then: [(ctx) => [pickLine(ctx.game, lines.call)]] });
    choice.push({ text: 'Send the aspirants a page of your training diary.', hint: 'Aspirants +10. Stress −1. Beloved: ½ day.',
      do: { ...dayFor('aspirants'), m: { stress: -1 } }, then: ['You copy out a week of your training diary in Japan, the times and what Linder said about them, and post it to the aspirants’ barracks. Your grandmother writes that they pinned it up by the door, and somebody’s already stolen the second page.'] });
  }

  const intro = atHome
    ? (f.head ? 'The Institute is across the yard from the house. You can see the gallop from your window.' : 'The Institute is across the yard from the house.')
    : 'The Institute is in Bavaria, and you’re in Japan. Your grandmother runs it, and she answers letters by return.';
  return [intro, { prompt: atHome ? 'What do you do at the Institute?' : 'What do you send?', choice }];
}

function trials(game, how) {
  const s = game.state;
  const inst = ensureInstitute(game);
  const n = Math.min(inst.aspirants, FULL_SQUIRES - inst.squires);
  inst.squires += n;
  inst.aspirants -= n;
  inst.trialsAt = s.absTurn;
  // The yard list: the best of the new squires join the ones worth watching (three at most), and the
  // whole list freshens up.
  const quality = how === 'fast' ? 30 : 0;
  if (inst.yard.length >= 3) inst.yard.pop();
  refillYard(game, inst, 3, quality);
  inst.mood = Math.min(100, inst.mood + 2);
  if (how === 'houses') {
    const rng = rngFor(game, 'trials');
    const two = rng.shuffle(C.HOUSE_IDS).slice(0, 2);
    for (const h of two) s.m[C.meterOf(h)] = Math.min(100, (s.m[C.meterOf(h)] ?? 0) + 3);
    return [two.map((h) => `${C.HOUSE_BY_ID[h].short} +3`).join(', ') + '.'];
  }
  return [];
}

const pickLine = (game, arr) => {
  const ok = arr.filter((l) => !l.when || l.when(game));
  const l = ok[Math.floor(game.rng.next() * ok.length)] || arr[0];
  return typeof l.text === 'function' ? l.text(game) : l.text;
};
const knightUp = (name) => (game) => ensureInstitute(game).knights.some((x) => x.name === name && x.status === 'active');
const DAY_LINES = {
  knights: [
    { when: knightUp('Nachtkaiserin'), text: 'You run the long gallop with the knights at six. Nachtkaiserin sits on your shoulder the whole way up and doesn’t say a word. At the top she nods at you, once, and goes back down to do it again.' },
    { when: knightUp('Hannah Schulz'), text: 'Hannah Schulz brings coffee down to the rail and asks if you want to run the 2,000 with them. You do. Afterwards she tells you the new girls are scared of you. You ask her if she is, and she laughs at you.' },
    { text: 'The knights’ room smells of saddle soap and coffee. You sit at the end of the table while they argue about the going at Baden-Baden, and nobody stops because you’re there.' },
  ],
  squires: [
    { text: 'You stand at the end of the cinder track with a stopwatch, and the squires run past you in fours. Nobody on the yard talks while you’re standing there. By the third set a girl is crying, and she runs the fourth set faster than the third.' },
    { text: 'A squire asks you how you take the last corner at the Krönungsrennen. You draw it for her in the dirt with a stick, and by the time you’ve finished twenty of them are crowded round to look.' },
    { when: (g) => !!g.state.flags.beloved, text: 'You walk out onto the yard and the squires come off the track to the rail, all of them, without anyone telling them to. Linder has to blow the whistle twice.' },
  ],
  aspirants: [
    { text: 'The aspirants’ barracks smell of liniment and wet socks. You walk down the rows at lights-out, and a girl from Kraków stands up so fast she hits her head on the bunk above her.' },
    { text: 'You watch the aspirants’ time trials from the stand. They know you’re there. Half of them go off too fast, and the girl who doesn’t is the one you write down.' },
  ],
  letter: [
    { text: 'You write to the squires on hotel paper. It isn’t a speech: what the track at Kyoto is like, what you ate, what Linder said about your corner. Your grandmother reads it out at evening drill. She writes back that nobody moved until she’d finished.' },
    { text: 'You write to the squires about the Japanese girls you race against, which ones are good and why. Your grandmother writes back that three of them asked if they could come to Japan, and she told them to win something first.' },
  ],
  call: [
    { text: 'You call the knights’ room at seven, their time. Somebody puts you on the speaker on the table, and for half an hour they tell you about the league, all talking at once. Hannah Schulz shouts at the end that you should come home.' },
    { text: 'You call the knights’ room. Nachtkaiserin answers, says “Heiress,” and hands you to somebody else, who talks for twenty minutes about the going at Baden-Baden.' },
  ],
};

// ── the window ──
// The regimes' numbers in the window (monthly, per knight; the houses every other month).
const REGIME_RIGHT = {
  steady: 'Rating +1 · Injury 2%',
  drill: 'Rating +3 · Injury 6% · Beowulf +1 · Schulz −1',
  season: 'Rating 0 · Injury 4%',
  light: 'Rating −1 · Injury 0% · Beowulf −1 · Schulz +1',
};
const fromWord = (x) => (x.house === 'konig' ? 'the Institute' : x.from ? `from ${x.from}` : `House ${HOUSE_SHORT(x.house)}`);
function instituteView(game) {
  const s = game.state;
  const inst = ensureInstitute(game);
  const blocks = [];
  blocks.push({ head: 'THE INSTITUTE', sub: `Headmistress: ${game.name('zwischenzug')}${home(game) ? '' : ' · by letter from Japan'}` });
  // The regime.
  const acts = Object.fromEntries(regimeActions(game).map((a) => [a.id, a]));
  blocks.push({ head: 'REGIME', sub: `Now: ${(REGIMES[inst.regime] || REGIMES.steady).label}` });
  blocks.push({ list: Object.entries(REGIMES).map(([id, R]) => ({
    name: R.label, desc: R.desc, right: REGIME_RIGHT[id],
    tone: inst.regime === id ? 'up' : null,
    act: acts[`regime.${id}`] ? { label: R.label, run: acts[`regime.${id}`].run, off: null } : null,
  })) });
  blocks.push({ text: 'Monthly, per knight. Houses every other month. Free to change.', tone: 'dim' });
  // The knights.
  const counts = ['active', 'hurt', 'front', 'fallen'].map((st) => [st, inst.knights.filter((x) => x.status === st).length]);
  blocks.push({ head: 'THE KNIGHTS', sub: counts.filter(([, n]) => n).map(([st, n]) => `${n} ${st === 'active' ? 'racing' : st === 'front' ? 'at the front' : st}`).join(' · ') });
  const shown = inst.knights.filter((x) => x.status !== 'retired' && x.status !== 'fallen').sort(byRating);
  blocks.push({ rows: shown.map((x) => ({
    label: x.name,
    sub: [STYLE_WORD[x.style], fromWord(x), x.years <= 1 ? 'last season' : null, x.form.length ? `form ${x.form.join('-')}` : null].filter(Boolean).join(' · '),
    value: x.rating, max: 999,
    right: `${x.rating}`,
    tag: x.status === 'active' ? null : x.status === 'front' ? 'front' : x.status === 'hurt' ? 'hurt' : x.status,
    tagTone: x.status === 'active' ? null : 'down',
    tone: x.status === 'hurt' || x.status === 'front' ? 'down' : null,
  })) });
  const gone = inst.knights.filter((x) => x.status === 'fallen');
  if (gone.length) blocks.push({ text: `Fallen: ${gone.map((x) => `${x.name} (${x.why || 'at the front'}, ${x.fellYear})`).join('; ')}.`, tone: 'down' });
  const ret = inst.knights.filter((x) => x.status === 'retired');
  if (ret.length) blocks.push({ text: `Retired: ${ret.map((x) => x.name).join(', ')}.`, tone: 'dim' });
  // The yard.
  const thin = inst.squires < 160;
  blocks.push({ head: 'THE YARD' });
  blocks.push({ rows: [
    { label: 'Squires', sub: 'Under 160: Honor −1 a month', value: inst.squires, max: FULL_SQUIRES, right: `${inst.squires}`, tone: thin ? 'down' : null },
    { label: 'Aspirants', sub: 'More each September', value: inst.aspirants, max: 1200, right: inst.aspirants.toLocaleString('en-US') },
    { label: 'Mood', sub: inst.mood < 40 ? 'Unhappy: worse league form' : inst.mood >= 70 ? 'Good' : 'Ordinary', value: inst.mood, tone: inst.mood < 40 ? 'down' : inst.mood >= 70 ? 'up' : null, right: `${Math.round(inst.mood)}` },
  ] });
  if (inst.yard.length) {
    const p = inst.putUp;
    blocks.push({ head: 'THE BEST SQUIRES', sub: p ? `${p.name} entered for the ${p.race}` : 'None entered' });
    blocks.push({ list: inst.yard.map((y) => ({
      name: y.name, desc: p?.id === y.id ? `${fromWord(y)} · entered` : fromWord(y), right: `${y.rating}`, tone: p?.id === y.id ? 'up' : null,
    })) });
    blocks.push({ text: 'A squire who wins a G1 is a knight.', tone: 'dim' });
  }
  // The league.
  const L = inst.league;
  blocks.push({ head: 'THE KNIGHTS’ LEAGUE', sub: `${L.year} · ${C.atWar(game) ? 'suspended for the war' : L.round ? `round ${L.round} of ${ROUND_TURNS.length}` : 'starts in March'}${L.champs.length ? ` · champions ${L.champs.join(', ')}` : ''}` });
  const table = TEAMS.map((t) => [t, L.table[t.id] || 0]).sort((a, b) => b[1] - a[1]);
  blocks.push({ list: table.map(([t, pts], i) => ({ name: `${i + 1}. ${t.name}`, desc: t.id === 'konig' ? 'your knights' : '', right: `${pts} pt${pts === 1 ? '' : 's'}`, tone: t.id === 'konig' ? 'up' : null })) });
  blocks.push({ text: 'Champions: Honor +3, Beowulf +3, Geriat +2, Pressure −3. Bottom three: Honor −3, Beowulf −2, Pressure +3.', tone: 'dim' });
  if (L.last.length) {
    blocks.push({ head: 'THE LAST RESULTS' });
    blocks.push({ list: L.last.slice(0, 4).map((r) => ({
      name: `${r.year} · round ${r.round}`, desc: `${r.venue[0].toUpperCase()}${r.venue.slice(1)}${r.top ? ` · feature: ${r.top}` : ''}`, right: `${ordinalOf(r.place)} of ${r.teams}`,
      tone: r.place === 1 ? 'up' : r.place >= r.teams - 1 ? 'down' : null,
    })) });
    blocks.push({ text: 'First: Honor +1, Beowulf +1. Fifth or sixth: Honor −1, Beowulf −1, Pressure +1.', tone: 'dim' });
  }
  // Beloved of the Institute.
  const d = inst.days;
  if (s.traits.includes('k_beloved')) blocks.push({ head: 'BELOVED OF THE INSTITUTE', sub: 'Honor +1 a month' });
  else {
    const tot = d.knights + d.squires + d.aspirants;
    blocks.push({ head: 'DAYS WITH THEM', sub: `${tot} of ${BELOVED_DAYS} toward Beloved` });
    blocks.push({ list: ['knights', 'squires', 'aspirants'].map((t) => ({ name: t[0].toUpperCase() + t.slice(1), desc: d[t] >= 2 ? '' : 'needs 2', right: `${d[t]}`, tone: d[t] >= 2 ? 'up' : null })) });
    blocks.push({ text: `Beloved: ${BELOVED_DAYS} days, 2 with each, yard mood 50+. A letter is half a day.`, tone: 'dim' });
  }
  return { blocks };
}

function regimeActions(game) {
  const inst = ensureInstitute(game);
  return Object.entries(REGIMES).filter(([id]) => id !== inst.regime).map(([id, R]) => ({
    id: `regime.${id}`, inline: true,
    label: `Regime: ${R.label}`,
    run: (g) => {
      const i = ensureInstitute(g);
      i.regime = id;
      i.regimeSince = g.state.absTurn;
      return home(g) ? `Regime: ${R.label}.` : `Regime: ${R.label}, by letter.`;
    },
  }));
}

// ── scenes ──
const spursEvent = {
  id: 'konig.institute.spurs', title: 'THE SPURS', sub: 'The Institute', card: false, once: false,
  beats: [(ctx) => {
    const g = ctx.game;
    const s = g.state;
    const inst = ensureInstitute(g);
    const sq = inst.spursFor;
    if (!sq) return [];
    inst.spursFor = null;
    const d = spursHouses(sq);
    const by = sq.from ? `from ${sq.from}` : sq.house === 'konig' ? 'of the Institute' : `of House ${HOUSE_SHORT(sq.house)}`;
    const headId = sq.house !== 'intake' ? C.HOUSE_BY_ID[sq.house]?.head : null;
    const out = [`${sq.name}, squire ${by}, won the ${sq.race} at the weekend.`, '~ In Königsstätten a squire becomes a knight the day she wins a G1. There’s no other ceremony, only the spurs.'];
    const fx = { fn: (c) => { makeKnight(c.game, ensureInstitute(c.game), sq); c.game.state.flags.instSpurs = sq.name; }, m: { honor: 2, ...C.H(d) } };
    if (!s.flags.head) {
      out.push(`Your mother sends the spurs. Your grandmother writes that ${sq.name} slept in them.`);
      out.push({ do: { ...fx, m: { honor: 1, ...C.H(Object.fromEntries(Object.entries(d).map(([h, v]) => [h, Math.round(v / 2) || Math.sign(v)]))) } } });
      return out;
    }
    if (home(g)) {
      out.push(`She’s at the gate of the house at seven on Monday in her squire’s jacket, because nobody told her not to be. You come down with the spurs in your hand.`);
      out.push(`She goes down on one knee on the cobbles before you can stop her. You hand her the spurs, and she stands up with them in both hands and doesn’t know what to do with them.`);
      if (s.flags.beloved) out.push('The squires are at every window of the Institute. When she stands up, they bang on the glass.');
    } else {
      out.push('You’re the Head of Estate, so the spurs are yours to send. You send them from Tokyo with a card in your own hand.');
    }
    out.push({ do: fx });
    if (headId) out.push(`${g.name(headId)} writes to thank you the same day. ${fmtHouses(d)}.`);
    else out.push(`Margarethe Fritz has the papers there by noon: a girl ${by}, a knight of König. Hedwig Geriat doesn’t write. ${fmtHouses(d)}.`);
    return out;
  }],
};
const belovedEvent = {
  id: 'konig.institute.beloved', title: 'THE YARD', sub: 'The Institute', card: false,
  beats: [(ctx) => [
    home(ctx.game)
      ? 'You come out of the house at half four, the way you always do, and the yard is full. The squires are standing along the rails in their jackets, and the aspirants behind them, and the knights by the long room door. Nobody told them to come.'
      : 'Your grandmother sends a photograph of the yard at evening drill. Every squire on it is holding up a page of your letters, and somebody has written BAVARIA → TOKYO on a bedsheet.',
    home(ctx.game) ? 'By the long room door, the knights put their fists to their hearts.' : 'zwischenzug: They’re yours. Don’t make me tell you twice.',
    { do: { traits: { add: ['k_beloved'] }, flags: { beloved: true }, m: { honor: 3 } } },
  ]],
};

export default {
  events: [
    { id: 'konig.institute.day', title: 'THE INSTITUTE', sub: 'Königsstätten Bayern', card: false, beats: [(ctx) => dayBeats(ctx.game)] },
    spursEvent,
    belovedEvent,
  ],
  actions: [
    { id: 'institute', label: 'The Institute', title: 'THE INSTITUTE', desc: 'Trials, a squire for a G1, or a day with them. Costs the day.', req: { not: { phase: 'pre' } }, event: 'konig.institute.day' },
  ],
  panels: [
    { id: 'institute', label: 'Institute', desc: 'The knights, the yard, the league.', when: { not: { phase: 'pre' } }, title: 'THE INSTITUTE', render: instituteView, actions: regimeActions },
  ],
  hooks: { turnStart, turnEnd },
  traitDefs: {
    k_beloved: {
      name: 'Beloved of the Institute',
      kind: 'gift',
      desc: 'Honor +1 a month. The squires come out for you.',
    },
  },
};
