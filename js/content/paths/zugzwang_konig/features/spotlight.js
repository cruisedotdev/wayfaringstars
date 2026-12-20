// Zugzwang König, round three (docs/konig/PLAN.md §5, 132, 136, 137): the spotlight. Three things
// that put stakes and a story on the racing, which she'd otherwise win without noticing:
//
//   Challengers (132)   each season (spring = Jan–Jun, autumn = Jul–Dec) one named runner goes after
//                       her in public: a scene when she says it (spotlight_text.js), her meetings
//                       with König marked (THIS MORNING, the race-day labels, THE RECORD window),
//                       and stakes. A meeting is a G1 she'd run anyway, or one that suits her (A on
//                       the surface and distance), up to three a season: she's put in the field.
//                       Beating her: Honor +2, her houses up, Pressure −2. Losing to her: Pressure
//                       +3 (+5 if she won the race), Honor −1. She runs those races stronger: +3% a
//                       season she's come back, +1.5% for each meeting she's lost to König this
//                       season, at most +8% (chBoost). A clean season (König beat her in every
//                       meeting, two or more) is Honor +2 and Pressure −3; a losing one Pressure +2.
//   Streaks (136)       her unbeaten run, carried over from 2001. At 5, 10, 15, 20… Honor and a little
//                       Pressure off; past 14 (Zwischenzug's run, the house record) a note from her
//                       grandmother. A loss ends it: Pressure +0.6 × the run (2 to 12), never past
//                       90 from that alone. A did-not-finish doesn't count either way.
//                       Records: the widest winning margin a G1 has seen (bookFor: a seeded mark of
//                       8–16 lengths, then hers), Honor +2; the same race won in consecutive years
//                       (Honor +1 from three). The sim has no race times, so margins it is.
//   The press (137)     after the races that matter (a challenger, a house race, any G1 she loses,
//                       G1 wins with something to say, now and then a plain one): a question about
//                       what just happened, three answers that move the houses (and sometimes Honor,
//                       Pressure or a bond), and "Say nothing", always (Fritz −1, Pressure −2). It
//                       plays after the race, or the next turn if a story scene took that moment.
//
// State: s.kp.spot (see spot() below). No flags, so no other file reads it. Event ids konig.spot.*.
import { SeededRNG } from '../../../../engine/rng.js';
import { applyEffects } from '../../../../engine/effects.js';
import { fieldFor } from '../../../../engine/world.js';
import { agesOk } from '../../../../engine/races.js';
import { retireYear } from '../../../../engine/conditions.js';
import { turnDate } from '../../../../engine/calendar.js';
import * as C from '../committee.js';
import { PRESS, SILENCE, PRESS_INTRO, PRESS_LATE, MEET, declarations } from './spotlight_text.js';

// ───────────────────────── state ─────────────────────────

const kp = (s) => (s.kp ||= { goals: [], last: {}, touch: {} });
export function spot(s) {
  const k = kp(s);
  return (k.spot ||= {
    streak: null, best: 0, bestYear: null, // the unbeaten run (null until counted from her record)
    zz: false, // passed Zwischenzug's 14
    season: null, ch: null, hist: {}, // the challenger this season, and every season before
    book: {}, records: [], // the race records: { raceId: { L, y, hers } }, and her list
    press: null, pressAt: -99, asked: [], // the next conference, the last one, the questions used
    live: null, fSave: null, // the meeting being run now; a challenger's form while it runs
  });
}

const seasonOf = (s) => `${s.time.year}${s.time.turn < 12 ? 'a' : 'b'}`;
const seasonName = (key) => `${key.endsWith('a') ? 'Spring' : 'Autumn'} ${key.slice(0, 4)}`;
const lengths = (L) => {
  const q = Math.round(L * 4);
  const whole = Math.floor(q / 4);
  const frac = ['', '¼', '½', '¾'][q % 4];
  return `${whole || ''}${frac || (whole ? '' : '0')}`;
};
const DEATH_ABS = 37; // Late July 2003 (mother.js konig.mother.death)

// ───────────────────────── challengers ─────────────────────────

// Who can come for her, and the houses that care when she beats them (houses up, never down).
export const CHALLENGERS = {
  venus: { houses: { fritz: 2, beowulf: 2 } },
  manowar: { houses: { fritz: 3 } },
  flight: { houses: { asche: 2, linder: 1 } },
  providence: { houses: { auzmuerzer: 2, fritz: 1 } },
  orfevre: { houses: { geriat: 2, muller: 1 } },
};
const MAX_MEET = 3;
// How much stronger a challenger runs against her: her usual self the first season, more every
// season she comes back, and a little more after each meeting she's lost to König this season
// (× her stats, on top of the difficulty's rival scaling).
export function chBoost(sp, id) {
  const h = sp.hist[id] || { seasons: 0 };
  const ch = sp.ch?.id === id ? sp.ch : null;
  return Math.min(1.08, 1 + 0.03 * h.seasons + 0.015 * (ch?.beat || 0));
}

function npcActive(game, id) {
  const s = game.state;
  const npc = s.world?.npcs?.[id];
  if (!npc || npc.ret) return false;
  if (npc.out && s.time.year < npc.out) return false;
  if (npc.hurtT && s.world.t < npc.hurtT) return false;
  const ra = retireYear(game, id);
  return !(ra && s.time.year > ra);
}
// Her kind of race, if she has to go out of her way for it: A on the surface and the distance.
function fits(game, id, race) {
  const npc = game.state.world?.npcs?.[id];
  if (!npc || race.generated) return false;
  const A = game.content.apt;
  return (A[npc.apt[race.surface]] ?? 0) * (A[npc.apt[race.distCat]] ?? 0) >= 0.99;
}
// She'd be in it anyway: today's field (drawn and cached for the turn), or, further out, her
// schedule for the year, or a trip the path sends her on (Venus to Japan).
function natural(game, id, race) {
  const s = game.state;
  if (race.turn === s.time.turn) return fieldFor(game, race).includes(id);
  if (game.content.cast[id]?.racer?.schedule?.[s.time.year]?.includes(race.id)) return true;
  return !!game.path.castTravels?.(game, id, race);
}

function candidates(game) {
  const s = game.state;
  const f = s.flags;
  const post = s.time.phase === 'post';
  const war = C.atWar(game);
  const out = [];
  const add = (id, w) => { if (w > 0 && npcActive(game, id)) out.push({ id, w }); };
  // Venus: not sidelined, not lost at Strasbourg, not hers, and not while Germany fights France.
  if (!f.sic_venus && !f.venusLeft && f.partner !== 'venus' && !f.warStage && !war) add('venus', 3);
  // Man O' War comes for her when she's been boring.
  add('manowar', (f.mowBored || 0) >= 2 || f.mowDropped ? 5 : 2);
  if (!post) add('flight', s.time.year === 2002 ? 2 : 1);
  add('providence', 1.5);
  if (post && !war) add('orfevre', 2);
  return out;
}

// The season's challenger. The first two are set (Flight in the spring classics of 2002, then Man
// O' War after the Takarazuka); after that, by weight, never the same one twice running.
function pickChallenger(game) {
  const s = game.state;
  const sp = spot(s);
  const key = seasonOf(s);
  const list = candidates(game);
  const last = sp.lastCh;
  let id = null;
  if (key === '2002a' && list.some((x) => x.id === 'flight')) id = 'flight';
  else if (key === '2002b' && list.some((x) => x.id === 'manowar')) id = 'manowar';
  else {
    const pool = list.filter((x) => x.id !== last);
    const use = pool.length ? pool : list;
    if (use.length) {
      const rng = new SeededRNG(`spot-ch-${s.seed}-${key}`);
      let t = rng.next() * use.reduce((a, x) => a + x.w, 0);
      id = (use.find((x) => (t -= x.w) <= 0) || use[use.length - 1]).id;
    }
  }
  sp.season = key;
  sp.ch = id ? { id, key, back: (sp.hist[id]?.seasons || 0) > 0, declared: false, at: s.absTurn, meetings: [], met: 0, beat: 0, lost: 0, done: [] } : null;
  if (id) sp.lastCh = id;
}

// When a season's challenger is picked: Late January / Late July, and in 2003 not before September
// (her mother's death and the funeral).
const pickDue = (s) => s.time.phase !== 'pre' && s.time.turn % 12 >= 1 && !(s.time.year === 2003 && s.time.turn >= 12 && s.time.turn < 16);

// A meeting: a G1 this season that she'd run anyway, or that suits her well enough to go out of
// her way for, among the first three marked.
function isMeeting(game, race) {
  const s = game.state;
  const ch = spot(s).ch;
  if (!ch || ch.key !== seasonOf(s) || race.grade !== 'G1') return false;
  if (!npcActive(game, ch.id)) return false;
  if (ch.meetings.includes(race.id)) return true;
  const npc = s.world.npcs[ch.id];
  return ch.meetings.length < MAX_MEET && agesOk(race.ages, npc.cy) && (natural(game, ch.id, race) || fits(game, ch.id, race));
}

// Season over (turn end, Late June / Late December): the tally, and she comes back stronger.
function closeSeason(game) {
  const s = game.state;
  const sp = spot(s);
  const ch = sp.ch;
  if (!ch || ch.closed) return null;
  ch.closed = true;
  const h = (sp.hist[ch.id] ||= { seasons: 0, met: 0, beat: 0, lost: 0 });
  h.seasons += 1; h.met += ch.met; h.beat += ch.beat; h.lost += ch.lost;
  const name = game.name(ch.id);
  if (!ch.met) { game.notice(`THE SEASON · ${name} never met you.`); return null; }
  const eff = { m: {} };
  let tail = '';
  if (ch.met >= 2 && ch.beat === ch.met) { eff.m.honor = 2; eff.m.pressure = -3; tail = ' Honor +2, Pressure −3.'; }
  else if (ch.lost > ch.beat) {
    const n = Math.min(2, Math.max(0, pCap(game) - pUsed(sp, s)));
    if (n) { eff.m.pressure = n; usePressure(sp, s, n); }
    tail = n ? ` Pressure +${n}.` : '';
  }
  game.notice(`THE SEASON · ${name}: you beat her ${ch.beat} of ${ch.met}.${tail}`, ch.lost > ch.beat ? 'bad' : 'good');
  return eff;
}

// ───────────────────────── the streak ─────────────────────────

const MILESTONES = [5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 100];
// What the spotlight may add to Pressure in one turn, all told (the streak, the challenger, the
// press): on top of mech.js's own loss (up to +14) one race never comes to +20. Less at war.
const P_CAP = 5;
const P_CAP_WAR = 3;
const pCap = (game) => (C.atWar(game) ? P_CAP_WAR : P_CAP);
// Pressure the spotlight has already added this turn.
const pUsed = (sp, s) => (sp.pAt?.abs === s.absTurn ? sp.pAt.n : 0);
function usePressure(sp, s, n) {
  sp.pAt = { abs: s.absTurn, n: pUsed(sp, s) + n };
}
const ZZ_RUN = 14; // Zwischenzug König's unbeaten run, the house record
function countStreak(s) {
  let n = 0;
  for (let i = s.career.races.length - 1; i >= 0; i--) {
    const r = s.career.races[i];
    if (r.dnf) continue;
    if (r.place !== 1) break;
    n += 1;
  }
  return n;
}
function ensureStreak(s) {
  const sp = spot(s);
  if (sp.streak == null) { sp.streak = countStreak(s); sp.best = sp.streak; sp.bestYear = s.time.year; }
  return sp;
}
// A Pressure hit that never takes her past 90 by itself (mech.js spike, with a higher roof).
function hit(s, n) {
  const p = s.m.pressure ?? 0;
  const to = Math.max(p, Math.min(90, p + n));
  return to - p;
}

// ───────────────────────── records ─────────────────────────

// The mark a G1 starts with: the widest winning margin in its book, 8 to 16 lengths (4 more over
// 2,400 meters), seeded per race, the same in every run.
function bookFor(sp, race) {
  if (!sp.book[race.id]) {
    const r = new SeededRNG(`spot-book-${race.id}`).next();
    sp.book[race.id] = { L: 8 + Math.floor(r * 17) / 2 + (race.distance > 2400 ? 4 : 0), y: null, hers: false };
  }
  return sp.book[race.id];
}
// The same race won in consecutive years, up to this one (her 2001 counts).
function inARow(s, raceId) {
  const years = new Set(s.career.races.filter((r) => r.raceId === raceId && r.place === 1 && !r.dnf).map((r) => r.year));
  let n = 0;
  for (let y = s.time.year; years.has(y); y--) n += 1;
  return n;
}

// ───────────────────────── race day ─────────────────────────

// Before the field is drawn (rule 'raceBefore'): a meeting puts the challenger in the field, at
// her boosted strength until the result is in.
function beforeRace(game, race) {
  const s = game.state;
  const sp = spot(s);
  restoreForm(s);
  sp.live = null;
  if (!isMeeting(game, race)) return;
  const ch = sp.ch;
  if (!ch.meetings.includes(race.id)) ch.meetings.push(race.id);
  const list = fieldFor(game, race) && s.world.fields[race.id];
  if (!list) return;
  if (!list.includes(ch.id)) {
    const size = ({ G1: 16, G2: 14, G3: 14 }[race.grade] || 12) - 1;
    if (list.length >= size) list.splice(size - 1);
    const at = new SeededRNG(`spot-gate-${s.seed}-${s.absTurn}`).int(0, list.length);
    list.splice(at, 0, ch.id);
  }
  const npc = s.world.npcs[ch.id];
  const was = npc.f;
  const set = Math.round((was ?? 1) * chBoost(sp, ch.id) * 1000) / 1000;
  npc.f = set;
  sp.fSave = { id: ch.id, was: was ?? null, set };
  sp.live = { id: ch.id, raceId: race.id, abs: s.absTurn, back: ch.back || ch.met > 0 };
}
// Put her form back (the drift may have moved it since: then leave the drift's value).
function restoreForm(s) {
  const sp = spot(s);
  const fs = sp.fSave;
  if (!fs) return;
  const npc = s.world?.npcs?.[fs.id];
  if (npc && npc.f === fs.set) { if (fs.was == null) delete npc.f; else npc.f = fs.was; }
  sp.fSave = null;
}

// After the result (rule 'raceResult': the margins are in s.lastPlayerRun by then). → effects
function afterRace(game, rec, race) {
  const s = game.state;
  const sp = ensureStreak(s);
  restoreForm(s);
  if (!rec || s.time.phase === 'pre') return null;
  const eff = { m: {} };
  const add = (k, v) => { if (v) eff.m[k] = (eff.m[k] || 0) + v; };
  const notes = [];
  const won = rec.place === 1;
  const p = { abs: s.absTurn, raceId: rec.raceId, name: rec.name, grade: rec.grade, place: rec.place, won, field: rec.field, cast: rec.cast || {} };

  // The streak.
  if (!rec.dnf) {
    if (won) {
      sp.streak += 1;
      if (sp.streak > sp.best) { sp.best = sp.streak; sp.bestYear = s.time.year; }
      p.streak = sp.streak;
      if (MILESTONES.includes(sp.streak)) {
        const hon = sp.streak >= 15 ? 3 : 2;
        const pr = sp.streak >= 15 ? 5 : 3;
        add('honor', hon); add('pressure', -pr);
        p.milestone = sp.streak;
        notes.push([`UNBEATEN IN ${sp.streak}. Honor +${hon}, Pressure −${pr}.`, 'good']);
      }
      if (sp.streak === ZZ_RUN + 1 && !sp.zz) {
        sp.zz = true;
        p.zz = true;
        eff.m.hGeriat = (eff.m.hGeriat || 0) + 3;
        eff.mail = { from: 'zwischenzug', text: '“Fifteen. I had fourteen, and I lost the fifteenth because I was thinking about the fifteenth. Hedwig Geriat telephoned to tell me about yours. She was very pleased. I am telling you so you know who is counting. Z. K.”' };
        notes.push([`${sp.streak} straight: a new house record. Geriat +3.`, 'big']);
      }
    } else {
      const n = sp.streak;
      if (n >= 3) {
        const h = hit(s, Math.min(12, Math.max(2, Math.round(n * 0.6))));
        add('pressure', h);
        if (n >= 10) add('worth', -1);
        p.broke = n;
        notes.push([`The streak ends at ${n}. Pressure +${h}${n >= 10 ? ', Self-worth −1' : ''}.`, 'bad']);
      }
      sp.streak = 0;
    }
  }

  // Records: the widest margin the race has seen, and the same race again.
  if (won && !rec.dnf && !race.generated) {
    const run = s.lastPlayerRun?.raceId === rec.raceId ? s.lastPlayerRun.result : null;
    const second = run?.find((r) => r.place === 2);
    const L = second ? second.gapM / 2.4 : 0;
    p.margin = L;
    if (L > (sp.widest?.L ?? 0)) sp.widest = { L: Math.round(L * 4) / 4, name: rec.name, year: s.time.year };
    const b = rec.grade === 'G1' ? bookFor(sp, race) : null;
    if (b && L > b.L + 0.01) {
      const old = b.L;
      const mine = b.hers;
      b.L = Math.round(L * 4) / 4; b.y = s.time.year; b.hers = true;
      add('honor', 2);
      p.record = lengths(b.L);
      sp.records = sp.records.filter((x) => !(x.kind === 'margin' && x.raceId === rec.raceId));
      sp.records.push({ kind: 'margin', raceId: rec.raceId, name: rec.name, year: s.time.year, L: b.L });
      notes.push([`RACE RECORD · The ${rec.name} by ${lengths(b.L)} lengths (old mark ${lengths(old)}${mine ? ', yours' : ''}). Honor +2.`, 'big']);
    }
    const row = inARow(s, rec.raceId);
    if (row >= 2) {
      p.row = row;
      if (row >= 3) add('honor', 1);
      const old = sp.records.find((x) => x.kind === 'row' && x.raceId === rec.raceId);
      if (old) { old.n = Math.max(old.n, row); old.year = s.time.year; } else sp.records.push({ kind: 'row', raceId: rec.raceId, name: rec.name, year: s.time.year, n: row });
      notes.push([row === 2 ? `The ${rec.name}, two years running.` : `The ${rec.name}, ${row} years running. Honor +1.`, 'good']);
    }
  }

  // The challenger.
  const live = sp.live && sp.live.abs === s.absTurn && sp.live.raceId === rec.raceId ? sp.live : null;
  sp.live = null;
  if (live && sp.ch?.id === live.id) {
    const ch = sp.ch;
    const theirs = p.cast[live.id];
    const name = game.name(live.id);
    if (theirs && !rec.dnf) {
      ch.met += 1;
      p.ch = live.id;
      p.chFirst = !live.back;
      if (rec.place < theirs) {
        ch.beat += 1;
        ch.done.push({ raceId: rec.raceId, name: rec.name, won: true });
        p.chBeat = true;
        add('honor', 2); add('pressure', -2);
        for (const [h, v] of Object.entries(CHALLENGERS[live.id].houses)) add(C.meterOf(h), v);
        notes.push([`You beat ${name}. Honor +2, Pressure −2, ${houseNums(CHALLENGERS[live.id].houses)}.`, 'good']);
      } else {
        ch.lost += 1;
        ch.done.push({ raceId: rec.raceId, name: rec.name, won: false });
        p.chLost = true;
        p.chWon = theirs === 1;
        const pr = theirs === 1 ? 5 : 3;
        add('pressure', pr); add('honor', -1);
        notes.push([`${name} ${theirs === 1 ? 'won it' : 'beat you'}. Honor −1, Pressure +${pr}.`, 'bad']);
      }
    } else ch.done.push({ raceId: rec.raceId, name: rec.name, won: null });
  }

  // The press: only the ones that matter.
  const goal = C.goalsThisYear(game).find((g) => g.race === rec.raceId);
  if (goal) p.house = goal.house;
  if (!rec.dnf && (rec.grade === 'G1' || goal || p.ch)) {
    const must = !!(p.ch || goal || !won || p.broke >= 5 || p.record || p.milestone >= 10 || p.zz);
    const first = rec.grade === 'G1' && won && !s.career.races.some((r) => r !== rec && r.year === s.time.year && r.grade === 'G1' && r.place === 1);
    const roll = new SeededRNG(`spot-press-${s.seed}-${s.absTurn}`).next();
    const go = must || ((first || p.milestone || p.row >= 2) && roll < 0.7) || roll < 0.3;
    if (go && (must || s.absTurn - sp.pressAt >= 3)) sp.press = p;
  }

  // Held to the cap (see P_CAP).
  const up = Math.max(0, eff.m.pressure || 0);
  const room = Math.max(0, pCap(game) - pUsed(sp, s));
  if (up > room) {
    eff.m.pressure -= up - room;
    if (!eff.m.pressure) delete eff.m.pressure;
    notes.push([`Pressure from this race held to +${room}.`, 'info']);
  }
  if (up) usePressure(sp, s, Math.min(up, room));
  for (const [t, kind] of notes) game.notice(t, kind);
  return eff;
}

// "Fritz +2, Beowulf +2"
const signed = (v) => `${v > 0 ? '+' : '−'}${Math.abs(v)}`;
const houseNums = (hs) => Object.entries(hs).map(([h, v]) => `${C.HOUSE_BY_ID[h].short} ${signed(v)}`).join(', ');

// ───────────────────────── the press ─────────────────────────

// The questions that fit what just happened, by how much they're about it: the challenger, then
// the race's own news, then her life, then the plain ones. Unused first; weighted 8 / 4 / 2 / 1.
function pickQuestion(game, p) {
  const s = game.state;
  const sp = spot(s);
  const ok = PRESS.filter((q) => { try { return q.when(game, p); } catch (e) { return false; } });
  if (!ok.length) return null;
  let fresh = ok.filter((q) => !sp.asked.includes(q.id));
  if (!fresh.length) {
    // Everything that fits has been asked: the plain ones can come round again.
    sp.asked = sp.asked.filter((id) => !ok.some((q) => q.id === id && (q.tier ?? 1) <= 1));
    fresh = ok.filter((q) => !sp.asked.includes(q.id));
    if (!fresh.length) fresh = ok;
  }
  const W = { 4: 8, 3: 4, 2: 2, 1: 1 };
  const rng = new SeededRNG(`spot-q-${s.seed}-${s.absTurn}`);
  // Mostly the most pointed question there is; now and then anything that fits.
  const top = Math.max(...fresh.map((q) => q.tier ?? 1));
  if (top >= 3 && rng.next() < 0.75) fresh = fresh.filter((q) => (q.tier ?? 1) === top);
  let t = rng.next() * fresh.reduce((a, q) => a + W[q.tier ?? 1], 0);
  return fresh.find((q) => (t -= W[q.tier ?? 1]) <= 0) || fresh[fresh.length - 1];
}

const NAMES = { pressure: 'Pressure', honor: 'Honor', stress: 'Stress', worth: 'Self-worth' };
// A person's short name, as the game shows it ('FLIGHT' → 'Flight').
const shortName = (game, id) => {
  const sh = game.content.cast[id]?.short;
  return sh ? sh.toLowerCase().replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toUpperCase()) : game.name(id);
};
// "Beowulf +2, Schulz −1, Pressure +2."
function hintFor(game, a) {
  const out = [
    ...Object.entries(a.houses || {}).filter(([, v]) => v).map(([h, v]) => `${C.HOUSE_BY_ID[h].short} ${signed(v)}`),
    ...Object.entries(a.m || {}).filter(([, v]) => v).map(([k, v]) => `${NAMES[k] || k} ${signed(v)}`),
    ...Object.entries(a.bond || {}).filter(([, v]) => v).map(([id, v]) => `${shortName(game, id)} ${signed(v)}`),
  ];
  return out.length ? `${out.join(', ')}.` : null;
}

function fill(text, game, p) {
  if (typeof text === 'function') return text(game, p);
  return text
    .replaceAll('{race}', p.name)
    .replaceAll('{ch}', p.ch ? game.name(p.ch) : '')
    .replaceAll('{chShort}', p.ch ? game.name(p.ch).split(' ')[0] : '')
    .replaceAll('{n}', String(p.streak ?? p.broke ?? ''))
    .replaceAll('{broke}', String(p.broke ?? ''))
    .replaceAll('{record}', p.record || '')
    .replaceAll('{row}', String(p.row ?? ''))
    .replaceAll('{house}', p.house ? C.HOUSE_BY_ID[p.house].name : '')
    .replaceAll('{place}', ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'][p.place] || `${p.place}th`);
}

export function pressBeats(game, late = false) {
  const s = game.state;
  const sp = spot(s);
  const p = sp.press;
  if (!p) return [];
  sp.press = null;
  sp.pressAt = s.absTurn;
  const q = pickQuestion(game, p);
  if (!q) return [];
  // An answer can't take Pressure past what the race already added (P_CAP).
  const room = Math.max(0, pCap(game) - pUsed(sp, s));
  const pressM = (m = {}) => { const o = { ...m }; if (o.pressure > 0) { o.pressure = Math.min(o.pressure, room); if (!o.pressure) delete o.pressure; } return o; };
  sp.asked.push(q.id);
  const rng = new SeededRNG(`spot-intro-${s.seed}-${s.absTurn}`);
  const pick = (arr) => arr[Math.floor(rng.next() * arr.length)];
  const where = s.time.phase === 'post' ? 'post' : 'program';
  const intro = late ? pick(PRESS_LATE) : pick(PRESS_INTRO[where]);
  const resolve = (a) => {
    const houses = typeof a.houses === 'function' ? a.houses(game, p) : (a.houses || {});
    return { ...a, houses, m: pressM(a.m) };
  };
  const opts = q.a.filter((a) => !a.if || a.if(game, p)).map(resolve).map((a) => ({
    text: fill(a.t, game, p),
    hint: hintFor(game, a),
    do: { m: { ...C.H(a.houses), ...a.m }, ...(a.bond ? { bond: a.bond } : {}), fn: () => { if (a.m.pressure > 0) usePressure(sp, s, a.m.pressure); } },
    then: (a.then || []).map((l) => fill(l, game, p)),
  }));
  opts.push({ text: 'Say nothing.', hint: 'Fritz −1, Pressure −2.', do: { m: { hFritz: -1, pressure: -2 } }, then: [pick(SILENCE)] });
  return [
    fill(intro, game, p),
    `reporter: ${fill(q.q, game, p)}`,
    { prompt: q.prompt ? fill(q.prompt, game, p) : 'The room waits.', choice: opts },
  ];
}

// ───────────────────────── THIS MORNING ─────────────────────────

function morningLines(game) {
  const s = game.state;
  const sp = spot(s);
  const ch = sp.ch;
  const out = [];
  const y = s.time.year;
  const entries = (s.career.entries || []).filter((e) => e.year === y && e.turn >= s.time.turn && e.turn <= s.time.turn + 2);
  if (ch && ch.key === seasonOf(s)) {
    const name = game.name(ch.id);
    for (const e of entries.sort((a, b) => a.turn - b.turn)) {
      const race = game.content.calendar.byId[e.raceId];
      if (!race || (e.turn < 12) !== (s.time.turn < 12)) continue;
      if (!ch.meetings.includes(race.id)) {
        if (!isMeeting(game, race)) continue;
        ch.meetings.push(race.id);
      }
      if (!npcActive(game, ch.id)) { out.push(`CHALLENGER · ${name} is hurt: out of the ${race.name}.`); continue; }
      out.push(e.turn === s.time.turn
        ? `CHALLENGER · Today: the ${race.name}, against ${name}.`
        : `CHALLENGER · ${name}: the ${race.name}, ${turnDate(e.turn).label}.`);
    }
  }
  if (entries.some((e) => e.turn === s.time.turn) && (sp.streak ?? 0) >= 3) out.push(`UNBEATEN · ${sp.streak} straight. A loss: Pressure +${Math.min(pCap(game), Math.min(12, Math.max(2, Math.round(sp.streak * 0.6))))}${sp.streak >= 10 ? ', Self-worth −1' : ''}.`);
  return out;
}

// ───────────────────────── THE RECORD window ─────────────────────────

function recordView(game) {
  const s = game.state;
  const sp = ensureStreak(s);
  const blocks = [];
  const next = MILESTONES.find((m) => m > sp.streak);
  blocks.push({ head: 'THE RECORD', sub: game.dateShort() });
  blocks.push({ list: [
    { name: 'Unbeaten', desc: next ? `next mark: ${next}` : '', right: `${sp.streak} straight`, tone: sp.streak >= 5 ? 'up' : null },
    { name: 'Best run', desc: sp.bestYear ? `${sp.bestYear}` : '', right: `${sp.best}` },
    { name: 'House record', desc: sp.zz ? 'yours' : 'Zwischenzug König', right: `${Math.max(ZZ_RUN, sp.zz ? sp.best : 0)}` },
    ...(sp.widest ? [{ name: 'Widest win', desc: `the ${sp.widest.name}, ${sp.widest.year}`, right: `${lengths(sp.widest.L)} lengths` }] : []),
  ] });
  blocks.push({ text: `At 5, 10, 15 and on: Honor +2, Pressure −3 (from 15: Honor +3, Pressure −5). A loss after 3+ wins: Pressure up to +${pCap(game)}.`, tone: 'dim' });
  const ch = sp.ch && sp.ch.key === seasonOf(s) ? sp.ch : null;
  if (ch) {
    const name = game.name(ch.id);
    const h = sp.hist[ch.id];
    blocks.push({ head: 'THIS SEASON', sub: `${seasonName(seasonOf(s))} · ${name}${h?.seasons ? ', back again' : ''} · ${ch.met ? `beat her ${ch.beat} of ${ch.met}` : 'not met yet'}` });
    const rows = [
      ...ch.done.map((d) => ({ name: `the ${d.name}`, desc: d.won ? 'You beat her.' : d.won === false ? 'She beat you.' : 'She didn’t run.', tone: d.won ? 'up' : d.won === false ? 'down' : 'dim' })),
      ...ch.meetings.filter((id) => !ch.done.some((d) => d.raceId === id)).map((id) => {
        const race = game.content.calendar.byId[id];
        const gone = race && race.turn < s.time.turn;
        return { name: `the ${race?.name || id}`, desc: gone ? 'Not met.' : 'To come.', right: race ? turnDate(race.turn).label : '', tone: gone ? 'dim' : null };
      }),
    ];
    if (rows.length) blocks.push({ list: rows });
    blocks.push({ text: `Beat her: Honor +2, Pressure −2, ${houseNums(CHALLENGERS[ch.id].houses)}. Lose: Honor −1, Pressure +3 (+5 if she wins).`, tone: 'dim' });
  } else blocks.push({ head: 'THIS SEASON', sub: `${seasonName(seasonOf(s))} · no challenger yet` });
  const past = Object.entries(sp.hist).filter(([, h]) => h.met);
  if (past.length) {
    blocks.push({ head: 'CHALLENGERS' });
    blocks.push({ list: past.map(([id, h]) => ({ name: game.name(id), desc: `${h.seasons} season${h.seasons > 1 ? 's' : ''}`, right: `beat her ${h.beat} of ${h.met}`, tone: h.beat < h.lost ? 'down' : null })) });
  }
  if (sp.records.length) {
    blocks.push({ head: 'RECORDS' });
    blocks.push({ list: sp.records.slice(-10).map((r) => ({
      name: r.name, desc: `${r.year} · ${r.kind === 'margin' ? 'widest win' : 'in a row'}`, right: r.kind === 'margin' ? `${lengths(r.L)} lengths` : `${r.n} years`,
    })) });
    blocks.push({ text: 'A record margin: Honor +2. Three years running: Honor +1.', tone: 'dim' });
  }
  return { blocks };
}

// ───────────────────────── wiring ─────────────────────────

const chDue = (id) => ({ fn: (ctx) => { const ch = spot(ctx.game.state).ch; return !!ch && ch.id === id && !ch.declared && ch.key === seasonOf(ctx.game.state); } });
const chBack = { fn: (ctx) => !!spot(ctx.game.state).ch?.back };
const declared = { do: { fn: (ctx) => { const ch = spot(ctx.game.state).ch; if (ch) ch.declared = true; } }, silent: true };
const stakes = (ctx) => {
  const ch = spot(ctx.game.state).ch;
  if (!ch) return [];
  return [{ text: `CHALLENGER · ${ctx.game.name(ch.id)}. Beat her: Honor +2, Pressure −2, ${houseNums(CHALLENGERS[ch.id].houses)}. Lose: Honor −1, Pressure +3 (+5 if she wins).`, style: 'sys' }];
};
const meetLive = (id) => ({ fn: (ctx) => { const l = spot(ctx.game.state).live; return !!l && l.id === id && l.abs === ctx.game.state.absTurn; } });
const pressDue = { fn: (ctx) => { const p = spot(ctx.game.state).press; return !!p && p.abs === ctx.game.state.absTurn; } };
const pressLate = { fn: (ctx) => { const s = ctx.game.state; const p = spot(s).press; return !!p && s.absTurn > p.abs && s.absTurn - p.abs <= 3; } };

const EVENTS = [
  ...declarations({ chDue, chBack, declared, stakes }),
  // On race day, the challenger in the paddock.
  ...Object.keys(CHALLENGERS).map((id) => ({
    id: `konig.spot.meet.${id}`, trigger: 'race_before', once: false, priority: 16, card: false,
    when: meetLive(id),
    title: 'THE PADDOCK', sub: 'Race day',
    beats: [{ if: { fn: (ctx) => !!spot(ctx.game.state).live?.back }, then: [{ random: MEET[id].back }], else: [{ random: MEET[id].first }] }],
  })),
  // The press, after the race, or the next turn if something else took the moment.
  { id: 'konig.spot.press', trigger: 'race_after', once: false, priority: 13, card: false, when: pressDue,
    title: 'THE PRESS', sub: '{race}', beats: (ctx) => pressBeats(ctx.game, false) },
  { id: 'konig.spot.press.late', trigger: 'turn', once: false, priority: 12, card: false, when: pressLate,
    title: 'THE PRESS', sub: 'A word for the papers', beats: (ctx) => pressBeats(ctx.game, true) },
];

const RULES = [
  { id: 'konig.spot.before', trigger: 'raceBefore', quiet: true, do: { fn: (ctx) => { beforeRace(ctx.game, ctx.race); } } },
  { id: 'konig.spot.result', trigger: 'raceResult', quiet: true, do: { fn: (ctx) => { const e = afterRace(ctx.game, ctx.lastRace, ctx.race); if (e) applyEffects(e, ctx); } } },
];

export default {
  events: EVENTS,
  rules: RULES,
  hooks: {
    turnStart(game) {
      const s = game.state;
      if (s.time.phase === 'pre') return null;
      const sp = ensureStreak(s);
      restoreForm(s);
      if (sp.season !== seasonOf(s) && pickDue(s)) pickChallenger(game);
      // Nobody saw her say it (the scene never found room): the papers did.
      const ch = sp.ch;
      if (ch && !ch.declared && s.absTurn - ch.at >= 4) {
        ch.declared = true;
        game.notice(`${game.name(ch.id)} has told the papers she’s coming for you this season.`, 'big');
      }
      for (const l of morningLines(game)) s.turnNotes.push(l);
      return null;
    },
    turnEnd(game) {
      const s = game.state;
      if (s.time.phase === 'pre') return null;
      restoreForm(s);
      if (s.time.turn === 11 || s.time.turn === 23) return closeSeason(game);
      return null;
    },
  },
  // On race day: the challenger, and the run, on the race screen.
  raceDayMods(game, race) {
    const s = game.state;
    const sp = spot(s);
    const labels = [];
    if (sp.live && sp.live.raceId === race.id && sp.live.abs === s.absTurn) labels.push(`${game.name(sp.live.id)} came for you`);
    if ((sp.streak ?? 0) >= 3) labels.push(`unbeaten in ${sp.streak}`);
    return labels.length ? { stats: {}, labels } : null;
  },
  panels: [
    { id: 'record', label: 'The Record', desc: 'Your run, your records, the challenger.', when: { not: { phase: 'pre' } }, title: 'THE RECORD', render: recordView },
  ],
};
