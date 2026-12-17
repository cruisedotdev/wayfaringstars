// Rules: no-code logic (PLAN §4.3). A rule is "when this happens, if that holds, do this":
//
//   path.rules = [{
//     id,                 stable id (once/cooldown bookkeeping lives under it in state.ruleLog)
//     trigger,            a moment (TRIGGERS below) or a watch (see WATCHES)
//     when,               a condition (conditions.js), checked when the moment comes
//     do,                 effects (effects.js); numbers may be { expr } (expr.js)
//     play, queue,        an event id to play now / queue (same as the `queue` effect)
//     once, cooldown,     fire at most once / not again for this many turns
//     priority,           higher fires first when several rules share a moment (default 0)
//     quiet, note,        quiet: don't show the effect lines; note: a line shown before them
//   }]
//
// Rules run in priority order, then in list order; every rule whose `when` holds fires. A rule's
// condition and expressions can read what the moment passes in by name (`place`, `grade`,
// `injured`…, listed per trigger), through the `expr` condition or { expr } numbers.
//
// Two moments add to an effect the engine is already applying rather than firing on their own
// (`contribute`): their rules' `m` is summed into that effect (canon: failed training's Fracture).
import { evalCond } from './conditions.js';
import { applyEffects } from './effects.js';
import { num } from './expr.js';
import { eventById } from './events.js';
import { playEvent } from './scenes.js';
import { runComponents } from './components.js';

export const TRIGGERS = {
  turnStart: { label: 'A turn starts', vars: [] },
  turnEnd: { label: 'A turn ends', vars: [] },
  monthEnd: { label: 'A month ends (before the recap)', vars: [] },
  yearEnd: { label: 'A year ends (before the reviews)', vars: [] },
  raceBefore: { label: 'Before a race', vars: ['raceId', 'grade'] },
  raceResult: { label: 'After a race result', vars: ['raceId', 'grade', 'place', 'won', 'field', 'dnf'] },
  trainFail: { label: 'Training fails', vars: ['injured', 'stat'], contribute: true },
  hail: { label: 'After hailing', vars: ['hail'] },
  graduation: { label: 'Graduation', vars: [] },
  expelled: { label: 'Expelled from the Program', vars: [] },
  retire: { label: 'Retiring', vars: [] },
  rankMark: { label: 'A world-rank mark is crossed', vars: ['mark'] },
  summit: { label: 'World No.1', vars: [] },
  // After the turn's action (flow.js careerTurn): rules and modular traits (engine/traitparts.js).
  'action:train': { label: 'After she trains', vars: ['action', 'stat'] },
  'action:rest': { label: 'After she rests', vars: ['action'] },
  'action:social': { label: 'After she socializes', vars: ['action'] },
  'action:outing': { label: 'After she goes out', vars: ['action'] },
  'action:work': { label: 'After she works a shift', vars: ['action'] },
  'action:clinic': { label: 'After the clinic', vars: ['action'] },
  'action:race': { label: 'After she races (from the hub)', vars: ['action'] },
};

// Watches: `trigger` as an object. Checked at the start and the end of every turn against the value
// last seen (the first check only records it). `dir`: 'up' (default) or 'down'.
//   { meter: 'stress', crosses: 80, dir: 'up' }   { bond: 'khan', crosses: 60 }   { rivalry: id, crosses }
//   { stat: 'speed', crosses: 600 }   { rstage: 'khan' } (any stage change; `dir` for rises/drops)
//   { flag: 'oath' } (becomes set)   { seen: 'event.id' } (first seen)   { trait: 'numb', gained|lost: true }
export const WATCHES = ['meter', 'stat', 'bond', 'rivalry', 'rstage', 'flag', 'seen', 'trait'];

function rulesOf(game) { return game.path?.rules || []; }

function ready(game, r, ctx) {
  const s = game.state;
  const log = s.ruleLog?.[r.id];
  if (r.once && log?.n) return false;
  if (r.cooldown && log && s.absTurn - log.last < r.cooldown) return false;
  return evalCond(r.when, ctx);
}

function mark(game, r) {
  if (!r.once && !r.cooldown) return;
  const s = game.state;
  const log = ((s.ruleLog ||= {})[r.id] ||= { n: 0, last: -99 });
  log.n += 1;
  log.last = s.absTurn;
}

function sorted(list) {
  return list.map((r, i) => ({ r, i })).sort((a, b) => (b.r.priority ?? 0) - (a.r.priority ?? 0) || a.i - b.i).map((x) => x.r);
}

// Fire every rule for a moment. `extra` joins the condition context (race, lastRace…); `vars` are
// the names the moment passes to conditions and expressions.
export async function fireRules(game, io, trigger, extra = {}, vars = {}) {
  // A disc's advanced components on the same moment (engine/components.js); canon has none.
  if (game.components) await runComponents(game, io, trigger, vars);
  const rules = rulesOf(game);
  if (!rules.length) return;
  for (const r of sorted(rules.filter((x) => x.trigger === trigger))) await runRule(game, io, r, extra, vars);
}

async function runRule(game, io, r, extra, vars) {
  const s = game.state;
  const ctx = game.ctx({ ...extra, vars });
  if (!ready(game, r, ctx)) return;
  mark(game, r);
  const lines = r.do ? applyEffects(r.do, ctx) : [];
  if (!r.quiet && (lines.length || r.note)) await io.notify([r.note, ...lines.map((l) => l.text)].filter(Boolean).join(' · '));
  if (r.queue) applyEffects({ queue: r.queue }, ctx);
  if (r.play && !s.pendingEnding) {
    const ev = eventById(game, r.play);
    if (ev) await playEvent(game, io, ev, { ...extra });
  }
}

// `contribute` moments: the effects of every rule that holds, for the caller to fold in.
export function ruleEffects(game, trigger, extra = {}, vars = {}) {
  const rules = rulesOf(game);
  if (!rules.length) return [];
  const out = [];
  for (const r of sorted(rules.filter((x) => x.trigger === trigger))) {
    const ctx = game.ctx({ ...extra, vars });
    if (!ready(game, r, ctx)) continue;
    mark(game, r);
    if (r.do) out.push({ eff: r.do, ctx });
  }
  return out;
}

// Sum contributed meter changes into an effect's `m` (numbers and { expr } both).
export function foldMeters(target, contributed) {
  for (const { eff, ctx } of contributed) for (const [k, v] of Object.entries(eff.m || {})) target[k] = (target[k] || 0) + num(v, ctx);
}

function watchValue(game, t) {
  const s = game.state;
  if (t.meter) return s.m[t.meter] ?? 0;
  if (t.stat) return s.stats[t.stat] ?? 0;
  if (t.bond) return s.bonds[t.bond]?.bond ?? 0;
  if (t.rivalry) return s.bonds[t.rivalry]?.rivalry ?? 0;
  if (t.rstage) return s.bonds[t.rstage]?.rstage ?? 0;
  if (t.flag) return s.flags[t.flag] ? 1 : 0;
  if (t.seen) return s.seen[t.seen] ? 1 : 0;
  if (t.trait) return (s.traits || []).includes(t.trait) ? 1 : 0;
  return 0;
}

function crossed(t, prev, now) {
  const down = t.dir === 'down';
  if (t.crosses != null) return down ? prev >= t.crosses && now < t.crosses : prev < t.crosses && now >= t.crosses;
  if (t.rstage) return t.dir ? (down ? now < prev : now > prev) : now !== prev;
  if (t.trait && t.lost) return prev === 1 && now === 0;
  return prev === 0 && now === 1;
}

// Check every watch rule (turn start and turn end).
export async function watchRules(game, io) {
  const watches = rulesOf(game).filter((r) => r.trigger && typeof r.trigger === 'object');
  if (!watches.length) return;
  const s = game.state;
  const mem = (s.ruleWatch ||= {});
  const fire = [];
  for (const r of watches) {
    const now = watchValue(game, r.trigger);
    const prev = mem[r.id];
    mem[r.id] = now;
    if (prev !== undefined && crossed(r.trigger, prev, now)) fire.push(r);
  }
  for (const r of sorted(fire)) {
    await runRule(game, io, r, {}, { value: watchValue(game, r.trigger) });
    if (s.pendingEnding) return;
  }
}
