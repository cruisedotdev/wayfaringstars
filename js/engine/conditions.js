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
//   { lastRace: { won: true } }  { lastRace: { grade: 'G1', placeLte: 3 } }  { lastRace: { with: 'konig', beat: 'konig' } }
//   { seen: 'luft.y1.arrival' }  { notSeen: 'x' }  { chance: 0.3 }
//   before/after a race: { raceKind: 'debut' } { raceGrade: ['G1','G2'] } { raceId: 'arima-kinen' } { marquee: true } { inField: 'konig' }
//   { all: [...] }  { any: [...] }  { not: {...} }  { fn: (ctx) => boolean }
import { statById } from '../content/stats.js';
import { ROMANCE_STAGES } from '../content/life.js';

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
    let ok = true;
    switch (key) {
      case 'all': ok = val.every((c) => evalCond(c, ctx)); break;
      case 'any': ok = val.some((c) => evalCond(c, ctx)); break;
      case 'not': ok = !evalCond(val, ctx); break;
      case 'fn': ok = !!val(ctx); break;
      case 'stat': ok = compare(s.stats[val] ?? 0, opsOf(cond)); break;
      case 'roof': ok = compare(s.roofs[val] ?? 0, opsOf(cond)); break;
      case 'meter': ok = compare(s.m[val] ?? 0, opsOf(cond)); break;
      case 'flag': ok = hasOps(cond) ? compare(s.flags[val] ?? 0, opsOf(cond)) : !!s.flags[val]; break;
      case 'notFlag': ok = !s.flags[val]; break;
      case 'bond': ok = compare(g.bond(val).bond, opsOf(cond)); break;
      case 'rivalry': ok = compare(g.bond(val).rivalry, opsOf(cond)); break;
      case 'met': ok = !!g.bond(val).met; break;
      case 'romance': { const b = g.bond(val); ok = !!b.romance || (b.rstage ?? 0) >= 3; break; }
      case 'rstage': ok = compare(g.bond(val).rstage ?? 0, opsOf(cond)); break;
      case 'suspicion': ok = compare(s.suspicion?.[val] ?? 0, opsOf(cond)); break;
      case 'lied': ok = !!s.lied?.[val]; break;
      case 'rel': ok = compare(castRel(s, val), opsOf(cond)); break;
      case 'castStress': ok = compare(s.cast?.[val]?.stress ?? 0, opsOf(cond)); break;
      case 'castMood': ok = compare(s.cast?.[val]?.mood ?? 0, opsOf(cond)); break;
      case 'castRace': ok = matchCastRace(val, s); break;
      case 'owned': ok = !!s.owned?.[val]; break;
      case 'has': ok = hasOps(cond) ? compare(s.inv?.[val] ?? 0, opsOf(cond)) : (s.inv?.[val] ?? 0) > 0; break;
      case 'dry': ok = compare(s.vice?.dry ?? 0, val); break;
      case 'withdrawal': ok = compare(withdrawalStage(s), val); break;
      case 'hangover': ok = compare(s.hangover ?? 0, val); break;
      case 'drank': ok = !!s.vice?.drankToday === !!val; break;
      case 'here': ok = presence(g, val).here; break;
      case 'slept': ok = val === 'early' ? !!s.sleptEarly : !s.sleptEarly; break;
      case 'morning': ok = compare(s.morning?.id ?? null, Array.isArray(val) ? { in: val } : { eq: val }); break;
      case 'stressTier': ok = compare(stressTierOf(g), Array.isArray(val) ? { in: val } : { eq: val }); break;
      case 'registered': ok = val === true ? (s.career.entries || []).length > 0 : (s.career.entries || []).some((e) => e.raceId === val); break;
      case 'target': ok = ctx.target === val; break;
      case 'inviteKind': ok = compare(ctx.invite?.kind, Array.isArray(val) ? { in: val } : { eq: val }); break;
      case 'datePlace': ok = compare(ctx.date?.id, Array.isArray(val) ? { in: val } : { eq: val }); break;
      case 'gift': ok = compare(ctx.gift?.id, Array.isArray(val) ? { in: val } : { eq: val }); break;
      case 'giftTier': ok = compare(ctx.gift?.tier, Array.isArray(val) ? { in: val } : { eq: val }); break;
      case 'trait': ok = hasTrait(g, val); break;
      case 'notTrait': ok = !hasTrait(g, val); break;
      case 'phase': ok = compare(s.time.phase, Array.isArray(val) ? { in: val } : { eq: val }); break;
      case 'programYear': ok = s.time.phase === 'program' && compare(s.time.programYear, val); break;
      case 'careerYear': ok = compare(s.time.careerYear, val); break;
      case 'calYear': ok = compare(s.time.year, val); break;
      case 'turn': ok = compare(s.time.turn, val); break;
      case 'month': ok = compare(Math.floor(s.time.turn / 2) + 1, val); break;
      case 'half': ok = (s.time.turn % 2 === 0 ? 'early' : 'late') === val; break;
      case 'status': ok = compare(s.career.status, Array.isArray(val) ? { in: val } : { eq: val }); break;
      case 'hail': ok = compare(s.career.hail, Array.isArray(val) ? { in: val } : { eq: val }); break;
      case 'injured': ok = !!s.injury === !!val; break;
      case 'money': ok = compare(s.m.money, val); break;
      case 'house': ok = s.house === val; break;
      case 'wins': ok = compare(g.countWins(val, cond.scope), opsOf(cond)); break;
      case 'rank': ok = compare(s.career.rank?.[val] ?? 9999, opsOf(cond)); break;
      case 'peakRank': ok = compare(s.career.peak?.[val] ?? 9999, opsOf(cond)); break;
      case 'tier': ok = compare(s.career.tier, val); break;
      case 'lastRace': ok = matchLastRace(val, ctx); break;
      case 'seen': ok = !!s.seen[val]; break;
      case 'notSeen': ok = !s.seen[val]; break;
      case 'chance': ok = g.rng.next() < val; break;
      case 'age': ok = compare(s.age, val); break;
      case 'raceKind': ok = ctx.race?.kind === val; break;
      case 'raceGrade': ok = compare(ctx.race?.grade, Array.isArray(val) ? { in: val } : { eq: val }); break;
      case 'raceId': ok = ctx.race?.id === val; break;
      case 'marquee': ok = !!ctx.race?.marquee === !!val; break;
      case 'inField': ok = !!ctx.fieldIds?.includes(val); break;
      case 'path': ok = s.pathId === val; break;
      case 'stretch': ok = g.inStretch() === !!val; break;
      case 'mark': ok = compare(ctx.mark, Array.isArray(val) ? { in: val } : { eq: val }); break;
      case 'camp': ok = ctx.camp === val; break;
      default:
        throw new Error(`Unknown condition key "${key}"`);
    }
    if (!ok) return false;
  }
  return true;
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
    const val = cond[key];
    switch (key) {
      case 'all': parts.push(joinParts(val.map((c) => describeCond(c, game)), ' & ')); break;
      case 'any': parts.push(joinParts(val.map((c) => describeCond(c, game)), ' or ')); break;
      case 'stat': parts.push(`${statById[val]?.name ?? val} ${opText(cond)}`); break;
      case 'meter': parts.push(`${game.meterDef(val)?.label ?? val} ${opText(cond)}`); break;
      case 'bond': parts.push(`Bond: ${game.name(val)} ${opText(cond)}`); break;
      case 'rivalry': parts.push(`Rivalry: ${game.name(val)} ${opText(cond)}`); break;
      case 'met': parts.push(`Know ${game.name(val)}`); break;
      case 'romance': parts.push(`Together with ${game.name(val)}`); break;
      case 'rstage': { const st = ROMANCE_STAGES[cond.gte ?? cond.gt ?? cond.eq ?? 0]; parts.push(`${game.name(val)}: ${st?.name || 'closer'}`); break; }
      case 'owned': parts.push(`Own: ${game.content.items?.[val]?.name ?? val}`); break;
      case 'has': parts.push(`Carry: ${game.content.items?.[val]?.name ?? val}`); break;
      case 'trait': parts.push(`Trait: ${game.content.traits[val]?.name ?? val}`); break;
      case 'notTrait': parts.push(`Not: ${game.content.traits[val]?.name ?? val}`); break;
      case 'money': parts.push(`Money ${opText(val)}`); break;
      case 'wins': parts.push(`${val} wins ${opText(cond)}`); break;
      case 'rank': parts.push(`${val} rank ${opText(cond)}`); break;
      case 'injured': parts.push(val ? 'Injured' : 'Not injured'); break;
      case 'status': case 'hail': parts.push(`${key}: ${val}`); break;
      default: break; // flags, chance, fn, seen… stay hidden
    }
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
  const ra = retireYear(game, id);
  if (ra && s.time.year > ra && game.path.goneAfterRetire?.includes(id)) return { here: false, reason: 'Moved away' };
  const rel = game.path.relocation;
  if (rel && evalCond(rel.when, game.ctx())) {
    const w = rel.with?.[id];
    const here = w === true || (!!w && evalCond(w, game.ctx()));
    return here ? { here: true } : { here: false, reason: rel.reason || 'Far away' };
  }
  const npc = s.world?.npcs?.[id];
  if (npc && !npc.ret && npc.c !== 'JP' && s.time.phase !== 'pre') return { here: false, reason: 'Abroad' };
  return { here: true };
}
