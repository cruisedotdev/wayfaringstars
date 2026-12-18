// Zugzwang König's career: the committee of Königsstätten Bayern (docs/konig/PLAN.md §1, 18–33,
// 88–104). Königsstätten is nine houses and the Akademi. House König is the head house; the other
// eight sit on the committee, and each has an appeasement meter (0–100, path meters h*).
//
//   rating   0–10: a minor house gives 1 point at 50+, a major one (Beowulf, Fritz) 2 points at 65+.
//   average  of the eight. At Late December it must be at least the year's minimum (50 / 55 / 65),
//            or the run ends. After the Program the goal is a 90 average, by Late June 2006.
//   decay    while Spießkönig lives, −1 every two months, only for a house nobody has done anything
//            for in four months. Once König is Head: −1 every two months for all, −1 a month more for
//            the neglected ones, −1 a month more at war. Easy halves it.
//   goals    every January three houses each name a G1 she can run this year. Win it: +8. Second or
//            third: −5. Anything else, or not running it: −15.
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
    domain: 'Security, the knights, the guard. Owns the satellite school.',
    likes: 'Wins, the bigger the better. Strength. A leash on anything dangerous.' },
  { id: 'fritz', meter: 'hFritz', name: 'House Fritz', short: 'Fritz', head: 'margarethe', major: true, start: 45,
    domain: 'Politics and the press.',
    likes: 'Big international wins. A clean name. Being told first.' },
  { id: 'linder', meter: 'hLinder', name: 'House Linder', short: 'Linder', head: 'anselm', start: 60,
    domain: 'Training. The Linder contract is four generations old.',
    likes: 'Hard training. Time with Moka.' },
  { id: 'muller', meter: 'hMuller', name: 'House Müller', short: 'Müller', head: 'konrad', start: 50,
    domain: 'Race theory. The debuffing codex: how to take a field apart.',
    likes: 'Beating the world’s best. Wins that look like the codex.' },
  { id: 'asche', meter: 'hAsche', name: 'House Asche', short: 'Asche', head: 'ilse', start: 45,
    domain: 'Theory outside the track: the school, the doctors, the books.',
    likes: 'Study. Chess. A careful head.' },
  { id: 'schulz', meter: 'hSchulz', name: 'House Schulz', short: 'Schulz', head: 'walburga', start: 55,
    domain: 'Service: kitchens, stables, laundry, the staff who keep the Institute running.',
    likes: 'Being treated decently. A sober Head.' },
  { id: 'auzmuerzer', meter: 'hAuz', name: 'House Auzmuerzer', short: 'Auzmuerzer', head: 'ottokar', start: 40,
    domain: 'Transport, logistics and uniforms.',
    likes: 'Racing abroad. Money spent through them.' },
  { id: 'geriat', meter: 'hGeriat', name: 'House Geriat', short: 'Geriat', head: 'hedwig', start: 35,
    domain: 'The archives and tradition. Keepers of the codex.',
    likes: 'German races. The old ways. Blood.' },
];
export const HOUSE_IDS = HOUSES.map((h) => h.id);
export const HOUSE_BY_ID = Object.fromEntries(HOUSES.map((h) => [h.id, h]));
export const meterOf = (id) => HOUSE_BY_ID[id]?.meter;

// The year minimums (Late December) and the goal after the Program.
export const YEAR_MIN = { 2002: 50, 2003: 55, 2004: 65 };
export const WAR_MIN = 40;
export const NINETY = 90;
export const DEADLINE = { year: 2006, turn: 11 }; // Late June 2006

// Path meters for the eight houses: hidden in CONDITION (the COMMITTEE window shows them).
export function houseMeters() {
  return Object.fromEntries(HOUSES.map((h) => [h.meter, {
    label: h.short, min: 0, max: 100, display: 'hidden', chip: true, start: h.start,
    desc: `${h.name}: how pleased the house is with you. ${h.domain}`,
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
// The minimum for this year's Late December, or null (after the Program: the 90 is the goal).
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
// year's minimum, the 90 by Late June 2006. Only what isn't met yet.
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
    out.push({ head: 'DEADLINE', away, label: `${NINETY}% committee average by Late June ${DEADLINE.year}. Now ${avg.toFixed(1)}%.` });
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
    if (run?.place === 1) { g.status = 'won'; out.push({ goal: g, delta: 8, text: `${h.name} asked for the ${g.name}, and you won it.` }); }
    else if (run && run.place <= 3) { g.status = 'near'; out.push({ goal: g, delta: -5, text: `${h.name} asked for the ${g.name}. ${run.place === 2 ? 'Second' : 'Third'} isn’t what they asked for.` }); }
    else { g.status = 'missed'; out.push({ goal: g, delta: -15, text: run ? `${h.name} asked for the ${g.name}. You finished ${run.place}th.` : `${h.name} asked for the ${g.name}. You didn’t run it.` }); }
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
      // Every other month for all of them; every month for the neglected; more at war.
      let v = s.time.turn % 4 === 1 ? -1 : 0;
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
  let v = 30 + 4 * rating(game);
  if (s.flags.zRoute === 'leash' && !s.flags.leashUnpaid) v -= 25;
  if (atWar(game)) v -= 20;
  return v;
}

// ── boons ──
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
  out.push(`Head of Estate: ${head}${s.flags.head ? '' : '   (you advise; she decides)'}`);
  out.push('');
  out.push(`${pad('House König', 18)} ${barText(s.m.honor ?? 0)} ${String(Math.round(s.m.honor ?? 0)).padStart(3)}%  your name in the house`);
  out.push('─'.repeat(78));
  for (const h of HOUSES) {
    const v = Math.round(s.m[h.meter] ?? 0);
    const pts = h.major ? (v >= 65 ? 2 : 0) : (v >= 50 ? 1 : 0);
    const mark = sour(game, h.id) ? ' !' : boon(game, h.id) ? ' +' : '';
    out.push(`${pad(h.name + (h.major ? ' *' : ''), 18)} ${barText(v)} ${String(v).padStart(3)}%  ${pts ? `+${pts}` : '  '}${mark}  ${game.name(h.head)}`);
  }
  out.push('─'.repeat(78));
  const avg = average(game);
  const min = yearMinimum(game);
  out.push(`Average of the eight: ${avg.toFixed(1)}%     Approval rating: ${rating(game)} / 10`);
  if (atWar(game)) out.push(`At war. Keep the houses afloat: ${WAR_MIN}% average at Late December.`);
  else if (min != null) out.push(`This year’s minimum: ${min}% average at Late December${avg < min ? `  (${(min - avg).toFixed(1)} short)` : ''}.`);
  else if (s.flags.crowned) out.push(`The goal: a ${NINETY}% average by Late June ${DEADLINE.year}.`);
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
  else if (s.flags.crowned) items.push({ label: `Committee average ${NINETY}%`, ok: avg >= NINETY, note: `now ${avg.toFixed(1)}% · by Late June ${DEADLINE.year}` });
  return {
    title: 'THE HOUSES',
    sub: s.time.phase === 'program' ? `WS Program · Year ${s.time.programYear} · nobody reviews Seat 1` : `Head of Estate · ${s.time.year}`,
    items,
    foot: `Approval rating ${rating(game)}/10 · open COMMITTEE for every house.`,
  };
}
