// Event selection. Events come from content (common pools) and the active path.
//
//   at:      { programYear, careerYear, calYear, turn, phase }  fixed slot (fires at turn start)
//   trigger: 'turn' | 'race_before' | 'race_after' | 'year_end' | 'expelled' | 'graduation' | 'tier' | 'retire'
//   pool:    'outing:night' | 'social:khan' | 'train' | 'rest' | 'work' | 'clinic' | 'craving:alcohol' | 'bet' ...
//   when:    condition (see conditions.js)
//   once:    fire at most once (default: true for `at`/`trigger`, false for `pool`)
//   cooldown: turns before it can fire again;  priority: higher first;  weight: pool weight;  chance: roll gate
//   path:    restrict to a path id
import { evalCond, explainCond } from './conditions.js';
import { compare } from './conditions.js';

export function eventById(game, id) {
  const ev = game.content.eventIndex[id];
  if (!ev) throw new Error(`Unknown event "${id}"`);
  return ev;
}

function allowed(game, ev, ctx) {
  const s = game.state;
  if (ev.path && ev.path !== s.pathId) return false;
  // A career can leave out shared events that don't fit it (path.skipShared).
  if (!ev.path && game.path.skipShared?.includes(ev.id)) return false;
  const once = ev.once ?? !ev.pool;
  if (once && s.seen[ev.id]) return false;
  if (ev.cooldown && (s.cooldown[ev.id] ?? -1) > s.absTurn) return false;
  if (ev.when && !evalCond(ev.when, ctx)) return false;
  return true;
}

function atMatches(at, s) {
  const t = s.time;
  if (at.phase && at.phase !== t.phase) return false;
  if ('programYear' in at && !(t.phase === 'program' && compare(t.programYear, at.programYear))) return false;
  if ('careerYear' in at && !compare(t.careerYear, at.careerYear)) return false;
  if ('calYear' in at && !compare(t.year, at.calYear)) return false;
  if ('turn' in at && !compare(t.turn, at.turn)) return false;
  return true;
}

// Events that should play at the start of this turn, in order.
export function turnStartEvents(game) {
  const s = game.state;
  const ctx = game.ctx();
  const out = [];
  // queued follow-ups
  const due = s.queue.filter((q) => q.at <= s.absTurn);
  s.queue = s.queue.filter((q) => q.at > s.absTurn);
  for (const q of due) {
    // A save can queue a scene a later version cut (archive/): skip it.
    const ev = game.content.eventIndex[q.id];
    if (ev && (!ev.when || evalCond(ev.when, ctx))) out.push(ev);
  }
  const fixed = game.content.events.filter((ev) => ev.at && atMatches(ev.at, s) && allowed(game, ev, ctx));
  fixed.sort((a, b) => (b.priority || 0) - (a.priority || 0));
  out.push(...fixed);
  const cond = game.content.events.filter((ev) => ev.trigger === 'turn' && !ev.at && allowed(game, ev, ctx) && (!ev.chance || game.rng.next() < ev.chance));
  cond.sort((a, b) => (b.priority || 0) - (a.priority || 0));
  // At most one event per `group` a turn (e.g. a romance arc), so beats don't stack.
  const groups = new Set(out.map((e) => e.group).filter(Boolean));
  const room = Math.max(0, 2 - fixed.length);
  for (const ev of cond) {
    if (out.length >= fixed.length + room + due.length) break;
    if (ev.group && groups.has(ev.group)) continue;
    if (ev.group) groups.add(ev.group);
    out.push(ev);
  }
  return dedupe(out);
}

export function triggered(game, trigger, extra = {}, limit = 1) {
  const ctx = game.ctx(extra);
  const list = game.content.events.filter((ev) => ev.trigger === trigger && allowed(game, ev, ctx) && (!ev.chance || game.rng.next() < ev.chance));
  list.sort((a, b) => (b.priority || 0) - (a.priority || 0));
  return list.slice(0, limit);
}

// Pick one event from a pool (weighted, priority tiers respected). Returns null if none qualify.
export function fromPool(game, poolNames, extra = {}) {
  const ctx = game.ctx(extra);
  const names = [].concat(poolNames);
  const list = game.content.events.filter((ev) => ev.pool && names.includes(ev.pool) && allowed(game, ev, ctx) && (!ev.chance || game.rng.next() < ev.chance));
  if (!list.length) return null;
  const top = Math.max(...list.map((e) => e.priority || 0));
  const tier = list.filter((e) => (e.priority || 0) === top);
  const total = tier.reduce((a, e) => a + (e.weight ?? 10), 0);
  let r = game.rng.next() * total;
  for (const e of tier) { r -= e.weight ?? 10; if (r <= 0) return e; }
  return tier[tier.length - 1];
}

function dedupe(list) {
  const seen = new Set();
  return list.filter((e) => (seen.has(e.id) ? false : (seen.add(e.id), true)));
}

// Why an event would or wouldn't play now (the editor's test mode): each gate, passed or not.
// Read-only; random chances are reported, not rolled.
export function explainEvent(game, ev) {
  const s = game.state;
  const ctx = game.ctx();
  const out = [];
  const row = (ok, text) => out.push({ ok, text });
  if (ev.path && ev.path !== s.pathId) row(false, 'Belongs to another career');
  if (!ev.path && game.path.skipShared?.includes(ev.id)) row(false, 'This career leaves it out');
  if (ev.ending) row(false, 'An ending: plays only when the career ends');
  if (ev.at) row(atMatches(ev.at, s), `Date: ${JSON.stringify(ev.at)} (now: ${s.time.phase}, year ${s.time.year}, turn ${s.time.turn})`);
  else if (ev.trigger) row(null, `Plays at the moment "${ev.trigger}"`);
  else if (ev.pool) row(null, `Plays from the action "${ev.pool}"`);
  else row(null, 'Only when called (prologue, queue, a rule)');
  const once = ev.once ?? !ev.pool;
  if (once) row(!s.seen[ev.id], s.seen[ev.id] ? 'Once only, and already seen' : 'Once only, not seen yet');
  if (ev.cooldown) { const until = s.cooldown[ev.id] ?? -1; row(until <= s.absTurn, until > s.absTurn ? `Cooling down for ${until - s.absTurn} more turn(s)` : 'Not cooling down'); }
  if (ev.chance) row(null, `Random chance ${Math.round(ev.chance * 100)}%`);
  if (ev.when) {
    const ex = explainCond(ev.when, ctx);
    row(ex.ok, `Condition ${ex.ok ? 'holds' : 'fails'}`);
    const walk = (parts, depth) => { for (const p of parts || []) { out.push({ ok: p.ok, text: `${'  '.repeat(depth + 1)}${p.text}`, sub: true }); walk(p.parts, depth + 1); } };
    walk(ex.parts, 0);
  }
  return out;
}
