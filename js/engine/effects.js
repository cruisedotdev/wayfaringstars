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
//   fn:      (ctx) => [summary lines] | void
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

export function applyEffects(eff, ctx) {
  if (!eff) return [];
  if (Array.isArray(eff)) return eff.flatMap((e) => applyEffects(e, ctx));
  if (typeof eff === 'function') return applyEffects(eff(ctx), ctx);
  const g = ctx.game;
  const s = g.state;
  const out = [];
  const push = (text, tone = 'info', key = null) => out.push(key ? { text, tone, key } : { text, tone });

  if (eff.stats) {
    for (const [k, v] of expandAll(g, eff.stats)) {
      const got = g.addStat(k, v);
      if (got !== 0) push(`${signed(got)} ${g.content.statById[k].name}`, got > 0 ? 'up' : 'down', 'stat');
      else if (v > 0) push(`${g.content.statById[k].name} at its ceiling`, 'info');
    }
  }
  if (eff.roofs) {
    const entries = expandAll(g, eff.roofs);
    const allSame = entries.length === g.content.statIds.length && entries.every(([, v]) => v === entries[0][1]);
    for (const [k, v] of entries) s.roofs[k] = clamp(s.roofs[k] + v, 50, g.content.config.statCap);
    if (allSame) push(`Ceilings ${signed(entries[0][1])} (all)`, entries[0][1] > 0 ? 'up' : 'down');
    else for (const [k, v] of entries) push(`${g.content.statById[k].name} ceiling ${signed(v)}`, v > 0 ? 'up' : 'down');
  }
  if (eff.m) {
    for (const [k, v] of Object.entries(eff.m)) {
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
      if (d === 0 || def.display === 'hidden') { out.push(...linkedLines); continue; }
      const good = def.invert ? d < 0 : d > 0;
      const tone = (k === 'stress' || def.vice) ? (d > 0 ? 'down' : 'up') : (good ? 'up' : 'down');
      if (def.display === 'money' && k !== 'money') push(`${def.label} ${d > 0 ? '+' : ''}${fmtMoney(d)}`, tone, k);
      else if (def.display === 'money') push(`${d > 0 ? '+' : ''}${fmtMoney(d)}`, tone, k);
      else if (def.display === 'arrow') push(`${def.label} ${d > 0 ? '↑' : '↓'}`, tone, k);
      else push(`${def.label} ${signed(Math.round(d))}`, tone, k);
      out.push(...linkedLines);
    }
  }
  if (eff.mood) {
    const before = s.m.mood;
    s.m.mood = clamp(before + eff.mood, -2, 2);
    if (s.m.mood !== before) push(`Mood ${eff.mood > 0 ? '↑' : '↓'}`, eff.mood > 0 ? 'up' : 'down', 'mood');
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
      b.bond = clamp(b.bond + g.scaleBond(v, id), 0, 100);
      if (b.bond !== before) push(`${g.name(id)} ♦ ${signed(b.bond - before)}`, b.bond > before ? 'up' : 'down', 'bond');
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
    // Compatibility: true = at least Together (stage 3); false = back to Thorn in your side at most.
    for (const [id, v] of Object.entries(eff.romance)) {
      const b = g.bond(id);
      const cur = b.rstage ?? 0;
      const r = v ? (cur < 3 ? setStage(g, id, 3) : null) : (cur > 1 ? setStage(g, id, 1, { exact: true }) : null);
      b.romance = (b.rstage ?? 0) >= 3;
      if (r || !v) push(v ? `♥ ${g.name(id)}` : `♡ ${g.name(id)}`, v ? 'up' : 'down');
    }
  }
  if (eff.rstage) {
    for (const [id, v] of Object.entries(eff.rstage)) {
      const r = setStage(g, id, v);
      if (r) push(`${r.up ? '♥' : '♡'} ${g.name(id)}: ${stageName(g, r.to)}`, r.up ? 'up' : 'down');
    }
  }
  if (eff.suspicion) {
    for (const [id, v] of Object.entries(eff.suspicion)) {
      s.suspicion[id] = Math.max(0, (s.suspicion[id] || 0) + v);
      if (v > 0) push(`${g.content.cast[id]?.short || g.name(id)} noticed`, 'down');
    }
  }
  if (eff.lied) for (const id of [].concat(eff.lied)) s.lied[id] = (s.lied[id] || 0) + 1;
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
  if (eff.castMood) for (const [id, v] of Object.entries(eff.castMood)) { const c = (s.cast[id] ||= { mood: 0, stress: 20, rel: {} }); c.mood = clamp((c.mood || 0) + v, -2, 2); }
  if (eff.castStress) for (const [id, v] of Object.entries(eff.castStress)) { const c = (s.cast[id] ||= { mood: 0, stress: 20, rel: {} }); c.stress = clamp((c.stress || 0) + v, 0, 100); }
  if (eff.linger) {
    for (const l of [].concat(eff.linger)) {
      s.linger.push({ stress: l.stress ?? 2, turns: l.turns ?? 3, label: l.label || 'Something on your mind' });
      push(`${l.label || 'It stays with you'}: stress for ${l.turns ?? 3} turns`, 'down');
    }
  }
  if (eff.raceMod) {
    const cur = s.raceMods || { noise: 1, stats: {}, labels: [] };
    if (eff.raceMod.noise) cur.noise *= eff.raceMod.noise;
    for (const [k, v] of Object.entries(eff.raceMod.stats || {})) cur.stats[k] = (cur.stats[k] || 1) * v;
    if (eff.raceMod.label) cur.labels.push(eff.raceMod.label);
    s.raceMods = cur;
    if (eff.raceMod.label) push(`Next race: ${eff.raceMod.label}`, 'up');
  }
  if (eff.inv) {
    for (const [id, v] of Object.entries(eff.inv)) {
      s.inv[id] = Math.max(0, (s.inv[id] || 0) + v);
      if (!s.inv[id]) delete s.inv[id];
      push(`${v > 0 ? '+' : '−'} ${g.content.items?.[id]?.name ?? id}`, 'info');
    }
  }
  if (eff.own) for (const id of [].concat(eff.own)) { if (!s.owned[id]) { s.owned[id] = true; push(`Got: ${g.content.items?.[id]?.name ?? id}`, 'up'); } }
  if (eff.card) g.pushCard(eff.card.title, eff.card.sub || '');
  if (eff.mail) for (const m of [].concat(eff.mail)) addMail(s, m.from, [].concat(m.text).map((t) => fmt(t, ctx)));
  if (eff.invite) for (const iv of [].concat(eff.invite)) addInvite(s, iv);
  if (eff.peek) addPeek(s, eff.peek);
  if (eff.diary) addDiary(s, eff.diary);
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
  if (eff.lose === 'day') { s.lostDay = s.absTurn; push('No day action this turn', 'down'); }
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
  // sideline: { konig: 3 } — out of racing for that many calendar years, her points gone, and a
  // star's floor with them (engine/world.js).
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
  if (eff.log) g.log(eff.log);
  if (eff.note) push(eff.note, 'info');
  if (eff.ending) g.state.pendingEnding = eff.ending;
  if (eff.fn) {
    const extra = eff.fn(ctx);
    if (Array.isArray(extra)) out.push(...extra);
  }
  return out;
}

function expandAll(g, obj) {
  const entries = [];
  for (const [k, v] of Object.entries(obj)) {
    if (k === 'all') for (const id of g.content.statIds) entries.push([id, v]);
    else entries.push([k, v]);
  }
  return entries;
}
