// Declarative condition DSL used by events, choices, endings and actions.
//
// Examples:
//   { stat: 'willpower', gte: 300 }          { meter: 'honor', lt: 40 }
//   { flag: 'metKhan' }  { flag: 'losses', gte: 3 }  { notFlag: 'x' }
//   { bond: 'khan', gte: 60 }  { rivalry: 'konig', gte: 75 }  { met: 'konig' }  { romance: 'khan' }
//   { trait: 'silence' }  { notTrait: 'silence' }
//   { phase: 'program' } { phase: ['program','post'] }  { programYear: 2 }  { careerYear: { gte: 2 } }
//   { calYear: 2003 }  { turn: 13 }  { month: 7 }  { half: 'early' }
//   { status: 'solo' }  { hail: 'house' }  { injured: true }  { money: { gte: 5000 } }
//   { wins: 'G1', gte: 1 }  { wins: 'graded', gte: 2, scope: 'year' }
//   { rank: 'world', lte: 3 }  { peakRank: 'world', lte: 10 }
//   { raceResult: 'arima-kinen', lte: 1 } (won it)  { raceResult: 'x', lte: 3, scope: 'year' }  { raceResult: 'x' } (ran it)
//   { lastRace: { won: true } }  { lastRace: { grade: 'G1', placeLte: 3 } }  { lastRace: { with: 'konig', beat: 'konig' } }
//   { seen: 'luft.y1.arrival' }  { notSeen: 'x' }  { chance: 0.3 }
//   before/after a race: { raceKind: 'debut' } { raceGrade: ['G1','G2'] } { raceId: 'arima-kinen' } { marquee: true } { inField: 'konig' }
//   { all: [...] }  { any: [...] }  { not: {...} }  { fn: (ctx) => boolean }

import { evalExpr } from './expr.js';

const OPS = ['gte', 'gt', 'lte', 'lt', 'eq', 'ne', 'in'];

function hasOps(c) { return OPS.some((k) => k in c); }

export function compare(v, c) {
  if (c == null) return !!v;
  if (typeof c !== 'object' || Array.isArray(c)) {
    return Array.isArray(c) ? c.includes(v) : v === c;
  }
  if ('gte' in c && !(v >= c.gte)) return false;
  if ('gt' in c && !(v > c.gt)) return false;
  if ('lte' in c && !(v <= c.lte)) return false;
  if ('lt' in c && !(v < c.lt)) return false;
  if ('eq' in c && v !== c.eq) return false;
  if ('ne' in c && v === c.ne) return false;
  if ('in' in c && !c.in.includes(v)) return false;
  return true;
}

function opsOf(c) {
  const o = {};
  for (const k of OPS) if (k in c) o[k] = c[k];
  return o;
}

const KEYED = new Set(['stat', 'roof', 'meter', 'bond', 'rivalry', 'rstage', 'suspicion', 'castStress', 'castMood', 'rel']);

// Condition registry: key → (val, cond, ctx, game, state) → boolean. evalCond walks a condition's
// keys in order and stops at the first false (so `chance` only rolls if everything before it held).
// Labels, groups and typed params for pickers and the checker: CONDITION_INFO below.
export const CONDITIONS = {
  all: (val, cond, ctx, g, s) => val.every((c) => evalCond(c, ctx)),
  any: (val, cond, ctx, g, s) => val.some((c) => evalCond(c, ctx)),
  not: (val, cond, ctx, g, s) => !evalCond(val, ctx),
  fn: (val, cond, ctx, g, s) => !!val(ctx),
  stat: (val, cond, ctx, g, s) => compare(s.stats[val] ?? 0, opsOf(cond)),
  roof: (val, cond, ctx, g, s) => compare(s.roofs[val] ?? 0, opsOf(cond)),
  meter: (val, cond, ctx, g, s) => compare(s.m[val] ?? 0, opsOf(cond)),
  flag: (val, cond, ctx, g, s) => hasOps(cond) ? compare(s.flags[val] ?? 0, opsOf(cond)) : !!s.flags[val],
  notFlag: (val, cond, ctx, g, s) => !s.flags[val],
  bond: (val, cond, ctx, g, s) => compare(g.bond(val).bond, opsOf(cond)),
  rivalry: (val, cond, ctx, g, s) => compare(g.bond(val).rivalry, opsOf(cond)),
  met: (val, cond, ctx, g, s) => !!g.bond(val).met,
  romance: (val, cond, ctx, g, s) => { const b = g.bond(val); return !!b.romance || (b.rstage ?? 0) >= 3; },
  rstage: (val, cond, ctx, g, s) => compare(g.bond(val).rstage ?? 0, opsOf(cond)),
  suspicion: (val, cond, ctx, g, s) => compare(s.suspicion?.[val] ?? 0, opsOf(cond)),
  lied: (val, cond, ctx, g, s) => !!s.lied?.[val],
  rel: (val, cond, ctx, g, s) => compare(castRel(s, val), opsOf(cond)),
  castStress: (val, cond, ctx, g, s) => compare(s.cast?.[val]?.stress ?? 0, opsOf(cond)),
  castMood: (val, cond, ctx, g, s) => compare(s.cast?.[val]?.mood ?? 0, opsOf(cond)),
  castRace: (val, cond, ctx, g, s) => matchCastRace(val, s),
  owned: (val, cond, ctx, g, s) => !!s.owned?.[val],
  has: (val, cond, ctx, g, s) => hasOps(cond) ? compare(s.inv?.[val] ?? 0, opsOf(cond)) : (s.inv?.[val] ?? 0) > 0,
  dry: (val, cond, ctx, g, s) => compare(s.vice?.dry ?? 0, val),
  withdrawal: (val, cond, ctx, g, s) => compare(withdrawalStage(s), val),
  hangover: (val, cond, ctx, g, s) => compare(s.hangover ?? 0, val),
  drank: (val, cond, ctx, g, s) => !!s.vice?.drankToday === !!val,
  here: (val, cond, ctx, g, s) => presence(g, val).here,
  slept: (val, cond, ctx, g, s) => val === 'early' ? !!s.sleptEarly : !s.sleptEarly,
  morning: (val, cond, ctx, g, s) => compare(s.morning?.id ?? null, Array.isArray(val) ? { in: val } : { eq: val }),
  stressTier: (val, cond, ctx, g, s) => compare(stressTierOf(g), Array.isArray(val) ? { in: val } : { eq: val }),
  registered: (val, cond, ctx, g, s) => val === true ? (s.career.entries || []).length > 0 : (s.career.entries || []).some((e) => e.raceId === val),
  target: (val, cond, ctx, g, s) => ctx.target === val,
  inviteKind: (val, cond, ctx, g, s) => compare(ctx.invite?.kind, Array.isArray(val) ? { in: val } : { eq: val }),
  datePlace: (val, cond, ctx, g, s) => compare(ctx.date?.id, Array.isArray(val) ? { in: val } : { eq: val }),
  gift: (val, cond, ctx, g, s) => compare(ctx.gift?.id, Array.isArray(val) ? { in: val } : { eq: val }),
  giftTier: (val, cond, ctx, g, s) => compare(ctx.gift?.tier, Array.isArray(val) ? { in: val } : { eq: val }),
  trait: (val, cond, ctx, g, s) => hasTrait(g, val),
  notTrait: (val, cond, ctx, g, s) => !hasTrait(g, val),
  phase: (val, cond, ctx, g, s) => compare(s.time.phase, Array.isArray(val) ? { in: val } : { eq: val }),
  programYear: (val, cond, ctx, g, s) => s.time.phase === 'program' && compare(s.time.programYear, val),
  careerYear: (val, cond, ctx, g, s) => compare(s.time.careerYear, val),
  // Calendar years are the ones the player sees (a disc can relabel them: state.yearOffset).
  calYear: (val, cond, ctx, g, s) => compare(s.time.year + (s.yearOffset || 0), val),
  turn: (val, cond, ctx, g, s) => compare(s.time.turn, val),
  month: (val, cond, ctx, g, s) => compare(Math.floor(s.time.turn / 2) + 1, val),
  half: (val, cond, ctx, g, s) => (s.time.turn % 2 === 0 ? 'early' : 'late') === val,
  status: (val, cond, ctx, g, s) => compare(s.career.status, Array.isArray(val) ? { in: val } : { eq: val }),
  hail: (val, cond, ctx, g, s) => compare(s.career.hail, Array.isArray(val) ? { in: val } : { eq: val }),
  injured: (val, cond, ctx, g, s) => !!s.injury === !!val,
  money: (val, cond, ctx, g, s) => compare(s.m.money, val),
  house: (val, cond, ctx, g, s) => s.house === val,
  // (Old editor discs wrote { wins: { gte: 1 } }: any wins, the comparison inside.)
  wins: (val, cond, ctx, g, s) => (val && typeof val === 'object' && !Array.isArray(val)
    ? compare(g.countWins('any', val.scope ?? cond.scope), opsOf(val))
    : compare(g.countWins(val, cond.scope), opsOf(cond))),
  rank: (val, cond, ctx, g, s) => compare(s.career.rank?.[val] ?? 9999, opsOf(cond)),
  peakRank: (val, cond, ctx, g, s) => compare(s.career.peak?.[val] ?? 9999, opsOf(cond)),
  tier: (val, cond, ctx, g, s) => compare(s.career.tier, val),
  lastRace: (val, cond, ctx, g, s) => matchLastRace(val, ctx),
  // Her best finish in a race (any year, or scope: 'year' for this career year); 99 if she never ran it.
  raceResult: (val, cond, ctx, g, s) => { const p = bestPlace(s.career.races, val, cond.scope === 'year' ? s.time.careerYear : null); return hasOps(cond) ? compare(p, opsOf(cond)) : p < 99; },
  seen: (val, cond, ctx, g, s) => !!s.seen[val],
  notSeen: (val, cond, ctx, g, s) => !s.seen[val],
  chance: (val, cond, ctx, g, s) => g.rng.next() < val,
  age: (val, cond, ctx, g, s) => compare(s.age, val),
  raceKind: (val, cond, ctx, g, s) => ctx.race?.kind === val,
  raceGrade: (val, cond, ctx, g, s) => compare(ctx.race?.grade, Array.isArray(val) ? { in: val } : { eq: val }),
  raceId: (val, cond, ctx, g, s) => ctx.race?.id === val,
  marquee: (val, cond, ctx, g, s) => !!ctx.race?.marquee === !!val,
  inField: (val, cond, ctx, g, s) => !!ctx.fieldIds?.includes(val),
  path: (val, cond, ctx, g, s) => s.pathId === val,
  stretch: (val, cond, ctx, g, s) => g.inStretch() === !!val,
  mark: (val, cond, ctx, g, s) => compare(ctx.mark, Array.isArray(val) ? { in: val } : { eq: val }),
  camp: (val, cond, ctx, g, s) => ctx.camp === val,
  expr: (val, cond, ctx) => !!evalExpr(val, ctx),
};

// What each condition key is, for the editor's pickers, the checker and "why didn't it fire?".
//   value: the type of the key's own value (cast, stat, meter, flag, trait, event, race, item, cond,
//          conds, number, bool, text, pair 'a:b', oneOf (a word or a list of words), cmp (a number or
//          { gte, lte… }), spec (an object, see the example), fn (canon only), expr (expression text))
//   ops:   true when it reads gte/gt/lte/lt/eq/ne/in beside the key ('optional' when it works without)
//   words: the allowed words for oneOf values, where the list is fixed
//   describe(val, cond, game, opText) → the requirement as players see it on a locked choice (null
//          hides it: flags, chance and the like stay secret)
const say = (f) => f;
export const CONDITION_INFO = {
  all: { group: 'Logic', label: 'All of', value: 'conds', describe: say((v, c, game) => joinParts(v.map((x) => describeCond(x, game)), ' & ')) },
  any: { group: 'Logic', label: 'Any of', value: 'conds', describe: say((v, c, game) => joinParts(v.map((x) => describeCond(x, game)), ' or ')) },
  not: { group: 'Logic', label: 'Not', value: 'cond' },
  fn: { group: 'Logic', label: 'Code (canon only)', value: 'fn' },
  expr: { group: 'Logic', label: 'Expression is true', value: 'expr' },
  chance: { group: 'Logic', label: 'Random chance', value: 'number' },
  stat: { group: 'Stats', label: 'Stat', value: 'stat', ops: true, describe: say((v, c, game, op) => `${game.content.statById[v]?.name ?? v} ${op(c)}`) },
  roof: { group: 'Stats', label: 'Stat ceiling', value: 'stat', ops: true },
  meter: { group: 'Meters', label: 'Meter', value: 'meter', ops: true, describe: say((v, c, game, op) => `${game.meterDef(v)?.label ?? v} ${op(c)}`) },
  money: { group: 'Meters', label: 'Money', value: 'cmp', describe: say((v, c, game, op) => `Money ${op(v)}`) },
  stretch: { group: 'Meters', label: 'In a bad stretch', value: 'bool' },
  stressTier: { group: 'Meters', label: 'Stress tier', value: 'oneOf', words: ['steady', 'frayed', 'strained', 'breaking'] },
  flag: { group: 'Flags', label: 'Flag is set', value: 'flag', ops: 'optional' },
  notFlag: { group: 'Flags', label: 'Flag is not set', value: 'flag' },
  seen: { group: 'Flags', label: 'Event seen', value: 'event' },
  notSeen: { group: 'Flags', label: 'Event not seen', value: 'event' },
  trait: { group: 'Traits', label: 'Has trait', value: 'trait', describe: say((v, c, game) => `Trait: ${game.content.traits[v]?.name ?? v}`) },
  notTrait: { group: 'Traits', label: 'Lacks trait', value: 'trait', describe: say((v, c, game) => `Not: ${game.content.traits[v]?.name ?? v}`) },
  bond: { group: 'People', label: 'Bond with', value: 'cast', ops: true, describe: say((v, c, game, op) => `Bond: ${game.name(v)} ${op(c)}`) },
  rivalry: { group: 'People', label: 'Rivalry with', value: 'cast', ops: true, describe: say((v, c, game, op) => `Rivalry: ${game.name(v)} ${op(c)}`) },
  met: { group: 'People', label: 'Has met', value: 'cast', describe: say((v, c, game) => `Know ${game.name(v)}`) },
  romance: { group: 'People', label: 'Together with', value: 'cast', describe: say((v, c, game) => `Together with ${game.name(v)}`) },
  rstage: { group: 'People', label: 'Romance stage with', value: 'cast', ops: true, describe: say((v, c, game) => { const st = game.content.romanceStages[c.gte ?? c.gt ?? c.eq ?? 0]; return `${game.name(v)}: ${st?.name || 'closer'}`; }) },
  suspicion: { group: 'People', label: 'Suspicion (drinking) of', value: 'cast', ops: true },
  lied: { group: 'People', label: 'Lied to', value: 'cast' },
  rel: { group: 'People', label: 'Relationship between two', value: 'pair', ops: true },
  castStress: { group: 'People', label: 'Their stress', value: 'cast', ops: true },
  castMood: { group: 'People', label: 'Their mood', value: 'cast', ops: true },
  castRace: { group: 'People', label: 'Their last race', value: 'spec', example: { id: 'caviar', won: true, grade: 'G1', placeGte: 4 } },
  here: { group: 'People', label: 'Is around', value: 'cast' },
  target: { group: 'People', label: 'This scene is about', value: 'cast' },
  owned: { group: 'Items', label: 'Owns', value: 'item', describe: say((v, c, game) => `Own: ${game.content.items?.[v]?.name ?? v}`) },
  has: { group: 'Items', label: 'Carries', value: 'item', ops: 'optional', describe: say((v, c, game) => `Carry: ${game.content.items?.[v]?.name ?? v}`) },
  dry: { group: 'Vices', label: 'Turns without a drink', value: 'cmp' },
  withdrawal: { group: 'Vices', label: 'Withdrawal stage', value: 'cmp' },
  hangover: { group: 'Vices', label: 'Hangover', value: 'cmp' },
  drank: { group: 'Vices', label: 'Drank today', value: 'bool' },
  slept: { group: 'Day', label: 'Slept', value: 'oneOf', words: ['early', 'late'] },
  morning: { group: 'Day', label: 'This morning was', value: 'oneOf' },
  inviteKind: { group: 'Day', label: 'Invitation kind', value: 'oneOf' },
  datePlace: { group: 'Day', label: 'Date place', value: 'oneOf' },
  gift: { group: 'Day', label: 'Gift given', value: 'oneOf' },
  giftTier: { group: 'Day', label: 'Gift went down as', value: 'oneOf', words: ['love', 'like', 'neutral', 'dislike', 'repeat'] },
  camp: { group: 'Day', label: 'Training camp', value: 'text' },
  phase: { group: 'Time', label: 'Phase', value: 'oneOf', words: ['pre', 'program', 'post', 'ended'] },
  programYear: { group: 'Time', label: 'Program year', value: 'cmp' },
  careerYear: { group: 'Time', label: 'Career year', value: 'cmp' },
  calYear: { group: 'Time', label: 'Calendar year', value: 'cmp' },
  turn: { group: 'Time', label: 'Turn of the year (0–23)', value: 'cmp' },
  month: { group: 'Time', label: 'Month', value: 'cmp' },
  half: { group: 'Time', label: 'Half of the month', value: 'oneOf', words: ['early', 'late'] },
  age: { group: 'Time', label: 'Age', value: 'cmp' },
  status: { group: 'Career', label: 'Career status', value: 'oneOf', words: ['program', 'graduate', 'solo', 'expelled', 'retired'], describe: say((v) => `status: ${v}`) },
  hail: { group: 'Career', label: 'Hailed', value: 'oneOf', words: ['tracen', 'house', 'free', 'solo'], describe: say((v) => `hail: ${v}`) },
  house: { group: 'Career', label: 'House', value: 'text' },
  path: { group: 'Career', label: 'Career', value: 'text' },
  injured: { group: 'Career', label: 'Injured', value: 'bool', describe: say((v) => (v ? 'Injured' : 'Not injured')) },
  registered: { group: 'Career', label: 'Entered in', value: 'race' },
  wins: { group: 'Career', label: 'Wins', value: 'oneOf', words: ['any', 'graded', 'minor', 'G1', 'G2', 'G3'], ops: true, describe: say((v, c, game, op) => `${v} wins ${op(c)}`) },
  rank: { group: 'Career', label: 'Rank', value: 'oneOf', ops: true, describe: say((v, c, game, op) => `${v} rank ${op(c)}`) },
  peakRank: { group: 'Career', label: 'Best rank', value: 'oneOf', ops: true },
  tier: { group: 'Career', label: 'Ranking tier reached', value: 'cmp' },
  raceResult: { group: 'Races', label: 'Best finish in race', value: 'race', ops: 'optional', describe: say((v, c, game) => raceGoalLabel(game?.content?.calendar?.byId?.[v]?.name || v, c.lte ?? (c.lt != null ? c.lt - 1 : null))) },
  lastRace: { group: 'Races', label: 'Last race', value: 'spec', example: { won: true, grade: 'G1', placeLte: 3, with: 'konig', beat: 'konig', lostTo: 'konig', race: 'arima-kinen', recent: 2, intl: true, graded: true } },
  raceKind: { group: 'Races', label: 'This race is a', value: 'text' },
  raceGrade: { group: 'Races', label: 'This race grade', value: 'oneOf', words: ['G1', 'G2', 'G3', 'OP', 'allowance', 'maiden', 'debut'] },
  raceId: { group: 'Races', label: 'This race', value: 'race' },
  marquee: { group: 'Races', label: 'A marquee race', value: 'bool' },
  inField: { group: 'Races', label: 'Running in this race', value: 'cast' },
  mark: { group: 'Races', label: 'Ranking mark', value: 'oneOf' },
};

// Best place she took in a race (99: never ran it), optionally within one career year.
export function bestPlace(races, raceId, cy = null) {
  let best = 99;
  for (const r of races || []) if (r.raceId === raceId && (cy == null || r.cy === cy) && r.place < best) best = r.place;
  return best;
}
// "Win the Arima Kinen" / "Top 3 in the Arima Kinen" / "Run the Arima Kinen".
export function raceGoalLabel(name, place) {
  if (!place) return `Run the ${name}`;
  return place <= 1 ? `Win the ${name}` : `Top ${place} in the ${name}`;
}

export function evalCond(cond, ctx) {
  if (cond == null) return true;
  if (typeof cond === 'function') return !!cond(ctx);
  if (Array.isArray(cond)) return cond.every((c) => evalCond(c, ctx));
  const g = ctx.game;
  const s = g.state;
  for (const key of Object.keys(cond)) {
    if (OPS.includes(key) || key === 'scope') continue;
    const val = cond[key];
    // Keyed checks also take the nested form { suspicion: { id: 'khan', gte: 1 } }.
    if (KEYED.has(key) && val && typeof val === 'object' && !Array.isArray(val) && 'id' in val) {
      if (!evalCond({ [key]: val.id, ...opsOf(val) }, ctx)) return false;
      continue;
    }
    const def = CONDITIONS[key];
    if (!def) throw new Error(`Unknown condition key "${key}"`);
    if (!def(val, cond, ctx, g, s)) return false;
  }
  return true;
}

// "Why didn't it fire?": every part of a condition, each marked pass or fail, without stopping at
// the first failure. `chance` isn't rolled (it would move the RNG): it shows as 'random'.
// Returns { ok, parts: [{ key, ok: true | false | 'random', text, parts? }] }.
export function explainCond(cond, ctx) {
  const game = ctx.game;
  if (cond == null) return { ok: true, parts: [] };
  if (typeof cond === 'function') return { ok: !!cond(ctx), parts: [{ key: 'fn', ok: !!cond(ctx), text: 'Code' }] };
  if (Array.isArray(cond)) return explainCond({ all: cond }, ctx);
  const parts = [];
  for (const key of Object.keys(cond)) {
    if (OPS.includes(key) || key === 'scope') continue;
    const val = cond[key];
    const info = CONDITION_INFO[key];
    const opsText = explainOps(cond);
    const text = info?.describe?.(val, cond, game, explainOps) || `${info?.label ?? key}: ${typeof val === 'object' ? JSON.stringify(val) : val}${opsText ? ` ${opsText}` : ''}`;
    if (key === 'chance') { parts.push({ key, ok: 'random', text: `Random chance ${Math.round(val * 100)}%` }); continue; }
    if (key === 'all' || key === 'any' || key === 'not') {
      const subs = [].concat(val).map((c) => explainCond(c, ctx));
      const ok = key === 'all' ? subs.every((x) => x.ok !== false) : key === 'any' ? subs.some((x) => x.ok !== false) : !(subs[0]?.ok);
      parts.push({ key, ok, text: info.label, parts: subs.flatMap((x) => x.parts) });
      continue;
    }
    let ok;
    try { ok = evalCond({ [key]: val, ...opsOf(cond) }, ctx); } catch (e) { ok = false; }
    parts.push({ key, ok, text });
  }
  return { ok: parts.every((p) => p.ok !== false), parts };
}

function explainOps(c) {
  const out = [];
  if ('gte' in c) out.push(`${c.gte}+`);
  if ('gt' in c) out.push(`>${c.gt}`);
  if ('lte' in c) out.push(`≤${c.lte}`);
  if ('lt' in c) out.push(`<${c.lt}`);
  if ('eq' in c) out.push(`= ${c.eq}`);
  if ('ne' in c) out.push(`≠ ${c.ne}`);
  if ('in' in c) out.push(`in ${c.in.join(', ')}`);
  return out.join(' ');
}

// Cast-to-cast relationship, symmetric: 'khan:flight'.
export function castRel(s, pair) {
  const [a, b] = String(pair).split(':');
  return s.cast?.[a]?.rel?.[b] ?? s.cast?.[b]?.rel?.[a] ?? 0;
}

// 0 none · 1 shaky hands · 2 the sweats · 3 the worst of it. Needs Dependent (alcohol 60+) and a dry turn.
export function withdrawalStage(s) {
  if ((s.m?.alcohol ?? 0) < 60) return 0;
  const d = s.vice?.dry ?? 0;
  if (d <= 0) return 0;
  return d <= 2 ? 1 : d <= 5 ? 2 : 3;
}

export function stressTierOf(game) {
  const v = game.state.m.stress ?? 0;
  const tiers = game.content.config.stressTiers || [];
  return (tiers.find((t) => v >= t.min) || { id: 'steady' }).id;
}

// { id: 'caviar', won: true, grade: 'G1' } against last turn's cast results.
function matchCastRace(spec, s) {
  const list = s.lastCastResults || [];
  return list.some((r) => {
    if (spec.id && r.id !== spec.id) return false;
    if ('won' in spec && (r.place === 1) !== spec.won) return false;
    if (spec.grade && !(Array.isArray(spec.grade) ? spec.grade.includes(r.grade) : r.grade === spec.grade)) return false;
    if ('placeGte' in spec && !(r.place >= spec.placeGte)) return false;
    return true;
  });
}

function matchLastRace(spec, ctx) {
  const r = ctx.lastRace || ctx.game.state.career.races.at(-1);
  if (!r) return false;
  if ('won' in spec && (r.place === 1) !== spec.won) return false;
  if (spec.grade && !(Array.isArray(spec.grade) ? spec.grade.includes(r.grade) : r.grade === spec.grade)) return false;
  if (spec.graded && !['G1', 'G2', 'G3'].includes(r.grade)) return false;
  if ('placeLte' in spec && !(r.place <= spec.placeLte)) return false;
  if ('placeGte' in spec && !(r.place >= spec.placeGte)) return false;
  if (spec.with && !(spec.with in (r.cast || {}))) return false;
  if (spec.beat && !((r.cast || {})[spec.beat] > r.place)) return false;
  if (spec.lostTo && !((r.cast || {})[spec.lostTo] < r.place)) return false;
  if (spec.race && r.raceId !== spec.race) return false;
  if ('recent' in spec && ctx.game.state.absTurn - r.abs > spec.recent) return false;
  if ('intl' in spec && !!r.intl !== !!spec.intl) return false;
  return true;
}

// Human-readable requirement text, or null when it shouldn't be shown (flags, chance, functions).
export function describeCond(cond, game) {
  if (cond == null) return null;
  if (Array.isArray(cond)) return joinParts(cond.map((c) => describeCond(c, game)), ' & ');
  const parts = [];
  const opText = (c) => {
    if ('gte' in c) return `${c.gte}+`;
    if ('gt' in c) return `>${c.gt}`;
    if ('lte' in c) return `≤${c.lte}`;
    if ('lt' in c) return `<${c.lt}`;
    if ('eq' in c) return `= ${c.eq}`;
    return '';
  };
  for (const key of Object.keys(cond)) {
    // Keys without a describe (flags, chance, fn, seen…) stay hidden.
    const d = CONDITION_INFO[key]?.describe;
    if (d) parts.push(d(cond[key], cond, game, opText));
  }
  return joinParts(parts, ' & ');
}

function joinParts(parts, sep) {
  const p = parts.filter(Boolean);
  return p.length ? p.join(sep) : null;
}

// Logistic stat check. `value` vs difficulty `dc`; spread controls how forgiving it is.
// A cast flag that can lift (cast.js): `loner: true`, or `loner: { unless: cond }`. Also read off
// the racer block (`racer.unranked`).
export function castIs(game, id, key) {
  const c = game.content.cast[id];
  const v = c?.[key] ?? c?.racer?.[key];
  if (!v) return false;
  if (v === true) return true;
  return !(v.unless && evalCond(v.unless, game.ctx()));
}

// Does she have this trait? A trait can count as others (traits.js `as`): Tyrannical is also Numb.
export function hasTrait(game, id, traits = game.state.traits || []) {
  if (traits.includes(id)) return true;
  return traits.some((t) => game.content.traits?.[t]?.as?.includes(id));
}

export function checkChance(value, dc, spread = 70) {
  const p = 1 / (1 + Math.exp(-(value - dc) / spread));
  return Math.max(0.05, Math.min(0.95, p));
}

// Is this person where the player is? path.relocation moves the player (e.g. home to Bavaria
// after hailing the house): only the people listed in `with` are around; everyone else is
// `reason` away. Otherwise anyone racing on another circuit is abroad.
// The year a cast racer stops racing (null = never). A path can change it (`path.retireYear`:
// Caviar stays on in Bavaria if she and König got together).
export function retireYear(game, id) {
  const over = game.path.retireYear?.(game, id);
  if (over !== undefined) return over;
  return game.content.cast[id]?.racer?.retireAfter ?? null;
}

export function presence(game, id) {
  const s = game.state;
  // A global character (cast `global: true`) can be reached wherever either of you is.
  if (castIs(game, id, 'global')) return { here: true };
  const ra = retireYear(game, id);
  if (ra && s.time.year > ra && game.path.goneAfterRetire?.includes(id)) return { here: false, reason: 'Moved away' };
  const rel = game.path.relocation;
  if (rel && evalCond(rel.when, game.ctx())) {
    const w = rel.with?.[id];
    const here = w === true || (!!w && evalCond(w, game.ctx()));
    return here ? { here: true } : { here: false, reason: rel.reason || 'Far away' };
  }
  const npc = s.world?.npcs?.[id];
  if (npc && !npc.ret && npc.c !== (game.content.config.home?.circuit || 'JP') && s.time.phase !== 'pre') return { here: false, reason: 'Abroad' };
  return { here: true };
}
