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
//   lose:    'day'   (a turn-start scene takes this turn's day action away; the evening still happens)
//   queue:   'event.id' | { id, in: 2 }        ending: 'luft.end.lost'
//   log:     'text'          note: 'shown as an info line'
//   fn:      (ctx) => [summary lines] | void   (canon only; discs use rules and expressions)
//   Numbers in stats, roofs, m, bond, rivalry and add can be { expr: '6 + willpower / 120' }.
//   ── depth-pass additions ──
//   rstage:  { khan: 3 | '+1' | '-1' }        romance stage (card on rise)
//   suspicion: { khan: 2 }   lied: 'khan'      rel: { 'khan:flight': -5 }  (cast-to-cast)
//   castMood: { flight: -1 }  castStress: { flight: 20 }
//   linger:  { stress: 3, turns: 3, label: 'A letter from Bavaria' }   stress that stays a while
//   raceMod: { noise: 0.8, stats: { willpower: 1.05 }, label: 'Khan’s prayer' }   next race only
//   inv:     { mandarins: 1 }   own: ['earplugs']   card: { title, sub }
//   mail:    { from: 'khan', text: '…' | ['…', '…'] }   invite: { from, kind, text }
//   diary:   'an entry in the player character’s voice'   peek: 'KHAN · …'
//   sideline: { konig: 3 }   a cast runner is out of racing for 3 calendar years (and loses her ranking)
import { signed, fmtMoney, clamp } from './util.js';
import { fmt } from './scenes.js';
import { onDrink } from './vice.js';
import { setStage, stageName } from './romance.js';
import { addMail, addInvite, addPeek, addDiary } from './inbox.js';
import { num } from './expr.js';
import { noRoofs } from './difficulty.js';

// Effect registry, in application order: each entry applies its own key (and checks for it, so the
// order and guards are exactly the old applyEffects). Labels and typed params: EFFECT_INFO.
export const EFFECTS = [
  { key: 'stats', apply(eff, ctx, g, s, push, out) {
    if (eff.stats) {
      for (const [k, v] of expandAll(g, eff.stats, ctx)) {
        const got = g.addStat(k, v);
        if (got !== 0) push(`${signed(got)} ${g.content.statById[k].name}`, got > 0 ? 'up' : 'down', 'stat');
        else if (v > 0) push(`${g.content.statById[k].name} at its ceiling`, 'info');
      }
    }
  } },
  { key: 'roofs', apply(eff, ctx, g, s, push, out) {
    // Dynamic difficulty has no ceilings: roof changes do nothing and say nothing.
    if (eff.roofs && !noRoofs(g)) {
      const entries = expandAll(g, eff.roofs, ctx);
      const allSame = entries.length === g.content.statIds.length && entries.every(([, v]) => v === entries[0][1]);
      for (const [k, v] of entries) s.roofs[k] = clamp(s.roofs[k] + v, 50, g.content.config.statCap);
      if (allSame) push(`Ceilings ${signed(entries[0][1])} (all)`, entries[0][1] > 0 ? 'up' : 'down');
      else for (const [k, v] of entries) push(`${g.content.statById[k].name} ceiling ${signed(v)}`, v > 0 ? 'up' : 'down');
    }
  } },
  { key: 'm', apply(eff, ctx, g, s, push, out) {
    if (eff.m) {
      for (const [k, v0] of Object.entries(eff.m)) {
        const v = num(v0, ctx);
        const def = g.meterDef(k);
        if (!def) throw new Error(`Unknown meter "${k}"`);
        const before = s.m[k] ?? 0;
        const dv = g.scaleGain(k, v);
        const after = clamp(before + dv, def.min ?? -Infinity, def.max ?? Infinity);
        s.m[k] = after;
        const d = after - before;
        if (k === 'alcohol' && d > 0) onDrink(g, d);
        if (k === 'standing' && d < 0) s.flags._standingHitAt = s.absTurn;
        // A meter can drag another with it when it drops (path meters: onDrop: { other: perPoint }).
        const linkedLines = d < 0 && def.onDrop
          ? applyEffects({ m: Object.fromEntries(Object.entries(def.onDrop).map(([mk, per]) => [mk, Math.round(-d * per)])) }, ctx)
          : [];
        // A hidden meter shows no chip, unless it asks for one (chip: true; König's houses).
        if (d === 0 || (def.display === 'hidden' && !def.chip)) { out.push(...linkedLines); continue; }
        const good = def.invert ? d < 0 : d > 0;
        const tone = (k === 'stress' || def.vice) ? (d > 0 ? 'down' : 'up') : (good ? 'up' : 'down');
        if (def.display === 'money' && k !== 'money') push(`${def.label} ${d > 0 ? '+' : ''}${fmtMoney(d)}`, tone, k);
        else if (def.display === 'money') push(`${d > 0 ? '+' : ''}${fmtMoney(d)}`, tone, k);
        else if (def.display === 'arrow') push(`${def.label} ${d > 0 ? '↑' : '↓'}`, tone, k);
        else push(`${def.label} ${signed(Math.round(d))}`, tone, k);
        out.push(...linkedLines);
      }
    }
  } },
  { key: 'mood', apply(eff, ctx, g, s, push, out) {
    if (eff.mood) {
      const before = s.m.mood;
      s.m.mood = clamp(before + eff.mood, -2, 2);
      if (s.m.mood !== before) push(`Mood ${eff.mood > 0 ? '↑' : '↓'}`, eff.mood > 0 ? 'up' : 'down', 'mood');
    }
  } },
  { key: 'flags', apply(eff, ctx, g, s, push, out) {
    if (eff.flags) Object.assign(s.flags, eff.flags);
  } },
  { key: 'add', apply(eff, ctx, g, s, push, out) {
    if (eff.add) for (const [k, v] of Object.entries(eff.add)) s.flags[k] = (s.flags[k] || 0) + num(v, ctx);
  } },
  { key: 'meet', apply(eff, ctx, g, s, push, out) {
    if (eff.meet) {
      for (const id of [].concat(eff.meet)) {
        const b = g.bond(id);
        if (!b.met) { b.met = true; push(`Met ${g.name(id)}`, 'info'); }
      }
    }
  } },
  { key: 'bond', apply(eff, ctx, g, s, push, out) {
    if (eff.bond) {
      for (const [id, v] of Object.entries(eff.bond)) {
        const b = g.bond(id);
        b.met = true;
        const before = b.bond;
        b.bond = clamp(b.bond + g.scaleBond(num(v, ctx), id), 0, 100);
        // bondWords: [up, down] — someone whose bond is never shown as a number (Agnes Khan: Eejee).
        const bw = g.content.cast[id]?.bondWords;
        if (b.bond !== before) push(bw ? bw[b.bond > before ? 0 : 1] : `${g.name(id)} ♦ ${signed(b.bond - before)}`, b.bond > before ? 'up' : 'down', 'bond');
      }
    }
  } },
  { key: 'rivalry', apply(eff, ctx, g, s, push, out) {
    if (eff.rivalry) {
      for (const [id, v] of Object.entries(eff.rivalry)) {
        const b = g.bond(id);
        b.met = true;
        const before = b.rivalry;
        b.rivalry = clamp(b.rivalry + num(v, ctx), 0, 100);
        if (b.rivalry !== before) push(`${g.name(id)} ⚔ ${signed(b.rivalry - before)}`, 'info');
      }
    }
  } },
  { key: 'romance', apply(eff, ctx, g, s, push, out) {
    if (eff.romance) {
      // Compatibility: true = at least Together (stage 3); false = back to Thorn in your side at most.
      for (const [id, v] of Object.entries(eff.romance)) {
        const b = g.bond(id);
        const cur = b.rstage ?? 0;
        const r = v ? (cur < 3 ? setStage(g, id, 3) : null) : (cur > 1 ? setStage(g, id, 1, { exact: true }) : null);
        b.romance = (b.rstage ?? 0) >= 3;
        if (r || !v) push(v ? `♥ ${g.name(id)}` : `♡ ${g.name(id)}`, v ? 'up' : 'down');
      }
    }
  } },
  { key: 'rstage', apply(eff, ctx, g, s, push, out) {
    if (eff.rstage) {
      for (const [id, v] of Object.entries(eff.rstage)) {
        const r = setStage(g, id, v);
        if (r) push(`${r.up ? '♥' : '♡'} ${g.name(id)}: ${stageName(g, r.to)}`, r.up ? 'up' : 'down');
      }
    }
  } },
  { key: 'suspicion', apply(eff, ctx, g, s, push, out) {
    if (eff.suspicion) {
      for (const [id, v] of Object.entries(eff.suspicion)) {
        s.suspicion[id] = Math.max(0, (s.suspicion[id] || 0) + v);
        if (v > 0) push(`${g.content.cast[id]?.short || g.name(id)} noticed`, 'down');
      }
    }
  } },
  { key: 'lied', apply(eff, ctx, g, s, push, out) {
    if (eff.lied) for (const id of [].concat(eff.lied)) s.lied[id] = (s.lied[id] || 0) + 1;
  } },
  { key: 'rel', apply(eff, ctx, g, s, push, out) {
    if (eff.rel) {
      for (const [pair, v] of Object.entries(eff.rel)) {
        const [a, b] = pair.split(':');
        for (const [x, y] of [[a, b], [b, a]]) {
          const c = (s.cast[x] ||= { mood: 0, stress: 20, rel: {} });
          c.rel ||= {};
          c.rel[y] = clamp((c.rel[y] || 0) + v, -100, 100);
        }
        push(`${g.content.cast[a]?.short || a} ${v >= 0 ? '↔' : '⇹'} ${g.content.cast[b]?.short || b} ${signed(v)}`, 'info');
      }
    }
  } },
  { key: 'castMood', apply(eff, ctx, g, s, push, out) {
    if (eff.castMood) for (const [id, v] of Object.entries(eff.castMood)) { const c = (s.cast[id] ||= { mood: 0, stress: 20, rel: {} }); c.mood = clamp((c.mood || 0) + v, -2, 2); }
  } },
  { key: 'castStress', apply(eff, ctx, g, s, push, out) {
    if (eff.castStress) for (const [id, v] of Object.entries(eff.castStress)) { const c = (s.cast[id] ||= { mood: 0, stress: 20, rel: {} }); c.stress = clamp((c.stress || 0) + v, 0, 100); }
  } },
  { key: 'linger', apply(eff, ctx, g, s, push, out) {
    if (eff.linger) {
      for (const l of [].concat(eff.linger)) {
        s.linger.push({ stress: l.stress ?? 2, turns: l.turns ?? 3, label: l.label || 'Something on your mind' });
        push(`${l.label || 'It stays with you'}: stress for ${l.turns ?? 3} turns`, 'down');
      }
    }
  } },
  { key: 'raceMod', apply(eff, ctx, g, s, push, out) {
    if (eff.raceMod) {
      const cur = s.raceMods || { noise: 1, stats: {}, labels: [] };
      if (eff.raceMod.noise) cur.noise *= eff.raceMod.noise;
      for (const [k, v] of Object.entries(eff.raceMod.stats || {})) cur.stats[k] = (cur.stats[k] || 1) * v;
      if (eff.raceMod.label) cur.labels.push(eff.raceMod.label);
      s.raceMods = cur;
      if (eff.raceMod.label) push(`Next race: ${eff.raceMod.label}`, 'up');
    }
  } },
  { key: 'inv', apply(eff, ctx, g, s, push, out) {
    if (eff.inv) {
      for (const [id, v] of Object.entries(eff.inv)) {
        s.inv[id] = Math.max(0, (s.inv[id] || 0) + v);
        if (!s.inv[id]) delete s.inv[id];
        push(`${v > 0 ? '+' : '−'} ${g.content.items?.[id]?.name ?? id}`, 'info');
      }
    }
  } },
  { key: 'own', apply(eff, ctx, g, s, push, out) {
    if (eff.own) for (const id of [].concat(eff.own)) { if (!s.owned[id]) { s.owned[id] = true; push(`Got: ${g.content.items?.[id]?.name ?? id}`, 'up'); } }
  } },
  { key: 'card', apply(eff, ctx, g, s, push, out) {
    if (eff.card) g.pushCard(eff.card.title, eff.card.sub || '');
  } },
  { key: 'mail', apply(eff, ctx, g, s, push, out) {
    if (eff.mail) for (const m of [].concat(eff.mail)) addMail(s, m.from, [].concat(m.text).map((t) => fmt(t, ctx)));
  } },
  { key: 'invite', apply(eff, ctx, g, s, push, out) {
    if (eff.invite) for (const iv of [].concat(eff.invite)) addInvite(s, iv);
  } },
  { key: 'peek', apply(eff, ctx, g, s, push, out) {
    if (eff.peek) addPeek(s, eff.peek);
  } },
  { key: 'diary', apply(eff, ctx, g, s, push, out) {
    if (eff.diary) addDiary(s, eff.diary);
  } },
  { key: 'traits', apply(eff, ctx, g, s, push, out) {
    if (eff.traits) {
      for (const t of eff.traits.remove || []) {
        if (s.traits.includes(t)) { s.traits = s.traits.filter((x) => x !== t); push(`Lost trait: ${g.content.traits[t]?.name ?? t}`, 'info'); }
      }
      for (const t of eff.traits.add || []) {
        if (!s.traits.includes(t)) { s.traits.push(t); push(`Trait: ${g.content.traits[t]?.name ?? t}`, 'info'); }
      }
    }
  } },
  { key: 'apt', apply(eff, ctx, g, s, push, out) {
    if (eff.apt) for (const [k, v] of Object.entries(eff.apt)) { s.apt[k] = v; push(`Aptitude ${k}: ${v}`, 'info'); }
  } },
  { key: 'style', apply(eff, ctx, g, s, push, out) {
    if (eff.style) { s.style = eff.style; push(`Running style: ${g.content.styles[eff.style].name}`, 'info'); }
  } },
  { key: 'lose', apply(eff, ctx, g, s, push, out) {
    if (eff.lose === 'day') { s.lostDay = s.absTurn; push('No day action this turn', 'down'); }
  } },
  { key: 'injury', apply(eff, ctx, g, s, push, out) {
    if (eff.injury) {
      const cur = s.injury;
      if (!cur || cur.turns < eff.injury.turns) s.injury = { name: eff.injury.name, turns: eff.injury.turns };
      push(`Injury: ${eff.injury.name} (${eff.injury.turns} turns)`, 'down');
    }
  } },
  { key: 'heal', apply(eff, ctx, g, s, push, out) {
    if (eff.heal && s.injury) { s.injury = null; push('Injury healed', 'up'); }
  } },
  { key: 'queue', apply(eff, ctx, g, s, push, out) {
    if (eff.queue) {
      for (const q of [].concat(eff.queue)) {
        const item = typeof q === 'string' ? { id: q, in: 1 } : q;
        s.queue.push({ id: item.id, at: s.absTurn + (item.in ?? 1) });
      }
    }
  } },
  // sideline: { konig: 3 } — out of racing for that many calendar years, her points gone, and a
  // star's floor with them (engine/world.js).
  { key: 'sideline', apply(eff, ctx, g, s, push, out) {
    if (eff.sideline) {
      for (const [id, years] of Object.entries(eff.sideline)) {
        const npc = s.world?.npcs?.[id];
        if (!npc) continue;
        npc.out = s.time.year + years;
        npc.pts = [];
        npc.crippled = true;
        push(`${g.name(id)} is out of racing until ${npc.out}`, 'info');
      }
    }
  } },
  { key: 'log', apply(eff, ctx, g, s, push, out) {
    if (eff.log) g.log(eff.log);
  } },
  { key: 'note', apply(eff, ctx, g, s, push, out) {
    if (eff.note) push(eff.note, 'info');
  } },
  { key: 'ending', apply(eff, ctx, g, s, push, out) {
    if (eff.ending) g.state.pendingEnding = eff.ending;
  } },
  { key: 'fn', apply(eff, ctx, g, s, push, out) {
    if (eff.fn) {
      const extra = eff.fn(ctx);
      if (Array.isArray(extra)) out.push(...extra);
    }
  } },
];

// What each effect key takes, for the editor's pickers and the checker.
//   value: statMap ({ stat|all: n }), meterMap ({ meter: n }), castMap ({ castId: n }), flagMap
//          ({ flag: value }), castList, pairMap ({ 'a:b': n }), itemMap, itemList, traitEdit
//          ({ add: [], remove: [] }), aptMap, style, number, text, bool, event (id or { id, in }),
//          ending, spec (see example), fn (canon only)
//   expr:  true where numbers can be { expr } (engine/expr.js)
export const EFFECT_INFO = {
  stats: { group: 'Stats', label: 'Change stats', value: 'statMap', expr: true },
  roofs: { group: 'Stats', label: 'Change stat ceilings', value: 'statMap', expr: true },
  m: { group: 'Meters', label: 'Change meters', value: 'meterMap', expr: true },
  mood: { group: 'Meters', label: 'Mood up/down', value: 'number' },
  flags: { group: 'Flags', label: 'Set flags', value: 'flagMap' },
  add: { group: 'Flags', label: 'Add to number flags', value: 'flagMap', expr: true },
  meet: { group: 'People', label: 'Meet', value: 'castList' },
  bond: { group: 'People', label: 'Change bond', value: 'castMap', expr: true },
  rivalry: { group: 'People', label: 'Change rivalry', value: 'castMap', expr: true },
  romance: { group: 'People', label: 'Together / apart', value: 'castMap' },
  rstage: { group: 'People', label: 'Romance stage', value: 'castMap', example: { khan: '+1' } },
  suspicion: { group: 'People', label: 'Raise suspicion', value: 'castMap' },
  lied: { group: 'People', label: 'Lied to', value: 'castList' },
  rel: { group: 'People', label: 'Change relationship between two', value: 'pairMap' },
  castMood: { group: 'People', label: 'Their mood', value: 'castMap' },
  castStress: { group: 'People', label: 'Their stress', value: 'castMap' },
  linger: { group: 'Meters', label: 'Stress that lingers', value: 'spec', example: { stress: 3, turns: 3, label: 'A letter from home' } },
  raceMod: { group: 'Races', label: 'Next race only', value: 'spec', example: { noise: 0.8, stats: { willpower: 1.05 }, label: 'A prayer' } },
  inv: { group: 'Items', label: 'Give or take items', value: 'itemMap' },
  own: { group: 'Items', label: 'Own (upgrades)', value: 'itemList' },
  card: { group: 'Show', label: 'Full-screen card', value: 'spec', example: { title: 'TITLE', sub: 'subtitle' } },
  mail: { group: 'Show', label: 'Send mail', value: 'spec', example: { from: 'khan', text: 'Hello.' } },
  invite: { group: 'Show', label: 'Invite tonight', value: 'spec', example: { from: 'khan', kind: 'walk', text: 'Walk with me.' } },
  peek: { group: 'Show', label: 'Peek line', value: 'text' },
  diary: { group: 'Show', label: 'Diary entry', value: 'text' },
  traits: { group: 'Traits', label: 'Add or remove traits', value: 'traitEdit' },
  apt: { group: 'Stats', label: 'Set aptitudes', value: 'aptMap' },
  style: { group: 'Stats', label: 'Set running style', value: 'style' },
  lose: { group: 'Day', label: 'Lose the day', value: 'oneOf', words: ['day'] },
  injury: { group: 'Career', label: 'Injury', value: 'spec', example: { name: 'Torn ligament', turns: 4 } },
  heal: { group: 'Career', label: 'Heal injury', value: 'bool' },
  queue: { group: 'Events', label: 'Queue an event', value: 'event' },
  sideline: { group: 'Career', label: 'Sideline a runner (years)', value: 'castMap' },
  log: { group: 'Show', label: 'Log line', value: 'text' },
  note: { group: 'Show', label: 'Note line', value: 'text' },
  ending: { group: 'Career', label: 'End the career', value: 'ending' },
  fn: { group: 'Logic', label: 'Code (canon only)', value: 'fn' },
};

export function applyEffects(eff, ctx) {
  if (!eff) return [];
  if (Array.isArray(eff)) return eff.flatMap((e) => applyEffects(e, ctx));
  if (typeof eff === 'function') return applyEffects(eff(ctx), ctx);
  const g = ctx.game;
  const s = g.state;
  const out = [];
  const push = (text, tone = 'info', key = null) => out.push(key ? { text, tone, key } : { text, tone });

  for (const e of EFFECTS) e.apply(eff, ctx, g, s, push, out);
  return out;
}

// { all: n } spreads to every stat; `{ expr }` values are worked out here (engine/expr.js).
function expandAll(g, obj, ctx) {
  const entries = [];
  for (const [k, v0] of Object.entries(obj)) {
    const v = num(v0, ctx);
    if (k === 'all') for (const id of g.content.statIds) entries.push([id, v]);
    else entries.push([k, v]);
  }
  return entries;
}
