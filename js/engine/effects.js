// Effect application. Every story choice, action and race result funnels through applyEffects,
// which returns display-ready summary lines ({ text, tone: 'up' | 'down' | 'info' }).
//
//   stats:   { speed: 10, all: 5 }             roofs: { willpower: 20, all: 10 }
//   m:       { energy: -10, stress: 5, money: -3000, alcohol: 10, honor: 5, renown: 100, standing: 5 }
//   mood:    1 | -1
//   flags:   { metKhan: true }                 add: { losses: 1 }   (numeric add on flags)
//   bond:    { khan: 8 }   rivalry: { konig: 5 }   meet: ['khan']   romance: { khan: true }
//   traits:  { add: ['silence'], remove: ['hyperacusis'] }
//   apt:     { long: 'A' }    style: 'closer'
//   injury:  { name: 'Torn ligament', turns: 4 }    heal: true
//   queue:   'event.id' | { id, in: 2 }        ending: 'luft.end.lost'
//   log:     'text'          note: 'shown as an info line'
//   fn:      (ctx) => [summary lines] | void
import { STAT_IDS, statById } from '../content/stats.js';
import { signed, fmtMoney, clamp } from './util.js';

export function applyEffects(eff, ctx) {
  if (!eff) return [];
  if (Array.isArray(eff)) return eff.flatMap((e) => applyEffects(e, ctx));
  if (typeof eff === 'function') return applyEffects(eff(ctx), ctx);
  const g = ctx.game;
  const s = g.state;
  const out = [];
  const push = (text, tone = 'info') => out.push({ text, tone });

  if (eff.stats) {
    for (const [k, v] of expandAll(eff.stats)) {
      const got = g.addStat(k, v);
      if (got !== 0) push(`${signed(got)} ${statById[k].name}`, got > 0 ? 'up' : 'down');
      else if (v > 0) push(`${statById[k].name} at its ceiling`, 'info');
    }
  }
  if (eff.roofs) {
    const entries = expandAll(eff.roofs);
    const allSame = entries.length === STAT_IDS.length && entries.every(([, v]) => v === entries[0][1]);
    for (const [k, v] of entries) s.roofs[k] = clamp(s.roofs[k] + v, 50, g.content.config.statCap);
    if (allSame) push(`Ceilings ${signed(entries[0][1])} (all)`, entries[0][1] > 0 ? 'up' : 'down');
    else for (const [k, v] of entries) push(`${statById[k].name} ceiling ${signed(v)}`, v > 0 ? 'up' : 'down');
  }
  if (eff.m) {
    for (const [k, v] of Object.entries(eff.m)) {
      const def = g.meterDef(k);
      if (!def) throw new Error(`Unknown meter "${k}"`);
      const before = s.m[k] ?? 0;
      const after = clamp(before + v, def.min ?? -Infinity, def.max ?? Infinity);
      s.m[k] = after;
      const d = after - before;
      if (d === 0 || def.display === 'hidden') continue;
      const good = def.invert ? d < 0 : d > 0;
      const tone = (k === 'stress' || def.vice) ? (d > 0 ? 'down' : 'up') : (good ? 'up' : 'down');
      if (def.display === 'money') push(`${d > 0 ? '+' : ''}${fmtMoney(d)}`, tone);
      else if (def.display === 'arrow') push(`${def.label} ${d > 0 ? '↑' : '↓'}`, tone);
      else push(`${def.label} ${signed(Math.round(d))}`, tone);
    }
  }
  if (eff.mood) {
    const before = s.m.mood;
    s.m.mood = clamp(before + eff.mood, -2, 2);
    if (s.m.mood !== before) push(`Mood ${eff.mood > 0 ? '↑' : '↓'}`, eff.mood > 0 ? 'up' : 'down');
  }
  if (eff.flags) Object.assign(s.flags, eff.flags);
  if (eff.add) for (const [k, v] of Object.entries(eff.add)) s.flags[k] = (s.flags[k] || 0) + v;
  if (eff.meet) {
    for (const id of [].concat(eff.meet)) {
      const b = g.bond(id);
      if (!b.met) { b.met = true; push(`Met ${g.name(id)}`, 'info'); }
    }
  }
  if (eff.bond) {
    for (const [id, v] of Object.entries(eff.bond)) {
      const b = g.bond(id);
      b.met = true;
      const before = b.bond;
      b.bond = clamp(b.bond + v, 0, 100);
      if (b.bond !== before) push(`${g.name(id)} ♦ ${signed(b.bond - before)}`, b.bond > before ? 'up' : 'down');
    }
  }
  if (eff.rivalry) {
    for (const [id, v] of Object.entries(eff.rivalry)) {
      const b = g.bond(id);
      b.met = true;
      const before = b.rivalry;
      b.rivalry = clamp(b.rivalry + v, 0, 100);
      if (b.rivalry !== before) push(`${g.name(id)} ⚔ ${signed(b.rivalry - before)}`, 'info');
    }
  }
  if (eff.romance) {
    for (const [id, v] of Object.entries(eff.romance)) {
      g.bond(id).romance = !!v;
      push(v ? `♥ ${g.name(id)}` : `♡ ${g.name(id)}`, v ? 'up' : 'down');
    }
  }
  if (eff.traits) {
    for (const t of eff.traits.remove || []) {
      if (s.traits.includes(t)) { s.traits = s.traits.filter((x) => x !== t); push(`Lost trait: ${g.content.traits[t]?.name ?? t}`, 'info'); }
    }
    for (const t of eff.traits.add || []) {
      if (!s.traits.includes(t)) { s.traits.push(t); push(`Trait: ${g.content.traits[t]?.name ?? t}`, 'info'); }
    }
  }
  if (eff.apt) for (const [k, v] of Object.entries(eff.apt)) { s.apt[k] = v; push(`Aptitude ${k}: ${v}`, 'info'); }
  if (eff.style) { s.style = eff.style; push(`Running style: ${g.content.styles[eff.style].name}`, 'info'); }
  if (eff.injury) {
    const cur = s.injury;
    if (!cur || cur.turns < eff.injury.turns) s.injury = { name: eff.injury.name, turns: eff.injury.turns };
    push(`Injury: ${eff.injury.name} (${eff.injury.turns} turns)`, 'down');
  }
  if (eff.heal && s.injury) { s.injury = null; push('Injury healed', 'up'); }
  if (eff.queue) {
    for (const q of [].concat(eff.queue)) {
      const item = typeof q === 'string' ? { id: q, in: 1 } : q;
      s.queue.push({ id: item.id, at: s.absTurn + (item.in ?? 1) });
    }
  }
  if (eff.log) g.log(eff.log);
  if (eff.note) push(eff.note, 'info');
  if (eff.ending) g.state.pendingEnding = eff.ending;
  if (eff.fn) {
    const extra = eff.fn(ctx);
    if (Array.isArray(extra)) out.push(...extra);
  }
  return out;
}

function expandAll(obj) {
  const entries = [];
  for (const [k, v] of Object.entries(obj)) {
    if (k === 'all') for (const id of STAT_IDS) entries.push([id, v]);
    else entries.push([k, v]);
  }
  return entries;
}
