// Modular traits (the editor's Traits tab). A trait can carry `parts`, each one sentence:
//
//   { kind: 'mod', what, target, dir: 'raise'|'lower', pct, while }
//       "raises her Speed gains from training by 20%, while Stress is under 40"
//   { kind: 'when', on, chance, if, do, cue, cooldown, once }
//       "When she rests, 30% of the time: Energy −10. She reads: 'You lie awake.'"
//
// `mod` parts are read live (traitFactor, below). `when` parts compile into ordinary rules
// (disc/compile.js traitRules), so they share the rules' moments plus the action moments here.
// Canon traits have no parts: content.traitParts is unset and every factor is exactly 1.
import { evalCond } from './conditions.js';

// What a `mod` part can change. `key`: what `target` names (a stat, a bar, or nothing).
export const MOD_WHAT = {
  statGain: { label: 'stat gains from training', key: 'stat' },
  raceStat: { label: 'stats in races', key: 'stat' },
  meterRise: { label: 'gains (a bar)', key: 'meter' },
  meterDrop: { label: 'losses (a bar)', key: 'meter' },
  bondGain: { label: 'bond gains', key: null },
  trainFail: { label: 'training fail risk', key: null },
  trainEnergy: { label: 'training energy cost', key: null },
  workPay: { label: 'pay from shifts', key: null },
};

// The action moments a `when` part can use besides the rule moments (rules.js TRIGGERS).
export const ACTION_MOMENTS = {
  'action:train': 'she trains',
  'action:rest': 'she rests',
  'action:social': 'she socializes',
  'action:outing': 'she goes out',
  'action:work': 'she works a shift',
  'action:clinic': 'she goes to the clinic',
  'action:race': 'she races',
};

export function partFactor(p) {
  const n = Math.max(0, Number(p.pct) || 0) / 100;
  return p.dir === 'lower' ? Math.max(0, 1 - n) : 1 + n;
}

// The product of every held trait's `mod` parts for `what` (and `key`, when it names one).
export function traitFactor(game, what, key) {
  if (!game.content.traitParts) return 1;
  let f = 1;
  let ctx = null;
  for (const t of game.activeTraits()) {
    for (const p of game.content.traits?.[t]?.parts || []) {
      if (p.kind !== 'mod' || p.what !== what) continue;
      if (MOD_WHAT[what]?.key && p.target && p.target !== '*' && p.target !== key) continue;
      if (p.while && !evalCond(p.while, (ctx ||= game.ctx()))) continue;
      f *= partFactor(p);
    }
  }
  return f;
}

// A plain sentence for a part (the trait's description when it has none, and the editor's preview).
// `names` gives { stat(id), meter(id), moment(id), cond(c), effects(e) } → text.
export function partSentence(p, names) {
  if (p.kind === 'mod') {
    const w = MOD_WHAT[p.what];
    if (!w) return '';
    const tgt = w.key === 'stat' ? (p.target && p.target !== '*' ? `${names.stat(p.target)} ` : '') : w.key === 'meter' ? `${names.meter(p.target || 'stress')} ` : '';
    const what = w.key === 'meter' ? `${tgt}${p.what === 'meterRise' ? 'gains' : 'losses'}` : `${tgt}${w.label}`;
    const pct = Number(p.pct) || 0;
    const verb = p.dir === 'lower' ? (pct >= 100 ? 'Stops' : 'Lowers') : 'Raises';
    return `${verb} her ${what}${pct >= 100 && p.dir === 'lower' ? '' : ` by ${pct}%`}${p.while ? `, while ${names.cond(p.while)}` : ''}.`;
  }
  if (p.kind === 'when') {
    const ch = p.chance != null && Number(p.chance) < 100 ? `, ${Number(p.chance)}% of the time` : '';
    const iff = p.if ? `, if ${names.cond(p.if)}` : '';
    const eff = p.do ? names.effects(p.do) : '';
    return `When ${names.moment(p.on)}${ch}${iff}: ${eff || 'nothing'}.`;
  }
  return '';
}

// Rule moments as they read after "When".
const MOMENTS = {
  turnStart: 'a turn starts', turnEnd: 'a turn ends', monthEnd: 'a month ends', yearEnd: 'a year ends',
  raceBefore: 'she lines up for a race', raceResult: 'a race ends', trainFail: 'training fails', hail: 'she hails a stable',
  graduation: 'she graduates', expelled: 'she’s expelled', retire: 'she retires', rankMark: 'she crosses a world-rank mark', summit: 'she reaches World No.1',
};
const OPS_WORDS = (c) => ('lt' in c ? `under ${c.lt}` : 'lte' in c ? `${c.lte} or less` : 'gt' in c ? `over ${c.gt}` : 'gte' in c ? `${c.gte} or more` : 'eq' in c ? `exactly ${c.eq}` : '');

// Names for partSentence from a content-like object ({ statById, coreMeters, cast, … } plus the
// disc's own meters). Conditions use describeCond; anything it can't say reads "a condition holds".
export function traitNames(content, { meters = {}, triggers = {}, describeCond } = {}) {
  const sign = (v) => (v > 0 ? `+${v}` : `−${Math.abs(v)}`);
  const stat = (id) => content.statById?.[id]?.name || id;
  const meter = (id) => meters[id]?.name || content.coreMeters?.[id]?.label || (id === 'money' ? 'Money' : id);
  const who = (id) => content.cast?.[id]?.name || id;
  return {
    stat, meter,
    moment: (on) => ACTION_MOMENTS[on] || MOMENTS[on] || (triggers[on]?.label ? triggers[on].label.toLowerCase() : on || '…'),
    cond: (c) => {
      const fake = { content, state: {}, meterDef: (id) => ({ label: meter(id) }), name: who };
      let t = null;
      try { t = describeCond?.(c, fake); } catch { t = null; }
      if (!t && c?.meter && c.meter in { ...meters, ...(content.coreMeters || {}) }) t = `${meter(c.meter)} ${OPS_WORDS(c)}`;
      if (!t && c?.careerYear != null) t = `career year ${typeof c.careerYear === 'object' ? OPS_WORDS(c.careerYear) : c.careerYear}`;
      return t || (c?.expr ? c.expr : 'a condition holds');
    },
    effects: (e) => {
      const out = [];
      for (const [k, v] of Object.entries(e.m || {})) if (typeof v === 'number') out.push(k === 'money' ? `${v < 0 ? '−' : '+'}¥${Math.abs(v).toLocaleString('en-US')}` : `${meter(k)} ${sign(v)}`);
      for (const [k, v] of Object.entries(e.stats || {})) if (typeof v === 'number') out.push(`${stat(k)} ${sign(v)}`);
      for (const [k, v] of Object.entries(e.bond || {})) if (typeof v === 'number') out.push(`bond with ${who(k)} ${sign(v)}`);
      if (e.mood) out.push(e.mood > 0 ? 'mood up' : 'mood down');
      if (e.traits?.add?.length) out.push(`gains ${e.traits.add.join(', ')}`);
      if (e.traits?.remove?.length) out.push(`loses ${e.traits.remove.join(', ')}`);
      if (e.injury) out.push('an injury');
      if (e.queue || e.play) out.push('a scene');
      return out.join(', ');
    },
  };
}
