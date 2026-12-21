// Zugzwang König's career: the committee of Königsstätten Bayern (docs/konig/PLAN.md §1, 18–33,
// 88–104). Königsstätten is nine houses and the Akademi. House König is the head house; the other
// eight sit on the committee, and each has an appeasement meter (0–100, path meters h*).
//
//   rating   0–10: a minor house gives 1 point at 50+, a major one (Beowulf, Fritz) 2 points at 65+.
//   average  of the eight. At Late December it must be at least the year's minimum (50 / 55 / 65),
//            or the run ends. After the Program the goal is a 95 average, by Late June 2006.
//   decay    while Spießkönig lives, −1 every two months, only for a house nobody has done anything
//            for in four months. Once König is Head: −1 every two months for all, −1 a month more for
//            the neglected ones, −1 a month more at war. Easy halves it.
//   goals    every January three houses each name a G1 she can run this year. Win it: +10. Second or
//            third: −5. Anything else, or not running it: −20 (judgeGoals).
//   tastes   race results move the houses that care about them (raceTaste), and so does who she
//            spends her days with (companyTaste).
//
// Mechanics only. The words (sessions, house business, sabotage, the vote) are in houses_text.js.
import { SeededRNG } from '../../../engine/rng.js';
import { agesOk } from '../../../engine/races.js';
import { difficultyId } from '../../../engine/difficulty.js';
import { fieldFor, runnerFromNpc, scoreStats } from '../../../engine/world.js';
import { assign } from '../../../engine/entries.js';
import { turnDate } from '../../../engine/calendar.js';

export const HOUSES = [
  { id: 'beowulf', meter: 'hBeowulf', name: 'House Beowulf', short: 'Beowulf', head: 'heinrich', major: true, start: 30,
    domain: 'The guard and the knights.',
    likes: 'Wins, the bigger the better. Strength. A leash on anything dangerous.' },
  { id: 'fritz', meter: 'hFritz', name: 'House Fritz', short: 'Fritz', head: 'margarethe', major: true, start: 45,
    domain: 'Politics and the press.',
    likes: 'Big international wins. A clean name. Being told first.' },
  { id: 'linder', meter: 'hLinder', name: 'House Linder', short: 'Linder', head: 'anselm', start: 60,
    domain: 'Training.',
    likes: 'Hard training. Time with Moka.' },
  { id: 'muller', meter: 'hMuller', name: 'House Müller', short: 'Müller', head: 'konrad', start: 50,
    domain: 'Race theory and the codex.',
    likes: 'Beating the world’s best. Wins that look like the codex.' },
  { id: 'asche', meter: 'hAsche', name: 'House Asche', short: 'Asche', head: 'ilse', start: 45,
    domain: 'The school, the doctors, the books.',
    likes: 'Study. Chess. A careful head.' },
  { id: 'schulz', meter: 'hSchulz', name: 'House Schulz', short: 'Schulz', head: 'walburga', start: 55,
    domain: 'The staff: kitchens, stables, laundry.',
    likes: 'Being treated decently. A sober Head.' },
  { id: 'auzmuerzer', meter: 'hAuz', name: 'House Auzmuerzer', short: 'Auzmuerzer', head: 'ottokar', start: 40,
    domain: 'Transport and uniforms.',
    likes: 'Racing abroad. Money spent through them.' },
  { id: 'geriat', meter: 'hGeriat', name: 'House Geriat', short: 'Geriat', head: 'hedwig', start: 35,
    domain: 'The archives and tradition.',
    likes: 'German races. The old ways. Blood.' },
];
export const HOUSE_IDS = HOUSES.map((h) => h.id);
export const HOUSE_BY_ID = Object.fromEntries(HOUSES.map((h) => [h.id, h]));
export const meterOf = (id) => HOUSE_BY_ID[id]?.meter;

// The year minimums (Late December) and the goal after the Program.
export const YEAR_MIN = { 2002: 55, 2003: 62, 2004: 72 }; // PLAN §4, 115 (was 50 / 55 / 65)
export const WAR_MIN = 40;
// The goal after the Program (Soup, after the round-three playtest): 95. Reaching it ends the career
// that turn (mech.js endChecks).
export const NINETY = 95;
export const DEADLINE = { year: 2006, turn: 11 }; // Late June 2006

// Path meters for the eight houses: hidden in CONDITION (the COMMITTEE window shows them).
export function houseMeters() {
  return Object.fromEntries(HOUSES.map((h) => [h.meter, {
    label: h.short, min: 0, max: 100, display: 'hidden', chip: true, start: h.start,
    desc: `How pleased ${h.name} is with you. ${h.domain}`,
  }]));
}

const kp = (s) => (s.kp ||= { goals: [], last: {}, touch: {} });

export function average(game) {
  const m = game.state.m;
  return HOUSES.reduce((a, h) => a + (m[h.meter] ?? 0), 0) / HOUSES.length;
}
export function rating(game) {
  const m = game.state.m;
  return HOUSES.reduce((a, h) => a + (h.major ? ((m[h.meter] ?? 0) >= 65 ? 2 : 0) : ((m[h.meter] ?? 0) >= 50 ? 1 : 0)), 0);
}
export const atWar = (game) => !!game.state.flags.warOn && !game.state.flags.warEnd;
// The minimum for this year's Late December, or null (after the Program: the 95 is the goal).
export function yearMinimum(game, year = game.state.time.year) {
  if (atWar(game)) return WAR_MIN;
  if (game.state.time.phase === 'post') return null;
  return YEAR_MIN[year] ?? null;
}
// While her mother lives, König advises and her mother decides: her own moves count half.
export const houseScale = (game) => (game.state.flags.head ? 1 : 0.5);

// ── change helpers (used by the text files: H({ beowulf: 4, fritz: -2 }) in a `do`) ──
// Plain effects on the house meters. Scaled (×houseScale) only where the text says so.
export function H(delta, scaled = false) {
  if (!scaled) return Object.fromEntries(Object.entries(delta).map(([id, v]) => [meterOf(id), v]));
  return Object.fromEntries(Object.entries(delta).map(([id, v]) => [meterOf(id), { expr: `round(${v} * (flag.head ? 1 : 0.5))` }]));
}

// ── race results, by taste ──
const FRENCH = ['prix-de-larc-de-triomphe', 'prix-du-jockey-club', 'preis-von-europa'];
const GERMAN = ['konigsstatten-kronungsrennen', 'grosser-preis-von-baden', 'bayerisches-zuchtrennen', 'deutsches-derby', 'preis-von-europa'];
export const isFrench = (id) => FRENCH.slice(0, 2).includes(id);
export const isGerman = (id) => GERMAN.includes(id);
const STARS = ['venus', 'manowar', 'opera', 'providence'];

export function raceTaste(game, rec) {
  const d = {};
  const add = (id, v) => { d[id] = (d[id] || 0) + v; };
  const g1 = rec.grade === 'G1';
  const graded = ['G1', 'G2', 'G3'].includes(rec.grade);
  const beatStar = STARS.some((id) => rec.cast?.[id] && rec.cast[id] > rec.place);
  if (rec.place === 1) {
    if (g1) { add('beowulf', 2); add('fritz', 1); add('linder', 1); }
    else if (graded) add('linder', 1);
    if (g1 && rec.intl) { add('fritz', 2); add('auzmuerzer', 2); }
    if (isGerman(rec.raceId)) add('geriat', 3);
    if (beatStar) add('muller', 2);
  } else if (graded) {
    if (g1 && rec.place >= 4) { add('beowulf', -3); add('fritz', -2); add('geriat', -1); add('muller', -1); }
    else if (g1) { add('beowulf', -1); add('muller', -1); }
    if (isGerman(rec.raceId)) add('geriat', -2);
  }
  return d;
}

// Who she spends the day with (the Socialize target; engine flow afterAction).
export function companyTaste(game, sel) {
  const d = {};
  if (sel.action === 'train') d.linder = 1;
  if (sel.action === 'social') {
    const t = sel.target;
    if (t === 'linder') { d.linder = 1; }
    if (t === 'luft') { d.geriat = -1; d.beowulf = -1; }
    if (t === 'zange') { d.beowulf = 1; }
    if (t === 'venus') { d.fritz = 1; d.beowulf = -1; }
    if (t === 'caviar' && game.state.time.year >= 2004) d.geriat = -1;
  }
  return d;
}

// ── yearly race goals ──
function goalRaces(game, year) {
  const s = game.state;
  const cal = game.content.calendar;
  const cy = s.time.careerYear;
  const post = s.time.phase === 'post';
  const war = atWar(game);
  const fit = (r) => {
    const a = s.apt[r.distCat];
    const b = s.apt[r.surface];
    return ['S', 'A', 'B'].includes(a) && ['S', 'A', 'B'].includes(b);
  };
  return Object.values(cal.byId).filter((r) => {
    if (r.grade !== 'G1' || r.generated || !agesOk(r.ages, cy) || !fit(r)) return false;
    if (r.turn < 2) return false;
    // Home for the funeral: nothing in Late July or August 2003.
    if (year === 2003 && r.turn >= 13 && r.turn <= 15) return false;
    if (war && isFrench(r.id)) return false;
    // The deadline year: only what runs before Late June counts (unless the war has replaced it).
    if (!war && year === DEADLINE.year && r.turn > DEADLINE.turn) return false;
    if (post) return r.circuit === 'EU';
    return r.circuit === 'JP' && !r.intl;
  });
}

// January: three houses each name a race. → text for a notice, or null.
export function pickGoals(game) {
  const s = game.state;
  const k = kp(s);
  const year = s.time.year;
  if (k.goalsYear === year) return null;
  k.goalsYear = year;
  const rng = new SeededRNG(`konig-goals-${s.seed}-${year}`);
  // The houses know the form book: mostly races she can win this year, now and then one she can't.
  // Weight by her score (grown a little toward the race date) against the field's best today.
  const weight = (r) => {
    let top = 0;
    try {
      for (const id of fieldFor(game, r)) {
        const x = runnerFromNpc(game, s.world.npcs[id]);
        top = Math.max(top, scoreStats(game, x.stats, x.apt, r.distCat, r.surface));
      }
    } catch (e) { return 1; }
    const mine = scoreStats(game, s.stats, s.apt, r.distCat, r.surface) * (1 + 0.1 * Math.max(0, r.turn - s.time.turn) / 24);
    const ratio = top ? mine / top : 1.2;
    return Math.max(0.15, Math.min(3, (ratio - 0.85) * 10));
  };
  const pool = goalRaces(game, year).map((r) => ({ r, w: weight(r) }));
  const houses = rng.shuffle([...HOUSE_IDS]);
  const picked = [];
  while (picked.length < 3) {
    const open = pool.filter((x) => !picked.some((p) => p.turn === x.r.turn || p.race === x.r.id));
    if (!open.length) break;
    let t = rng.next() * open.reduce((a, x) => a + x.w, 0);
    const { r } = open.find((x) => (t -= x.w) <= 0) || open[open.length - 1];
    picked.push({ year, house: houses[picked.length], race: r.id, name: r.name, turn: r.turn, status: null });
  }
  picked.sort((a, b) => a.turn - b.turn);
  k.goals = [...(k.goals || []).filter((g) => g.year >= year - 1), ...picked];
  if (!picked.length) return null;
  return `THE HOUSES’ RACES FOR ${year}: ${picked.map((g) => `${HOUSE_BY_ID[g.house].short}: the ${g.name}`).join(' · ')}. They’ve entered you for ${picked.length === 1 ? 'it' : `all ${picked.length}`}.`;
}

export function goalsThisYear(game) {
  const s = game.state;
  return (kp(s).goals || []).filter((g) => g.year === s.time.year);
}

// Turn start: the house enters her for its races (engine/entries.js assign: no deadline, no
// withdrawing, and on the day it's all she does). Every turn, so a save from before this has them
// too. → notes for any entry of hers a house race replaced.
export function enterGoals(game) {
  const s = game.state;
  const out = [];
  for (const g of goalsThisYear(game)) {
    if (g.status || g.turn < s.time.turn) continue;
    // At war, a race in France is called off (raceLock), and nobody holds it against her.
    if (atWar(game) && isFrench(g.race)) { g.status = 'off'; continue; }
    const note = assign(game, g.race, g.year, HOUSE_BY_ID[g.house].name);
    if (note) out.push(note);
  }
  return out;
}

// For the goal warnings (engine/progression.js goalWarnings, path.deadlines): the house races, the
// year's minimum, the 95 by Late June 2006. Only what isn't met yet.
export function deadlines(game) {
  const s = game.state;
  if (s.time.phase === 'pre' || s.time.phase === 'ended') return [];
  const out = [];
  for (const g of goalsThisYear(game)) {
    if (!g.status) out.push({ head: 'HOUSE RACE', away: g.turn - s.time.turn, label: `the ${g.name}, for ${HOUSE_BY_ID[g.house].name}. You’re entered.` });
  }
  const avg = average(game);
  const min = yearMinimum(game);
  if (min != null) {
    if (avg < min) out.push({ head: 'YEAR MINIMUM', away: 23 - s.time.turn, label: `${min}% committee average at Late December. Now ${avg.toFixed(1)}%.` });
  } else if (!atWar(game) && avg < NINETY) {
    const away = (DEADLINE.year - s.time.year) * 24 + DEADLINE.turn - s.time.turn;
    out.push({ head: 'DEADLINE', away, label: `${NINETY}% committee average by Late June ${DEADLINE.year}. Reaching it ends the career. Now ${avg.toFixed(1)}%.` });
  }
  return out;
}

// Turn end: the house races run this turn. → [{ goal, delta, text }]
export function judgeGoals(game) {
  const s = game.state;
  const out = [];
  for (const g of goalsThisYear(game)) {
    if (g.status || g.turn > s.time.turn) continue;
    if (atWar(game) && isFrench(g.race)) { g.status = 'off'; continue; }
    const run = s.career.races.filter((r) => r.raceId === g.race && r.year === s.time.year).sort((a, b) => a.place - b.place)[0];
    const h = HOUSE_BY_ID[g.house];
    if (run?.place === 1) { g.status = 'won'; out.push({ goal: g, delta: 10, text: `${h.name} asked for the ${g.name}, and you won it.` }); }
    else if (run && run.place <= 3) { g.status = 'near'; out.push({ goal: g, delta: -5, text: `${h.name} asked for the ${g.name}. You were ${run.place === 2 ? 'second' : 'third'}.` }); }
    else { g.status = 'missed'; out.push({ goal: g, delta: -20, text: run ? `${h.name} asked for the ${g.name}. You finished ${run.place}th.` : `${h.name} asked for the ${g.name}. You didn’t run it.` }); }
  }
  return out;
}

// ── decay and touch ──
// Turn end. → effects on the house meters.
export function decay(game) {
  const s = game.state;
  if (s.time.phase === 'pre') return {};
  const k = kp(s);
  const m = s.m;
  // A house that went up since last turn has been seen to.
  for (const h of HOUSES) {
    if ((m[h.meter] ?? 0) > (k.last[h.id] ?? h.start)) k.touch[h.id] = s.absTurn;
  }
  const eff = {};
  const war = atWar(game);
  const funded = war && s.flags.warFundedAt != null && s.absTurn - s.flags.warFundedAt <= 4;
  const leashPaid = s.flags.zRoute === 'leash' && !s.flags.leashUnpaid;
  const untouched = (h) => s.absTurn - (k.touch[h.id] ?? -99) > 8;
  // Easy: the houses forget her half as fast.
  if (difficultyId(game) === 'easy' && s.absTurn % 8 >= 4) return eff;
  if (!s.flags.head) {
    // Her mother runs them: only the houses nobody has seen to in a while slip.
    if (s.absTurn % 4 === 3) for (const h of HOUSES) if (untouched(h)) eff[h.meter] = -1;
  } else if (s.time.turn % 2 === 1) {
    for (const h of HOUSES) {
      // Faster once she's Head (PLAN §4, 115): every month for a pleased house (75%+ while she
      // chairs from Tracen, 80%+ once she's home in the chair), every other month for the rest.
      // More for the neglected; more at war.
      const high = s.time.phase === 'post' ? 80 : 75;
      let v = (s.m[h.meter] ?? 0) >= high || s.time.turn % 4 === 1 ? -1 : 0;
      if (untouched(h)) v -= 1;
      if (war) v -= 1;
      if (h.id === 'beowulf' && (funded || leashPaid)) v = leashPaid ? 1 : 0;
      if (v) eff[h.meter] = v;
    }
  }
  return eff;
}
// After every change of the turn: remember where each house stands.
export function remember(game) {
  const s = game.state;
  const k = kp(s);
  for (const h of HOUSES) k.last[h.id] = s.m[h.meter] ?? 0;
}

// ── the treasury ──
// Monthly, once she's Head: the houses' dues in, the standing costs out. k€.
export function treasuryMonth(game) {
  const s = game.state;
  if (!s.flags.head || s.time.turn % 2 !== 0) return 0;
  let v = 15 + 3 * rating(game); // PLAN §4, 114 (was 30 + 4 per point)
  if (s.flags.zRoute === 'leash' && !s.flags.leashUnpaid) v -= 25;
  if (atWar(game)) v -= 20;
  return v;
}

// ── boons ──
// ── rival houses (PLAN §4, 116): seeing to one costs its rival a little ──
export const RIVAL = { beowulf: 'fritz', fritz: 'beowulf', geriat: 'auzmuerzer', auzmuerzer: 'geriat', linder: 'asche', asche: 'linder', schulz: 'muller', muller: 'schulz' };
export const RIVAL_COST = 2;

// ── House Business bookkeeping (mech.js businessBeats) ──
// A house seen to in the last WEAR turns gives half (PLAN §4, 115); paying costs more each time in
// a year; a house seen to in the LOBBY turns before a session votes her way (motions, below).
export const WEAR = 6;
export const LOBBY = 3;
export function businessNote(game, id, how) {
  const s = game.state;
  const k = kp(s);
  (k.biz ||= {})[id] = s.absTurn;
  (k.lobby ||= {})[id] = s.absTurn;
  if (how === 'pay') { const y = (k.paid ||= {}); y[s.time.year] = (y[s.time.year] || 0) + 1; }
}
export const wornOut = (game, id) => game.state.absTurn - (kp(game.state).biz?.[id] ?? -99) < WEAR;
export const paidThisYear = (game) => kp(game.state).paid?.[game.state.time.year] || 0;
const lobbied = (game, id) => game.state.absTurn - (kp(game.state).lobby?.[id] ?? -99) <= LOBBY;

// Pressure's creep, per turn (PLAN §4, 121): +0.5 for the chair while she's Head from Tracen
// (+0.25 once she's home: PLAN §5's balance pass), +0.5 at war, +0.5
// for each house under 25%, +0.25 for each under 40%, +0.5 while the average is under this year's
// minimum. The fractions add up from turn to turn (kp.creep), so it shows a point at a time.
export function creepRate(game) {
  const s = game.state;
  if (s.time.phase === 'pre') return 0;
  let v = (s.flags.head ? (s.time.phase === 'post' ? 0.25 : 0.5) : 0) + (atWar(game) ? 0.5 : 0);
  for (const h of HOUSES) { const m = s.m[h.meter] ?? 0; if (m < 25) v += 0.5; else if (m < 40) v += 0.25; }
  const min = yearMinimum(game);
  if (min != null && average(game) < min) v += 0.5;
  return v;
}
export function pressureCreep(game) {
  const k = kp(game.state);
  const acc = (k.creep || 0) + creepRate(game);
  const n = Math.floor(acc);
  k.creep = acc - n;
  return n;
}
// What eases it, after a day's action: rest 2, somewhere quiet 4, town 2, the night 1, and time with
// her partner or Lüft 3 (anyone else 1).
export function pressureEase(game, sel) {
  const s = game.state;
  if (s.time.phase === 'pre' || !(s.m.pressure > 0)) return 0;
  if (sel.action === 'rest') return 2;
  if (sel.action === 'outing') return { quiet: 4, town: 2, night: 1 }[sel.dest] || 0;
  if (sel.action === 'social') return sel.target === s.flags.partner || sel.target === 'luft' ? 3 : 1;
  return 0;
}

// High Pressure: the houses can tell (PLAN §4, 122). Business and the committee's checks work worse.
export const pressureScale = (game) => { const p = game.state.m.pressure ?? 0; return p >= 75 ? 0.5 : p >= 50 ? 0.75 : 1; };

// ── committee motions (PLAN §4, 117–120) ──
// In a session's beats: a choice that sets her side with back('for' | 'against', { …other effects })
// (before she's Head she can also leave it to her mother: no side), then motion({ … }) puts it to
// the vote of the eight houses. Five carries it; four–four, the Head breaks it (her mother, until
// she's Head).
//   motion({
//     id: 'kitchens',                 unique; the result is kept (kp.motions)
//     title: 'Six percent for the kitchen and laundry staff',   what the secretary reads out
//     by: 'schulz',                   who brought it (votes for it)
//     for: ['muller'], against: ['beowulf'],   by nature; the rest go by their meter
//     mother: 'against',              her mother's vote, before König is Head (breaks a tie)
//     pass: { m: { … } }, fail: { m: { … } },  what happens if it carries / falls: the policy lands
//     passText: ['…'], failText: ['…'],        a line or two after the count (optional)
//   })
// How a house votes, when she has a side: under 25% → against her. Seen to in the three turns
// before (House Business: lobbying) → with her. Then:
//   before she's Head: 60%+ → with her; otherwise its nature; a house with none follows her mother
//     (her word swings a vote or two, PLAN §4, 117).
//   as Head: 70%+ → with her; otherwise its nature; a house with none goes with her at 50%+,
//     abstains at 35–49%, and is against her under 35%.
//   A house whose nature is against her side, but that likes her nearly enough to follow her (within
//     15 of the line), abstains.
// Without a side: nature, else with her mother (before she's Head) or for (after).
// More for than against carries it; a tie (four–four, or three–three with two abstaining), the Head
// breaks it. The count plays as { vote } (engine/scenes.js: the hemicycle in the browser).
// Lose (the result goes against her side): Pressure +12 (+6 before she's Head) and stress +4.
// Win: Pressure −2, and +1 to every house that voted with her. A heartbeat plays while the
// secretary reads the names.
export const back = (side, extra = {}) => ({ ...extra, flags: { ...(extra.flags || {}), motionSide: side } });
const other = (x) => (x === 'for' ? 'against' : 'for');
export function motionVotes(game, mo, side) {
  const s = game.state;
  const head = !!s.flags.head;
  const out = {};
  for (const h of HOUSES) {
    const m = s.m[h.meter] ?? 0;
    const nature = h.id === mo.by ? 'for' : (mo.for || []).includes(h.id) ? 'for' : (mo.against || []).includes(h.id) ? 'against' : null;
    let v;
    const line = head ? 70 : 60;
    if (side) {
      // (Feared, features/traits.js: the houses she's frightened don't dare vote against her.)
      if (m < 25 && !s.traits.includes('k_feared')) v = other(side);
      else if (lobbied(game, h.id) || m >= line) v = side;
      else if (nature) v = nature !== side && m >= line - 15 ? 'abstain' : nature;
      else if (!head) v = mo.mother || 'for';
      else v = m >= 50 ? side : m >= 35 ? 'abstain' : other(side);
    } else v = nature || (head ? 'for' : mo.mother || 'for');
    out[h.id] = v;
  }
  return out;
}
// The count: who's for, against, abstaining; a tie goes to the Head (her mother until she's Head).
export function tally(game, mo, votes, side) {
  const head = !!game.state.flags.head;
  const fors = HOUSES.filter((h) => votes[h.id] === 'for');
  const ags = HOUSES.filter((h) => votes[h.id] === 'against');
  const abs = HOUSES.filter((h) => votes[h.id] === 'abstain');
  const tie = fors.length === ags.length;
  const breaker = head ? side || 'for' : mo.mother || 'for';
  const carried = tie ? breaker === 'for' : fors.length > ags.length;
  return { fors, ags, abs, tie, breaker, carried };
}
const VOTE_WORD = { for: 'For', against: 'Against', abstain: 'Abstains' };
export function motion(mo) {
  const fn = (ctx) => {
    const g = ctx.game;
    const s = g.state;
    const head = !!s.flags.head;
    const side = s.flags.motionSide || null;
    const votes = motionVotes(g, mo, side);
    const { fors, ags, abs, tie, breaker, carried } = tally(g, mo, votes, side);
    const won = side ? carried === (side === 'for') : null;
    const k = kp(s);
    (k.motions ||= []).push({ id: mo.id, title: mo.title || null, year: s.time.year, turn: s.time.turn, carried, won, side, n: fors.length, ag: ags.length, ab: abs.length });
    if (won === false) k.lost = (k.lost || 0) + 1;
    const vote = {
      title: mo.title || null,
      seats: HOUSES.map((h) => ({ id: h.id, name: h.name, short: h.short, vote: votes[h.id] })),
      head: { name: head ? s.name : g.name('spiesskonig'), vote: tie ? breaker : null },
      fors: fors.length, ags: ags.length, abs: abs.length, tie, carried, won, side,
      tieText: tie ? (head ? 'A tie. The Head of Estate breaks it.' : 'A tie. Your mother breaks it.') : null,
      lines: HOUSES.map((h) => `${h.name} → ${VOTE_WORD[votes[h.id]]}`),
    };
    const eff = { ...((carried ? mo.pass : mo.fail) || {}) };
    eff.m = { ...(eff.m || {}) };
    if (won === false) Object.assign(eff.m, { pressure: (eff.m.pressure || 0) + (head ? 12 : 6), stress: (eff.m.stress || 0) + 4 });
    else if (won === true) {
      eff.m.pressure = (eff.m.pressure || 0) - 2;
      // The houses that voted with her were on the winning side, and like it.
      for (const h of HOUSES) if (votes[h.id] === side) eff.m[h.meter] = (eff.m[h.meter] || 0) + 1;
    }
    if (!Object.keys(eff.m).length) delete eff.m;
    s.flags.motionSide = null;
    return ['<3 The secretary reads out the houses, one at a time.', { vote }, ...(Object.keys(eff).length ? [{ do: eff }] : []), ...((carried ? mo.passText : mo.failText) || [])];
  };
  fn.mo = mo;
  return fn;
}

// Grandmaster (features/traits.js, PLAN §5, 144): before a vote's choice, how the count would go
// either way. addVotePreviews walks a scene's beats and puts this in front of every choice that is
// followed by a motion (index.js runs it over all the events).
function votePreview(mo, named = false) {
  return (ctx) => {
    const g = ctx.game;
    const s = g.state;
    if (!s.traits.includes('k_grandmaster')) return [];
    const head = !!s.flags.head;
    const way = (side) => {
      const { fors, ags, abs, carried } = tally(g, mo, motionVotes(g, mo, side), side);
      const against = (side === 'for' ? ags : fors).map((h) => h.short);
      return `${fors.length}–${ags.length}${abs.length ? `–${abs.length}` : ''}, ${carried ? 'carried' : 'falls'}${against.length ? ` (against you: ${against.join(', ')})` : ''}`;
    };
    const what = named && mo.title ? ` ${mo.title}:` : '';
    return [{ text: `GRANDMASTER:${what} back it, ${way('for')}. Oppose it, ${way('against')}.`, style: 'sys' }];
  };
}
// Every choice that leads to a vote: THE MOTION's title before it (one motion), and each option tagged
// with what it means for the vote (tag under the button: In Support / Against / Abstain / Other).
const TAG = { for: ['In Support', 'for'], against: ['Against', 'against'], abstain: ['Abstain', 'abstain'], other: ['Other', 'other'] };
const sideIn = (d) => (Array.isArray(d) ? d.map(sideIn).find(Boolean) : d && typeof d === 'object' ? d.flags?.motionSide || null : null);
function motionsIn(beats, out = []) {
  for (const x of Array.isArray(beats) ? beats : [beats]) {
    if (typeof x === 'function' && x.mo) out.push(x.mo);
    else if (Array.isArray(x)) motionsIn(x, out);
    else if (x && typeof x === 'object') {
      for (const k of ['then', 'else', 'pass', 'fail']) if (x[k]) motionsIn(x[k], out);
      if (Array.isArray(x.choice)) for (const c of x.choice) motionsIn([c], out);
    }
  }
  return out;
}
// A side picked further in (a choice inside this option's beats).
function sideLater(beats) {
  for (const x of Array.isArray(beats) ? beats : [beats]) {
    if (Array.isArray(x)) { if (sideLater(x)) return true; continue; }
    if (!x || typeof x !== 'object') continue;
    if (sideIn(x.do)) return true;
    for (const k of ['then', 'else', 'pass', 'fail']) if (x[k] && sideLater(x[k])) return true;
    if (Array.isArray(x.choice) && x.choice.some((c) => c && typeof c === 'object' && (sideIn(c.do) || sideLater([c])))) return true;
  }
  return false;
}
function optionSide(c) {
  return sideIn(c.do) || (Array.isArray(c.then) ? c.then.map((x) => (x && typeof x === 'object' && !Array.isArray(x) ? sideIn(x.do) : null)).find(Boolean) : null) || null;
}
function tagChoice(b, after) {
  const choice = b.choice.map((c) => {
    if (!c || typeof c !== 'object' || c.tag) return c;
    const side = optionSide(c);
    const own = motionsIn([c]);
    const votes = !!after || own.length > 0;
    const t = TAG[side || (!votes || sideLater(c.then || []) || sideLater(c.pass || []) ? 'other' : 'abstain')];
    return { ...c, tag: t[0], tagTone: t[1] };
  });
  // Not a vote at all (every option leads somewhere else first): no tags.
  if (choice.every((c) => !c?.tagTone || c.tagTone === 'other')) return b;
  return { ...b, choice };
}
export function addVotePreviews(beats, inherited = null) {
  if (!Array.isArray(beats)) return beats;
  const out = [];
  for (let i = 0; i < beats.length; i++) {
    let b = beats[i];
    const next = beats[i + 1];
    const after = (typeof next === 'function' && next.mo) || inherited;
    if (b && typeof b === 'object' && Array.isArray(b.choice)) {
      // The motion after the choice, or inside its options (as Head she picks a side and it's voted there).
      const mos = [after, ...b.choice.flatMap((c) => (c && typeof c === 'object' ? motionsIn([c]) : []))].filter(Boolean);
      const distinct = [...new Map(mos.map((mo) => [mo.id, mo])).values()];
      if (distinct.length) {
        b = tagChoice(b, after);
        const picks = b.choice.some((c) => c && (c.tagTone === 'for' || c.tagTone === 'against'));
        if (picks && distinct.length === 1 && distinct[0].title) out.push({ text: `THE MOTION: ${distinct[0].title}`, style: 'sys' });
        for (const mo of distinct) out.push(votePreview(mo, distinct.length > 1));
      }
    }
    out.push(b && typeof b === 'object' && !Array.isArray(b) ? walk(b, typeof next === 'function' && next.mo ? next.mo : null) : b);
  }
  return out;
}
function walk(b, mo) {
  const o = { ...b };
  // (An if/else that holds the choice, with the motion after it: the choice inside gets the preview.)
  for (const k of ['then', 'else', 'pass', 'fail']) if (Array.isArray(o[k])) o[k] = addVotePreviews(o[k], Array.isArray(o.choice) ? null : mo);
  if (Array.isArray(o.choice)) o.choice = o.choice.map((c) => (c && typeof c === 'object' ? walk(c, null) : c));
  return o;
}

export const boon = (game, id) => (game.state.m[meterOf(id)] ?? 0) >= 70;
export const sour = (game, id) => (game.state.m[meterOf(id)] ?? 0) < 25;

// ── the COMMITTEE window (hub panel): plain monospace text ──
function barText(v, w = 20) {
  const n = Math.round(Math.max(0, Math.min(100, v)) / 100 * w);
  return '█'.repeat(n) + '░'.repeat(w - n);
}
export function committeeText(game) {
  const s = game.state;
  const out = [];
  const pad = (t, n) => (t.length >= n ? t.slice(0, n) : t + ' '.repeat(n - t.length));
  const head = s.flags.head ? s.name : game.name('spiesskonig');
  out.push(`KÖNIGSSTÄTTEN BAYERN · THE COMMITTEE · ${game.dateShort()}`);
  out.push(`Head of Estate: ${head}${s.flags.head ? '' : '   (you advise)'}`);
  out.push('');
  out.push(`${pad('House König', 18)} ${barText(s.m.honor ?? 0)} ${String(Math.round(s.m.honor ?? 0)).padStart(3)}%  your name in the house`);
  out.push('─'.repeat(78));
  for (const h of HOUSES) {
    const v = Math.round(s.m[h.meter] ?? 0);
    const pts = h.major ? (v >= 65 ? 2 : 0) : (v >= 50 ? 1 : 0);
    const mark = sour(game, h.id) ? ' !' : boon(game, h.id) ? ' +' : '';
    out.push(`${pad(h.name + (h.major ? ' *' : ''), 18)} ${barText(v)} ${String(v).padStart(3)}%  ${pts ? `+${pts}` : '  '}${mark}  ${headName(game, h)}`);
  }
  out.push('─'.repeat(78));
  const avg = average(game);
  const min = yearMinimum(game);
  out.push(`Average of the eight: ${avg.toFixed(1)}%     Approval rating: ${rating(game)} / 10`);
  if (atWar(game)) out.push(`At war. Keep the houses afloat: ${WAR_MIN}% average at Late December.`);
  else if (min != null) out.push(`This year’s minimum: ${min}% average at Late December${avg < min ? `  (${(min - avg).toFixed(1)} short)` : ''}.`);
  else if (s.flags.crowned) out.push(`The goal: a ${NINETY}% average by Late June ${DEADLINE.year}. The turn you reach it, the career ends.`);
  out.push('* major house: 2 points at 65%. Minor houses: 1 point at 50%.   + pleased (70%+)   ! hostile (under 25%)');
  const goals = goalsThisYear(game);
  if (goals.length) {
    out.push('');
    out.push(`THE HOUSES’ RACES FOR ${s.time.year}`);
    for (const g of goals) {
      const st = g.status === 'won' ? '[✓]' : g.status === 'off' ? '[-]' : g.status ? '[✗]' : '[ ]';
      out.push(`  ${st} ${pad(HOUSE_BY_ID[g.house].short, 11)} the ${g.name}${g.status === 'near' ? ' (placed)' : g.status === 'off' ? ' (called off: the war)' : !g.status ? ' (entered)' : ''}`);
    }
  }
  if (s.flags.head) {
    out.push('');
    out.push(`House Treasury: €${Math.round(s.m.treasury ?? 0).toLocaleString()}k`);
  }
  return out.join('\n');
}

// Who sits for a house: Moka takes his father's chair at House Linder (post.js, mokaHead).
const headName = (game, h) => game.name(h.id === 'linder' && game.state.flags.mokaHead ? 'linder' : h.head);

// The COMMITTEE window as rows with bars (hub.js panelBody blocks). committeeText is the same in
// plain text (kept for the tools).
export function committeeView(game) {
  const s = game.state;
  const head = s.flags.head ? s.name : game.name('spiesskonig');
  const avg = average(game);
  const min = yearMinimum(game);
  const blocks = [];
  blocks.push({ head: 'KÖNIGSSTÄTTEN BAYERN', sub: `${game.dateShort()} · Head: ${head}${s.flags.head ? '' : ' · you advise'}` });
  const p = Math.round(s.m.pressure ?? 0);
  blocks.push({ rows: [
    { label: 'House König', sub: 'Honor', value: s.m.honor ?? 0, right: `${Math.round(s.m.honor ?? 0)}%` },
    { label: 'Pressure', sub: p >= 75 ? 'Races and business much worse · 100 breaks you' : p >= 50 ? 'Races and business worse · 100 breaks you' : 'Races and business worse at 50 · 100 breaks you',
      value: p, marks: [50, 75], tone: p >= 50 ? 'down' : null, right: `${p}`, tag: p >= 75 ? '75+' : p >= 50 ? '50+' : null, tagTone: 'down' },
  ] });
  const goal = atWar(game) ? `At war: ${WAR_MIN}% at Late December`
    : min != null ? `Minimum: ${min}% at Late December${avg < min ? ` · ${(min - avg).toFixed(1)} short` : ''}`
    : s.flags.crowned ? `Goal: ${NINETY}% by Late June ${DEADLINE.year}` : null;
  blocks.push({ head: 'THE EIGHT HOUSES', sub: `Average ${avg.toFixed(1)}% · Approval ${rating(game)}/10` });
  blocks.push({ rows: HOUSES.map((h) => {
    const v = Math.round(s.m[h.meter] ?? 0);
    const pts = h.major ? (v >= 65 ? 2 : 0) : (v >= 50 ? 1 : 0);
    const rival = HOUSE_BY_ID[RIVAL[h.id]]?.short;
    const notes = [headName(game, h).split(' ')[0], h.major ? 'major' : null, rival ? `rival ${rival}` : null, wornOut(game, h.id) ? 'seen to' : null].filter(Boolean).join(' · ');
    return { label: h.name, sub: notes, value: v, marks: [h.major ? 65 : 50], tone: sour(game, h.id) ? 'down' : boon(game, h.id) ? 'up' : null,
      right: `${v}%`, tag: pts ? `+${pts}` : sour(game, h.id) ? 'hostile' : boon(game, h.id) ? 'pleased' : null, tagTone: pts || boon(game, h.id) ? 'up' : sour(game, h.id) ? 'down' : null };
  }) });
  if (goal) blocks.push({ text: `${goal}.`, tone: (atWar(game) ? avg < WAR_MIN : min != null && avg < min) ? 'down' : null });
  blocks.push({ text: `Majors score 2 at 65%, minors 1 at 50%. Seeing to one costs its rival ${s.flags.head ? RIVAL_COST : Math.ceil(RIVAL_COST / 2)}. Seen to lately: half.`, tone: 'dim' });
  const goals = goalsThisYear(game);
  if (goals.length) {
    blocks.push({ head: `THE HOUSES’ RACES FOR ${s.time.year}`, sub: 'Win +10 · placed −5 · missed −20' });
    const ST = { won: ['won', 'up'], near: ['placed', 'down'], missed: ['missed', 'down'], off: ['called off: the war', 'dim'] };
    blocks.push({ list: goals.map((g) => {
      const [word, tone] = ST[g.status] || [`entered · ${turnDate(g.turn).label}`, null];
      return { name: HOUSE_BY_ID[g.house].short, desc: `The ${g.name}`, right: word, tone };
    }) });
  }
  const mos = (kp(s).motions || []).slice(-4).reverse();
  if (mos.length) {
    blocks.push({ head: 'THE LAST MOTIONS' });
    blocks.push({ list: mos.map((m) => {
      const n = m.n ?? 0;
      const ag = m.ag ?? 8 - n;
      const count = `${n}–${ag}${m.ab ? `–${m.ab}` : ''}`;
      return { name: m.carried ? 'Carried' : 'Fell', desc: m.title || m.id, right: `${count}${m.won === true ? ' · you won' : m.won === false ? ' · you lost' : ''}`,
        tone: m.won === true ? 'up' : m.won === false ? 'down' : null };
    }) });
  }
  if (s.flags.head) blocks.push({ text: `House Treasury: €${Math.round(s.m.treasury ?? 0).toLocaleString()}k${paidThisYear(game) ? ` · paid out ${paidThisYear(game)}× this year, next costs more` : ''}` });
  return { blocks };
}

// The GOALS window in the hub (path.goal).
export function goalPanel(game) {
  const s = game.state;
  if (s.time.phase === 'pre') return null;
  const avg = average(game);
  const min = yearMinimum(game);
  const items = goalsThisYear(game).map((g) => ({ label: `${HOUSE_BY_ID[g.house].short}: the ${g.name}`, ok: g.status === 'won', failed: g.status === 'near' || g.status === 'missed',
    note: g.status === 'off' ? 'called off: the war' : !g.status ? `entered · ${turnDate(g.turn).label}` : null }));
  if (atWar(game)) items.push({ label: `Keep the houses afloat: ${WAR_MIN}% average`, ok: avg >= WAR_MIN, note: `now ${avg.toFixed(1)}%` });
  else if (min != null) items.push({ label: `Committee average ${min}%+ at Late December`, ok: avg >= min, note: `now ${avg.toFixed(1)}%` });
  else if (s.flags.crowned) items.push({ label: `Committee average ${NINETY}%`, ok: avg >= NINETY, note: `now ${avg.toFixed(1)}% · by Late June ${DEADLINE.year} · ends the career` });
  return {
    title: 'THE HOUSES',
    sub: s.time.phase === 'program' ? `WS Program · Year ${s.time.programYear} · nobody reviews Seat 1` : `Head of Estate · ${s.time.year}`,
    items,
    foot: `Approval rating ${rating(game)}/10 · open COMMITTEE for every house.`,
  };
}
