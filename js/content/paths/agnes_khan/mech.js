// Agnes Khan's career: the machinery (docs/khan/PLAN.md §1, docs/khan/APPROVED_PLAN.md). The dream, the
// church, the push and the vigil are built in rites.js; Eejee's commands in eejee.js; the Holy War in
// war_mech.js; the horror in horror_mech.js. The words are in the other files of this folder.
//
// Her own state is `state.kh` (kh(game) below). Flags this file owns, that the text files read:
//   oath            'luft' | 'flight' | 'flora' | 'caviar' once sworn (swear())
//   oathRank        her world rank now · oathBest: the best she's had · beat_<star>: beaten head to head this run
//   oathOut         she's broken and out · oathBroken: how many times (1, 2) · oathLost: canon is gone
//   rosebudEnd / sunriseEnd   'won' | 'broke' | 'lost'
//   trouble         0–100, never shown: what the bullying has cost her name
//   named_darley / named_godolphin / named_byerley   she's told you her name
//   oathAfter       after she broke: 'drop' | 'sorry' | 'again', and 'relapse' if Khan apologized and then pushed her
//   dormD           she's left Room 214 · kHome: 'church' | 'steppe' | 'follow' after the Program
import { SeededRNG } from '../../../engine/rng.js';
import { standings } from '../../../engine/world.js';
import { resolveEnding } from '../../../engine/progression.js';
import { applyEffects } from '../../../engine/effects.js';

export const ABS = (year, turn) => (year - 2002) * 24 + turn;
export const DEADLINE = ABS(2005, 23);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ───────────────────────── the goddesses ─────────────────────────
export const EEJEE_LIGHT = '#fff07a';
export const GOD = {
  darley: { id: 'darley', m: 'gDarley', name: 'Darley Arabian', order: 'First', color: '#ff6f6f', light: 'The red light' },
  godolphin: { id: 'godolphin', m: 'gGodolphin', name: 'Godolphin Barb', order: 'Second', color: '#7fb6ff', light: 'The blue light' },
  byerley: { id: 'byerley', m: 'gByerley', name: 'Byerley Turk', order: 'Third', color: '#d99a3c', light: 'The amber light' },
};
export const GODS = Object.keys(GOD);
export const godOf = (game, g) => game.state.m[GOD[g].m] ?? 0;

// −1 she's turned away · 0 nothing yet · 1 small · 2 medium · 3 strong · 4 chosen
export function tier(game, g) {
  const v = godOf(game, g);
  return v < -10 ? -1 : v < 15 ? 0 : v < 40 ? 1 : v < 70 ? 2 : v < 100 ? 3 : 4;
}
const step = (game, g, table) => table[tier(game, g) + 1];

// What their favour does (PLAN 29). Godolphin: bonds and friendship training. Byerley: training, energy,
// injuries. Darley: race day, money.
export const bondScale = (game, id) => (id === 'eejee' ? 1 : step(game, 'godolphin', [0.7, 1, 1.1, 1.2, 1.35, 1.5]));
export function trainMult(game, x) {
  let f = step(game, 'byerley', [0.9, 1, 1.04, 1.08, 1.13, 1.18]);
  if (x?.friendship) f *= step(game, 'godolphin', [0.85, 1, 1.05, 1.1, 1.18, 1.25]);
  return f;
}
export const failScale = (game) => step(game, 'byerley', [1.3, 1, 0.9, 0.75, 0.55, 0.4]);
export function raceLuck(game) {
  const v = step(game, 'darley', [0.97, 1, 1.01, 1.02, 1.035, 1.05]);
  if (v === 1) return null;
  const stats = Object.fromEntries(game.content.statIds.map((k) => [k, v]));
  return { stats, labels: [v > 1 ? 'A red sky over the track' : 'Rain, right as you step out'] };
}
export const moneyScale = (game) => step(game, 'darley', [0.8, 1, 1.05, 1.1, 1.2, 1.3]);

// The window's lines (SHRINE, shrine.js): what's on now, in plain words.
export function blessings(game) {
  const out = [];
  const pct = (f) => `${f > 1 ? '+' : '−'}${Math.round(Math.abs(f - 1) * 100)}%`;
  const row = (g, parts) => { const p = parts.filter(Boolean); if (p.length) out.push({ g, up: tier(game, g) > 0, text: p.join(' · ') }); };
  const dt = tier(game, 'darley');
  if (dt) row('darley', [`Race day ${pct(step(game, 'darley', [0.97, 1, 1.01, 1.02, 1.035, 1.05]))}`, `Church money ${pct(moneyScale(game))}`]);
  const gt = tier(game, 'godolphin');
  if (gt) row('godolphin', [`Bonds ${pct(bondScale(game, 'luft'))}`, `Friendship training ${pct(step(game, 'godolphin', [0.85, 1, 1.05, 1.1, 1.18, 1.25]))}`]);
  const bt = tier(game, 'byerley');
  if (bt) row('byerley', [`Training ${pct(step(game, 'byerley', [0.9, 1, 1.04, 1.08, 1.13, 1.18]))}`, `Training failures ${pct(failScale(game))}`, bt >= 2 ? `Energy +${bt - 1} a turn` : bt < 0 ? 'Energy −2 a turn' : null]);
  return out;
}

// ??? until she tells you (PLAN 28).
export function speakerName(game, id) {
  if (GOD[id] && !game.state.flags[`named_${id}`]) return { name: '???', short: '???' };
  return null;
}
export const godName = (game, g) => (game.state.flags[`named_${g}`] ? GOD[g].name : GOD[g].light);

// The one you're closest to (for "whoever's listening").
export function closest(game) {
  return GODS.slice().sort((a, b) => godOf(game, b) - godOf(game, a))[0];
}

// ───────────────────────── her own state ─────────────────────────
export function kh(game) {
  const s = game.state;
  const k = (s.kh ||= {});
  k.push ||= {};
  k.used ||= {};
  k.dreamt ??= -9;
  k.obeyed ??= 0;
  k.ignored ??= 0;
  k.vigils ||= [];
  k.church ||= { pray: 0, work: 0, offer: 0, preach: 0 };
  return k;
}
export const oathOf = (game) => game.state.flags.oath || null;

// ───────────────────────── who can be pushed ─────────────────────────
// pace: how fast hate becomes speed · cap: how far it can go · strain: how fast she wears · apts: what the
// years of running from you teach her legs, at these amounts of drive (PLAN 71: two of them are hard).
export const RIVALS = {
  rosebud: { from: ABS(2002, 2), race: 'yasuda-kinen', at: ABS(2002, 10), need: 36, pace: 1, cap: 0.4, strain: 1.05, year2002: true },
  sunrise: { from: ABS(2002, 11), race: 'tenno-sho-autumn', at: ABS(2002, 20), need: 44, pace: 1, cap: 0.4, strain: 1, year2002: true },
  luft: { pace: 0.86, cap: 0.34, strain: 1.15 },
  flight: { pace: 0.9, cap: 0.42, strain: 1.05 },
  flora: { pace: 1.28, cap: 0.5, strain: 0.9 },
  caviar: { pace: 1.08, cap: 0.42, strain: 1.35, apts: [[0.06, 'mile', 'A'], [0.14, 'medium', 'C'], [0.21, 'medium', 'B'], [0.3, 'medium', 'A']] },
};
export const OATHS = ['luft', 'flight', 'flora', 'caviar'];

export function rivalState(game, id) {
  const k = kh(game);
  return (k.push[id] ||= { strain: 0, drive: 0, used: {}, last: -9, broke: 0 });
}
export const hateOf = (game, id) => game.bond(id).rivalry;

// Who you can push this turn (one at a time).
export function target(game) {
  const s = game.state;
  const f = s.flags;
  if (s.time.phase === 'pre' || f.war || f.horror) return null;
  if (f.oath) return f.oathLost || f.oathOut || (s.world?.npcs[f.oath]?.hurtT ?? -1) > s.world.t ? null : f.oath;
  for (const id of ['rosebud', 'sunrise']) {
    const r = RIVALS[id];
    if (!f[`${id}End`] && s.absTurn >= r.from && s.absTurn <= r.at && game.bond(id).met) return id;
  }
  return null;
}

// ── a push ──
export const LEVEL = {
  mercy: { hate: -5, strain: -24, bond: 3, trouble: -2, heresy: 1 },
  mild: { hate: 5, strain: 6, bond: -1, trouble: 1, heresy: -1 },
  hard: { hate: 8, strain: 14, bond: -3, trouble: 5, heresy: -2 },
  cruel: { hate: 13, strain: 26, bond: -6, trouble: 13, heresy: -3, stress: 5 },
};
const WEAR = 8; // turns a used method stays familiar

// How much of a method is left: 1 fresh, less each time it's been used lately.
export function freshness(game, id, method) {
  const r = rivalState(game, id);
  const n = (r.used[method.id] || []).filter((t) => game.state.absTurn - t < WEAR).length;
  return Math.pow(0.55, n);
}
// Together with your own rival (PLAN 43): every push hurts her twice as much, and you too.
const lover = (game, id) => (game.bond(id).rstage ?? 0) >= 3;

export function pushNumbers(game, id, method) {
  const L = LEVEL[method.level] || LEVEL.mild;
  const R = RIVALS[id];
  const fr = method.level === 'mercy' ? 1 : freshness(game, id, method);
  const sore = method.sore ? 1.35 : 1;
  const far = game.state.flags.kHome === 'steppe' && method.level !== 'mercy' ? 0.6 : 1; // a letter only does so much
  const hate = L.hate > 0 ? Math.max(1, Math.round(L.hate * fr * sore * far)) : L.hate;
  const strain = L.strain > 0 ? Math.round(L.strain * R.strain * (method.sore ? 1.25 : 1) * (lover(game, id) ? 2 : 1)) : L.strain;
  return { hate, strain, L, fr };
}
// The effects of one push, applied by rites.js after its scene. → effects
export function pushHit(game, id, method) {
  const s = game.state;
  const r = rivalState(game, id);
  const { hate, strain, L } = pushNumbers(game, id, method);
  if (method.level !== 'mercy') (r.used[method.id] ||= []).push(s.absTurn);
  r.last = s.absTurn;
  r.strain = clamp(r.strain + strain, 0, 100);
  s.flags.trouble = clamp((s.flags.trouble || 0) + L.trouble, 0, 100);
  s.flags.pushes = (s.flags.pushes || 0) + (method.level === 'mercy' ? 0 : 1);
  if (method.level === 'cruel') s.flags.cruelties = (s.flags.cruelties || 0) + 1;
  if (method.level !== 'mercy' && s.flags.oathAfter === 'sorry') s.flags.oathAfter = 'relapse'; // so much for the apology
  const eff = { m: { heresy: L.heresy, energy: -6 }, rivalry: { [id]: hate }, bond: { [id]: L.bond } };
  const st = (L.stress || 0) + (lover(game, id) && L.strain > 0 ? 8 : 0);
  if (st) eff.m.stress = st;
  return eff;
}
// Words for a bar with no number (PLAN 18, 77).
export function strainWord(v) { return v >= 85 ? 'About to break' : v >= 65 ? 'Coming apart' : v >= 40 ? 'Worn down' : v >= 18 ? 'Tired' : 'Holding'; }
export function hateWord(v) { return v >= 90 ? 'She’d kill you' : v >= 70 ? 'Hates you' : v >= 45 ? 'Can’t stand you' : v >= 20 ? 'Annoyed' : 'Nothing yet'; }

// ───────────────────────── the oath ─────────────────────────
// { do: { fn: swear('luft') } } in the dream (dreams.js).
export const swear = (id) => (ctx) => {
  const game = ctx.game;
  const s = game.state;
  s.flags.oath = id;
  s.flags.oathAt = s.absTurn;
  game.bond(id).met = true;
  const r = rivalState(game, id);
  r.drive = Math.max(r.drive, clamp((game.bond(id).rivalry - 20) / 1500, 0, 0.03));
  s.world.lift = { id, beat: {} };
  const npc = s.world.npcs[id];
  if (npc) npc.apt = { ...npc.apt };
  game.log(`The oath: ${game.name(id)}, to the top of the world.`);
  return [{ text: `Sworn: ${game.name(id)}`, tone: 'info' }];
};
export const addStrain = (n, id = null) => (ctx) => {
  const who = id || oathOf(ctx.game) || target(ctx.game);
  if (!who) return [];
  const r = rivalState(ctx.game, who);
  r.strain = clamp(r.strain + n, 0, 100);
  return [];
};
// In points: 8 is about a turn of being properly hated. (A fraction, 0.01, is taken as it is.)
export const addDrive = (n, id = null) => (ctx) => {
  const who = id || oathOf(ctx.game) || target(ctx.game);
  if (who) { const r = rivalState(ctx.game, who); r.drive = clamp(r.drive + (Math.abs(n) >= 0.5 ? n / 1000 : n), 0, RIVALS[who].cap); setPush(ctx.game, who); }
  return [];
};
// Out of racing for some turns (a world racer): { do: { fn: hurtNpc('luft', 8) } }.
export const hurtNpc = (id, turns) => (ctx) => {
  const w = ctx.game.state.world;
  const npc = w?.npcs[id];
  if (npc) npc.hurtT = Math.max(npc.hurtT || 0, w.t + turns);
  return [];
};
function setPush(game, id) {
  const npc = game.state.world?.npcs[id];
  if (!npc) return;
  const r = rivalState(game, id);
  npc.push = Math.round((1 + r.drive) * 1000) / 1000;
  for (const [at, dist, letter] of RIVALS[id].apts || []) if (r.drive >= at && npc.apt[dist] !== letter && order(letter) > order(npc.apt[dist])) npc.apt = { ...npc.apt, [dist]: letter };
}
const order = (l) => 'GFEDCBAS'.indexOf(l);

// Hate makes her faster, a little every turn; strain eases when she's left alone (turnEnd).
const DRIVE = 0.0058;
function tickRival(game, id) {
  const s = game.state;
  const r = rivalState(game, id);
  const out = { m: {} };
  if (s.flags.oathOut) return out;
  const hate = hateOf(game, id);
  r.drive = clamp(r.drive + DRIVE * Math.pow(hate / 100, 1.3) * RIVALS[id].pace, 0, RIVALS[id].cap);
  setPush(game, id);
  if (s.absTurn - r.last >= 1) r.strain = clamp(r.strain - 3, 0, 100);
  // Left alone too long, even she cools off.
  if (s.absTurn - r.last > 3) game.bond(id).rivalry = clamp(hate - 1, 0, 100);
  return out;
}

// ── she breaks (PLAN 19) ──
export function checkBreak(game) {
  const s = game.state;
  const f = s.flags;
  const id = target(game);
  if (!id) return null;
  const r = rivalState(game, id);
  if (r.strain < 100) return null;
  r.broke += 1;
  r.strain = 40;
  if (RIVALS[id].year2002) {
    f[`${id}End`] = 'broke';
    hurtNpc(id, 99)({ game });
    return `khan.break.${id}`;
  }
  f.oathBroken = r.broke;
  f.oathOut = true;
  const turns = game.rng.int(6, 9);
  f.oathBackAt = s.absTurn + turns;
  if (r.broke < 2) s.queue.push({ id: `khan.back.${id}`, at: f.oathBackAt });
  hurtNpc(id, turns)({ game });
  r.drive = Math.max(0, r.drive - 0.03);
  if (r.broke >= 2) { f.oathLost = true; hurtNpc(id, 999)({ game }); return `khan.break2.${id}`; }
  return `khan.break.${id}`;
}
// When she's back, one choice (rival_*.js khan.back.<id>): drop her, apologize, push again.
export const afterBreak = (how) => (ctx) => {
  const game = ctx.game;
  const s = game.state;
  const id = oathOf(game);
  const r = rivalState(game, id);
  s.flags.oathOut = false;
  s.flags.oathAfter = how;
  if (how === 'drop') { s.flags.oathLost = true; return [{ text: 'You let her go', tone: 'info' }]; }
  if (how === 'sorry') { r.strain = 5; applyEffects({ rivalry: { [id]: -35 }, bond: { [id]: 12 }, m: { heresy: 12 } }, ctx); return [{ text: `${game.name(id)} ⚔ −35`, tone: 'down' }, { text: 'Heresy +12', tone: 'down' }]; }
  r.strain = 45;
  applyEffects({ rivalry: { [id]: 12 }, bond: { [id]: -10 } }, ctx);
  return [{ text: `${game.name(id)} ⚔ +12`, tone: 'info' }];
};

// ───────────────────────── her races ─────────────────────────
// The real one's own schedules, for everyone but the oath (canon timeline in the background; PLAN 72).
const USUAL = {
  luft: { 2002: ['tokyo-sports-hai-nisai-stakes'], 2003: ['yayoi-sho', 'satsuki-sho', 'kyoto-shimbun-hai', 'kobe-shimbun-hai', 'kikuka-sho'], 2004: ['kyoto-kinen', 'sankei-osaka-hai', 'meguro-kinen', 'takarazuka-kinen', 'sapporo-kinen', 'mainichi-okan', 'queen-elizabeth-ii-commemorative-cup', 'arima-kinen'] },
  flight: { 2002: ['satsuki-sho', 'tokyo-yushun', 'kikuka-sho'], 2003: ['tenno-sho-spring', 'takarazuka-kinen', 'japan-cup', 'arima-kinen'] },
  flora: { 2002: ['nakayama-himba-stakes', 'fuchu-himba-stakes', 'queen-elizabeth-ii-commemorative-cup'], 2003: ['hanshin-himba-stakes'] },
  caviar: { 2002: ['centaur-stakes', 'sprinters-stakes', 'cbc-sho'], 2003: ['takamatsunomiya-kinen', 'yasuda-kinen', 'sprinters-stakes', 'mile-championship'], 2004: ['takamatsunomiya-kinen', 'sprinters-stakes'] },
  rosebud: { 2002: ['nakayama-himba-stakes', 'yasuda-kinen'] },
  sunrise: { 2002: ['mainichi-okan', 'tenno-sho-autumn'] },
};
const STARS = ['providence', 'opera', 'manowar', 'venus', 'konig']; // the order she passes them, König last (PLAN 17)
const starPts = { providence: 60, opera: 80, manowar: 100, venus: 120, konig: 150 };

function fits(game, npc, race) {
  const A = game.content.apt;
  return (A[npc.apt[race.surface]] ?? 0) * (A[npc.apt[race.distCat]] ?? 0);
}
export function nextStar(game) {
  const w = game.state.world;
  const beat = w.lift?.beat || {};
  const win = game.content.config.rollingWindow;
  return STARS.find((id) => w.npcs[id] && !w.npcs[id].ret && !w.npcs[id].crippled && (beat[id] ?? -999) <= w.t - win) || null;
}
// The race she'd run this turn: the best one that suits her and that somebody worth beating is in.
function oathRace(game) {
  const s = game.state;
  const id = oathOf(game);
  const npc = s.world?.npcs[id];
  if (!npc || s.flags.oathOut || s.flags.oathLost) return null;
  const key = `${s.world.t}`;
  const k = kh(game);
  if (k.racePick?.key === key) return k.racePick.race;
  const gap = s.world.t - npc.last;
  const drive = rivalState(game, id).drive;
  let best = null; let bv = 0;
  for (const race of game.content.calendar.byTurn[s.time.turn]) {
    if (!['G1', 'G2', 'G3'].includes(race.grade)) continue;
    const ages = race.ages === '2yo' ? npc.cy === 1 : race.ages === '3yo' ? npc.cy === 2 : race.ages === '4yo+' ? npc.cy >= 3 : npc.cy >= 2;
    if (!ages) continue;
    const f = fits(game, npc, race);
    if (f < 0.86) continue;
    const home = race.circuit === 'JP';
    if (!home && (s.time.year < 2004 || drive < 0.12 || race.grade !== 'G1')) continue;
    let v = { G1: 10, G2: 4, G3: 2 }[race.grade] * f + (race.marquee ? 2 : 0) + (home ? 1 : 0);
    // Worth travelling for: somebody she hasn't beaten is in it.
    const usual = STARS.filter((x) => (game.content.cast[x].racer.schedule[s.time.year] || []).includes(race.id));
    v += usual.length * 2.5;
    if (race.grade !== 'G1' && gap < 3) continue;
    if (race.grade === 'G1' && gap < 2) continue;
    if (v > bv) { bv = v; best = race.id; }
  }
  k.racePick = { key, race: best };
  return best;
}
export function castWantsRace(game, id, race) {
  if (id === oathOf(game)) return oathRace(game) === race.id;
  const list = USUAL[id]?.[game.state.time.year];
  if (list) return list.includes(race.id);
  if (id === 'zange') return false;
  return null;
}
// She goes abroad for a race worth it, and the five come to hers once she's near enough to matter.
export function castTravels(game, id, race) {
  const s = game.state;
  const o = oathOf(game);
  if (!o || s.flags.oathLost || s.flags.oathOut) return false;
  if (id === o) return oathRace(game) === race.id;
  if (!STARS.includes(id) || race.grade !== 'G1' || oathRace(game) !== race.id) return false;
  if (id !== nextStar(game) || s.time.year < 2004) return false;
  const st = s.world.npcs[id];
  if (!st || fits(game, st, race) < 0.8) return false;
  const rank = s.flags.oathRank ?? 999;
  const p = rank <= 6 ? 0.75 : rank <= 12 ? 0.5 : rank <= 25 ? 0.25 : 0;
  return new SeededRNG(`called-${s.seed}-${s.world.t}-${id}`).next() < p;
}
// Under oath, Flora and Caviar don't retire (PLAN 71).
export function retireYear(game, id) {
  if (id === oathOf(game) && !game.state.flags.oathLost) return null;
  if (id === 'rosebud' || id === 'sunrise') return 2002;
  return undefined;
}
// The two races of 2002 are decided by what you did to them (PLAN 13).
export function worldFix(game, race, result) {
  const s = game.state;
  for (const id of ['rosebud', 'sunrise']) {
    const R = RIVALS[id];
    if (race.id !== R.race || s.absTurn !== R.at) continue;
    const me = result.find((x) => x.id === id);
    if (!me) return null;
    const won = hateOf(game, id) >= R.need;
    s.flags[`${id}End`] = won ? 'won' : 'lost';
    const rest = result.filter((x) => x !== me);
    rest.splice(won ? 0 : Math.min(rest.length, 6 + (s.seed % 4)), 0, me);
    return rest.map((x, i) => ({ ...x, place: i + 1, gapM: i ? Math.max(0.3, x.gapM || i * 0.8) : 0 }));
  }
  return null;
}
// After the world has raced: who she beat (hooks.worldResults). w.t has already moved on.
export function worldResults(game, results) {
  const s = game.state;
  const id = oathOf(game);
  if (!id || !s.world.lift) return;
  const w = s.world;
  const mine = results.filter((r) => r.id === id);
  for (const r of mine) {
    if (r.place === 1 && r.grade === 'G1') s.flags.oathG1 = (s.flags.oathG1 || 0) + 1;
    s.flags.oathLast = r.place;
    s.flags.oathLastRace = r.race;
    for (const o of results) {
      if (o.raceId !== r.raceId || !starPts[o.id] || o.place < r.place) continue;
      const v = starPts[o.id];
      w.npcs[id].pts.push([w.t - 1, v]);
      (w.dents ||= []).push([w.t - 1, o.id, Math.round(v * 0.9)]);
      const first = !s.flags[`beat_${o.id}`];
      s.flags[`beat_${o.id}`] = (s.flags[`beat_${o.id}`] || 0) + 1;
      w.lift.beat[o.id] = w.t - 1;
      game.notice(`${game.name(id)} beats ${game.name(o.id)}${first ? ' for the first time' : ''}: the ${r.race}.`, 'big');
    }
  }
}

// ───────────────────────── race day ─────────────────────────
export function fieldMods(game, race, field) {
  const k = kh(game);
  const id = target(game);
  const d = k.raceDay;
  k.raceDay = null;
  if (!id || !d || d.abs !== game.state.absTurn) return;
  const r = field.find((x) => x.id === id);
  const f = { pray: 1.02, heels: 1.035, provoke: 1.05 }[d.how];
  if (r && f) r.stats = Object.fromEntries(Object.entries(r.stats).map(([kk, v]) => [kk, Math.round(v * f)]));
}

// Her own races: winning in front of her is worth something to them (PLAN 22), and being first is a sin.
export function raceResult(game, rec) {
  const id = target(game);
  if (!id || rec.cast?.[id] == null) return null;
  const f = game.state.flags;
  f.racedOath = (f.racedOath || 0) + 1;
  return rec.cast[id] < rec.place ? { m: { heresy: -2 } } : { rivalry: { [id]: 3 }, m: { heresy: 1 } };
}

// ───────────────────────── turns ─────────────────────────
// Turn start (hooks.turnStart): what she drank or bet since last time, in Heresy.
export function turnStart(game) {
  const s = game.state;
  const k = kh(game);
  if (s.time.phase === 'pre') return;
  const v = (s.m.alcohol ?? 0) + (s.m.gambling ?? 0);
  if (k.vice != null && v > k.vice + 1) { game.addMeter('heresy', Math.min(9, 4 + Math.round((v - k.vice) / 4))); game.notice('Heresy up: the goddesses saw that.', 'bad'); }
  k.vice = v;
}
export function turnEnd(game) {
  const s = game.state;
  const f = s.flags;
  if (s.time.phase === 'pre' || f.war) return null;
  const eff = { m: {} };
  if (f.oath && s.world.lift && !f.oathLost) {
    const row = standings(game, 'world').find((r) => r.id === f.oath);
    f.oathRank = row?.rank ?? 999;
    f.oathBest = Math.min(f.oathBest ?? 999, f.oathRank);
  }
  if (f.horror) return null;
  // The rival.
  const id = target(game);
  if (id) tickRival(game, id);
  // Faith that isn't fed goes bad (from 2003; PLAN 5).
  const k = kh(game);
  if (s.time.year >= 2003) k.drift = (k.drift || 0) + ({ 2003: 1, 2004: 1.7 }[s.time.year] ?? 2.4) + (k.dreamt === s.absTurn ? 0 : 0.8);
  if (k.drift >= 1) { const n = Math.floor(k.drift); k.drift -= n; eff.m.heresy = n; }
  // Byerley keeps you on your feet, or doesn't.
  const bt = tier(game, 'byerley');
  if (bt >= 2) eff.m.energy = bt - 1; else if (bt < 0) eff.m.energy = -2;
  // People forget, slowly.
  if (f.trouble > 0) f.trouble = Math.max(0, f.trouble - 1);
  k.vigils = k.vigils.filter((t) => s.absTurn - t < 8);
  f.vigilRun = k.vigils.length;
  // A line on the way up, each time she crosses one (the scenes are warnings.js).
  const h = (s.m.heresy ?? 0) + (eff.m.heresy || 0);
  const mark = h >= 85 ? 3 : h >= 65 ? 2 : h >= 40 ? 1 : 0;
  if (mark > (k.mark || 0)) game.notice(`HERESY ${Math.round(h)}: ${['', 'pray, or do what Eejee asks.', 'something is listening. Pray.', 'one more month of this and it comes. Pray.'][mark]}`, 'big');
  k.mark = mark;
  return eff;
}

// Ends the run, or starts the thing that will (rule turnEnd, last).
export function endChecks(game) {
  const s = game.state;
  const f = s.flags;
  if (s.time.phase === 'pre' || s.pendingEnding) return;
  // She's at the end of her strength: her scene is first thing next turn.
  const broke = checkBreak(game);
  if (broke) { s.queue.push({ id: broke, at: s.absTurn }); return; }
  if (s.flags.worldNo1 && !f.war) { f.endBy = 'vanity'; s.pendingEnding = resolveEnding(game); return; }
  if (f.oath && !f.oathLost && f.oathRank === 1) {
    f.endBy = f.horror ? 'vessel' : f.war ? 'war' : 'canon';
    if (!f.war) { s.pendingEnding = resolveEnding(game); return; }
  }
  if (!f.horror && !f.war && (s.m.heresy ?? 0) >= 100) { f.horror = 1; f.horrorAt = s.absTurn; return; }
  if (!f.horror && !f.war && s.absTurn >= DEADLINE) { f.endBy = 'deadline'; s.pendingEnding = resolveEnding(game); }
}

// Conditions for the text files: { when: after(2003, 6) }, before(2003, 16), between([2003, 6], [2003, 15]).
export const after = (year, turn = 0) => ({ fn: (ctx) => ctx.game.state.time.phase !== 'pre' && ctx.game.state.absTurn >= ABS(year, turn) });
export const before = (year, turn = 0) => ({ fn: (ctx) => ctx.game.state.absTurn < ABS(year, turn) });
export const between = (a, b) => ({ all: [after(...a), before(b[0], b[1] + 1)] });
// Your rival is out of racing right now (hurt or broken).
export const strainOf = (id) => ({ gte = 0, lt = 999 }) => ({ fn: (ctx) => { const v = ctx.game.state.kh?.push?.[id]?.strain ?? 0; return v >= gte && v < lt; } });

// She turned Darley down (PLAN 4): cold for good. { do: { fn: refuseProphecy } }
export const refuseProphecy = (ctx) => {
  const s = ctx.game.state;
  s.flags.prophecyRefused = true;
  s.m.gDarley = -50;
  return applyEffects({ m: { heresy: 25 }, bond: { eejee: -20 } }, ctx);
};
// path.gainScale. The three of them warm to her over years, not months: with nobody else to please, Darley's
// at 100 by late 2004. Once she's been turned down, nothing brings her back.
export const gainScale = (game, k) => (k === 'gDarley' && game.state.flags.prophecyRefused ? 0 : ['gDarley', 'gGodolphin', 'gByerley'].includes(k) ? 0.72 : 1);

// ───────────────────────── home, and who's around ─────────────────────────
export const together = (game, id) => (game.bond(id).rstage ?? 0) >= 3;
// She's with both of them, and those two are together as well (love.js).
export const BOTH = { all: [{ rstage: 'luft', gte: 3 }, { rstage: 'zange', gte: 3 }] };
export const COUPLE = { all: [BOTH, { flag: 'lzTogether' }, { notFlag: 'lzBroken' }] };
export function partnerOf(game) { return ['luft', 'zange'].find((id) => together(game, id)) || null; }
export const rentShare = (game) => (['church', 'steppe'].includes(game.state.flags.kHome) || game.state.flags.expelled ? 0 : 1);
