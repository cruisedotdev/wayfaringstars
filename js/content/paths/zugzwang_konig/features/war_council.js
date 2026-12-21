// Zugzwang König, round three (docs/konig/PLAN.md §5, 139–143): the war council. A feature module
// (see features/index.js).
//
// The war rolls every turn now (141; mech.js warMonth reads the roll made here). The story still
// counts calendar months (war.js / war_world.js MONTHS, the War Map's MONTH n): a turn is half of one.
//   The council (139)   each turn she gives one order from the War Map (warActions, below): push,
//                       hold, cut their supply, a raid, talks through Brussels. With none, the
//                       generals hold. The turn's result = the order + the funding + the knights + her
//                       visit + the roll (councilRoll). konig.wc.room (the first council) and
//                       konig.wc.c.* (now and then, on the turns between the month scenes) give the
//                       order in a scene instead.
//   The knights (140)   sent from the War Map through features/institute.js (sendToFront and the
//                       rest; a small local roster if that file doesn't export them). Each knight at
//                       the front tilts every turn; some fall (knightFalls): Pressure, House Beowulf
//                       and the knight's own house down, konig.wc.funeral the turn after. A company of
//                       squires tilts it too, and loses squires (named in THIS MORNING).
//   The front (142)     the day action "Go to the Front" (konig.wc.front): Strasbourg, the Saar or a
//                       field hospital, one heartbeat. Clean: the next turn leans hard her way.
//   Beowulf's offer (143)  House Beowulf 80%+, she's Head, no war: Heinrich offers to get Venus out of
//                       the way (konig.wc.offer). Yes: wcRoute ← 'beowulf', warStage ← 1, konig.wc.hit
//                       then konig.war.talks1 (as Zange's order does), and at Strasbourg she can't go
//                       back for Venus (war.js). No: he asks again twelve turns later. Neither choice
//                       says the war is coming (Soup: it's a surprise); nor does Zange's.
//
// State: s.kp.council { op, next, boost, squads, uses, last, month, unburied, fallen, squiresLost }.
// Flags ←: wcRoute ('beowulf'), wcOfferAt (absolute turn of the last offer), wcOffers (count),
// wcKnightsSent (the knights have gone once: konig.wc.knights.go played).
import * as C from '../committee.js';
import { PEACE_AT, sideline, fundWar } from '../mech.js';
import { frontWhere } from '../warmap.js';
import * as INST from './institute.js';
import { SeededRNG } from '../../../../engine/rng.js';
import { fmtMoney } from '../../../../engine/util.js';

const S = (ctx) => ctx.game.state;
const F = (ctx) => ctx.game.state.flags;
const K = (s) => ((s.kp ||= { goals: [], last: {}, touch: {} }).council ||= { op: null, next: 0, boost: 0, squads: 0, uses: {}, unburied: [], fallen: [], squiresLost: 0 });
const AT_WAR = { all: [{ flag: 'warOn' }, { notFlag: 'warEnd' }] };
const JAPAN = { phase: 'program' };
const turnsIn = (s) => s.absTurn - (s.flags.warStartAbs ?? s.absTurn);
// The turns between war.js's month scenes (those play on the first turn of each month).
const BETWEEN = { fn: (ctx) => S(ctx).time.turn % 2 === 1 };

// ───────────────────────── the numbers ─────────────────────────
// Every turn: e = the lean (+ German). Each kind's chance is 0.33 ± e (5%–85%, together at most 92%),
// the rest is a stalemate. A good turn moves the front 4–8 × gw (+ bonus), a bad one 4–8 × fw.
// Checked with tools (docs/konig/PLAN.md §5, "How round three came out").
export const WAR = {
  base: -0.25, funded: 0.27,          // unfunded, the turns lean French; funded, about even
  drift: 0.02, driftFrom: 12,         // after six months, France mobilizes: −0.02 a turn
  knight: 0.02, knightCap: 6,         // each knight at the front (six count)
  squad: 0.04, squadMax: 2, squadSize: 30,
  visitClean: 0.12, visitBonus: 2, visitShaky: 0.05,
  lo: 4, hi: 8,
  knightRisk: 0.025,                  // a turn, per knight at the front (× the order's risk)
  raidRisk: 0.25,                     // a raid: one knight
  squadRisk: 0.12,                    // a turn, per company
};
export const OPS = {
  push: { label: 'Push', e: 0.12, gw: 1.4, fw: 1.25, risk: 2, cost: { treasury: 25 }, pressure: 1,
    hint: 'Leans German, bigger swings. Treasury −€25k. Pressure +1. Knight risk ×2.' },
  hold: { label: 'Hold', e: 0, gw: 0.8, fw: 0.85,
    hint: 'Smaller swings. Free.' },
  supply: { label: 'Cut their supply', e: 0.03, gw: 1, fw: 0.9, next: 0.12, cost: { treasury: 20 }, houses: { auzmuerzer: -2 },
    hint: 'The turn after leans German. Treasury −€20k. Auzmuerzer −2.' },
  raid: { label: 'Raid', e: 0.09, gw: 1, fw: 1, bonus: 3, needsKnight: true,
    hint: 'Leans German. Good turn: front +3. May cost a knight.' },
  talks: { label: 'Talks through Brussels', e: 0, pg: -0.08, pf: -0.15, gw: 0.8, fw: 0.5, pressure: -2, houses: { fritz: 2, beowulf: -3 },
    hint: 'Smaller losses, smaller gains. Pressure −2. Fritz +2. Beowulf −3.' },
};
const OP_ORDER = ['push', 'hold', 'supply', 'raid', 'talks'];
// The War Map's table: what each order does, and what it costs.
const OP_ROW = {
  push: ['Leans German. Bigger swings. Knight risk ×2.', 'Treasury −€25k · Pressure +1'],
  hold: ['Smaller swings.', 'Free'],
  supply: ['The turn after leans German.', 'Treasury −€20k · Auzmuerzer −2'],
  raid: ['Leans German. Good turn: front +3. May cost a knight.', 'Needs a knight there'],
  talks: ['Smaller losses, smaller gains.', 'Pressure −2 · Fritz +2 · Beowulf −3'],
};

// ───────────────────────── the knights (features/institute.js) ─────────────────────────
// The Institute's API when it's there; otherwise a small roster of our own (s.kp.council.fb).
const FB_KNIGHTS = [
  ['Ingrid Falk', 'beowulf'], ['Theresa Brandt', 'linder'], ['Marlene Kurz', 'asche'], ['Sabine Roth', 'muller'],
  ['Greta Winkler', 'schulz'], ['Ottilie Hahn', 'geriat'], ['Johanna Seidel', 'fritz'], ['Paula Engel', 'auzmuerzer'],
];
const hasInst = () => typeof INST.sendToFront === 'function' && typeof INST.knightFalls === 'function';
function fb(game) {
  const k = K(game.state);
  return (k.fb ||= { knights: FB_KNIGHTS.map(([name, house], i) => ({ id: `fbk${i}`, name, house, status: 'active' })) });
}
function roster(game) {
  if (hasInst()) { INST.ensureInstitute?.(game); return game.state.kp?.institute?.knights || []; }
  return fb(game).knights;
}
export const knightsAtFront = (game) => roster(game).filter((x) => x.status === 'front');
const knightsFree = (game) => (hasInst() ? (INST.activeKnights?.(game) || []) : fb(game).knights.filter((x) => x.status === 'active'));
function sendKnights(game, n) {
  if (hasInst()) return INST.sendToFront(game, n) || [];
  const out = fb(game).knights.filter((x) => x.status === 'active').slice(0, n);
  for (const x of out) x.status = 'front';
  return out;
}
function knightFalls(game, why) {
  if (hasInst()) return INST.knightFalls(game, why) || null;
  const list = knightsAtFront(game);
  if (!list.length) return null;
  const x = list[Math.floor(new SeededRNG(`fbfall-${game.state.seed}-${game.state.absTurn}`).next() * list.length)];
  x.status = 'fallen';
  game.notice(`${x.name}, a knight, is killed ${why}.`, 'bad');
  return x;
}
function bringHome(game) {
  const k = K(game.state);
  k.squads = 0;
  if (hasInst()) { INST.returnFromFront?.(game); return; }
  for (const x of fb(game).knights) if (x.status === 'front') x.status = 'active';
}

// ───────────────────────── the turn's roll (hooks.turnStart, before mech.js reads it) ─────────────────────────
const SQ_FIRST = ['Lena', 'Mia', 'Anna', 'Lea', 'Marie', 'Sophie', 'Katrin', 'Jule', 'Nele', 'Frieda', 'Ida', 'Romy', 'Tilda', 'Carla', 'Emma', 'Wiebke'];
const SQ_LAST = ['Hartmann', 'Vogt', 'Kessler', 'Lorenz', 'Baumann', 'Krämer', 'Sommer', 'Graf', 'Ziegler', 'Haas', 'Pohl', 'Brandl', 'Huber', 'Fuchs', 'Lang', 'Moser'];
const where = (s) => frontWhere(s.m.front ?? 50).held || 'the Rhine';
const KIND_WORD = { german: 'a good turn', stalemate: 'nobody moved', french: 'a bad turn' };
const plus = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');

export function councilRoll(game) {
  const s = game.state;
  const f = s.flags;
  const k = K(s);
  const eff = { m: {} };
  // After the war: the knights come home.
  if (f.warEnd) {
    if (!k.home) { k.home = true; bringHome(game); }
    return null;
  }
  if (!C.atWar(game)) return null;
  const n = turnsIn(s);
  // The war's first turn (Strasbourg): no roll yet.
  if (n <= 0) { s.turnNotes.push('COUNCIL · One order a turn, from the War Map. None: the generals hold.'); return null; }
  // Venus saved: the peace comes (mech.js), nobody rolls.
  if (f.venusSaved && n >= PEACE_AT) return null;
  if (k.month?.abs === s.absTurn) return null;
  const rng = new SeededRNG(`council-${s.seed}-${s.absTurn}`);
  const id = k.op || 'hold';
  const op = OPS[id];
  const funded = f.warFundedAt != null && s.absTurn - f.warFundedAt <= 4;
  const kn = knightsAtFront(game).length;
  let e = WAR.base + (funded ? WAR.funded : 0) + op.e + (id !== 'supply' ? k.next || 0 : 0) + Math.min(WAR.knightCap, kn) * WAR.knight
    + (k.squads || 0) * WAR.squad + (k.boost || 0) - WAR.drift * Math.max(0, n - WAR.driftFrom);
  let pg = Math.max(0.05, Math.min(0.85, 0.33 + e + (op.pg || 0)));
  let pf = Math.max(0.05, Math.min(0.85, 0.33 - e + (op.pf || 0)));
  if (pg + pf > 0.92) { const r = 0.92 / (pg + pf); pg *= r; pf *= r; }
  const r = rng.next();
  const kind = r < pg ? 'german' : r < pg + pf ? 'french' : 'stalemate';
  const step = rng.int(WAR.lo, WAR.hi);
  const delta = kind === 'german' ? Math.round(step * op.gw) + (op.bonus || 0) + (k.boost >= WAR.visitClean ? WAR.visitBonus : 0)
    : kind === 'french' ? -Math.round(step * op.fw) : rng.int(-2, 2);
  k.month = { abs: s.absTurn, kind, delta, op: id, ordered: !!k.op };
  k.last = k.month;
  k.uses[id] = (k.uses[id] || 0) + 1;
  k.op = null;
  k.next = op.next || 0;
  k.boost = 0;
  // How the turn went lands on her a little.
  eff.m.pressure = kind === 'german' ? -2 : kind === 'french' ? 1 : 0;
  s.turnNotes.push(`FRONT · ${k.month.ordered ? op.label : 'Hold (no order)'}: ${KIND_WORD[kind]}, ${plus(delta)}.`);
  // Who doesn't come back. One knight a turn at most.
  const risk = op.risk || 1;
  const pk = Math.min(0.6, kn * WAR.knightRisk * risk + (id === 'raid' && kn ? WAR.raidRisk : 0));
  if (kn && rng.next() < pk) {
    const why = id === 'raid' && rng.next() < 0.7 ? `on a raid behind the line near ${where(s)}` : `at the front near ${where(s)}`;
    const x = knightFalls(game, why);
    if (x) {
      k.fallen.push({ name: x.name, house: x.house || null, abs: s.absTurn, why });
      k.unburied.push({ name: x.name, house: x.house || null, why });
      eff.m.pressure += 3;
      eff.m.hBeowulf = (eff.m.hBeowulf || 0) - 2;
      if (x.house && C.HOUSE_BY_ID[x.house] && x.house !== 'beowulf') eff.m[C.meterOf(x.house)] = (eff.m[C.meterOf(x.house)] || 0) - 3;
      else eff.m.hBeowulf -= 1;
      s.queue.push({ id: 'konig.wc.funeral', at: s.absTurn + 1 });
    }
  }
  // The squires.
  for (let c = 0; c < (k.squads || 0); c++) {
    if (rng.next() >= WAR.squadRisk * risk) continue;
    const dead = rng.int(1, 2);
    const names = Array.from({ length: dead }, () => `${rng.pick(SQ_FIRST)} ${rng.pick(SQ_LAST)}`);
    k.squiresLost += dead;
    const inst = s.kp?.institute;
    if (inst?.squiresFront) inst.squiresFront = Math.max(0, inst.squiresFront - dead);
    const h = rng.pick(C.HOUSES);
    eff.m.pressure += 2;
    eff.m[h.meter] = (eff.m[h.meter] || 0) - 2;
    s.turnNotes.push(`THE LISTS · ${dead === 1 ? 'A squire' : 'Two squires'} killed near ${where(s)}: ${names.join(' and ')}. Pressure +2. ${h.short} −2.`);
    break;
  }
  if (!eff.m.pressure) delete eff.m.pressure;
  return eff;
}

// The THIS MORNING reminder, after the roll (and on every turn of the war).
function councilNote(game) {
  const s = game.state;
  if (!C.atWar(game) || turnsIn(s) <= 0) return;
  if (s.flags.venusSaved && turnsIn(s) >= PEACE_AT) return;
  const k = K(s);
  if (!k.op) s.turnNotes.push('COUNCIL · No order yet: the generals hold.');
}

// ───────────────────────── orders (the War Map's buttons; the council scenes) ─────────────────────────
export function giveOrder(game, id) {
  const s = game.state;
  const k = K(s);
  const op = OPS[id];
  if (!C.atWar(game)) return 'There’s no war.';
  if (k.op) return `Already ordered: ${OPS[k.op].label}.`;
  if (op.needsKnight && !knightsAtFront(game).length) return 'Needs a knight at the front.';
  if (op.cost?.treasury && (s.m.treasury ?? 0) < op.cost.treasury) return 'The treasury can’t cover it.';
  k.op = id;
  const bits = [];
  if (op.cost?.treasury) { s.m.treasury -= op.cost.treasury; bits.push(`Treasury −€${op.cost.treasury}k`); }
  if (op.pressure) { game.addMeter('pressure', op.pressure); bits.push(`Pressure ${op.pressure > 0 ? '+' : ''}${op.pressure}`); }
  for (const [h, v] of Object.entries(op.houses || {})) { game.addMeter(C.meterOf(h), v); bits.push(`${C.HOUSE_BY_ID[h].short} ${v > 0 ? '+' : ''}${v}`); }
  return `Order: ${op.label}.${bits.length ? ` ${bits.join('. ')}.` : ''}`;
}
// The order as a scene choice: `do` for a { text, hint, do } option.
const orderDo = (id) => ({ fn: (ctx) => { const t = giveOrder(ctx.game, id); return t ? [t] : []; } });
const orderChoice = (id, text, rest = {}) => {
  const c = OPS[id].cost?.treasury;
  return { text, hint: OPS[id].hint, do: orderDo(id), ...(c ? { req: { meter: 'treasury', gte: c }, lockText: 'The treasury can’t pay for it.' } : {}), ...rest };
};

function sendTwo(game) {
  const s = game.state;
  if (!C.atWar(game)) return 'There’s no war.';
  const out = sendKnights(game, 2);
  if (!out.length) return 'No knights left.';
  if (!s.flags.wcKnightsSent) { s.flags.wcKnightsSent = true; s.queue.push({ id: 'konig.wc.knights.go', at: s.absTurn + 1 }); }
  return `${out.map((x) => x.name).join(' and ')} ${out.length === 1 ? 'goes' : 'go'} to the front. ${knightsAtFront(game).length} there now.`;
}
function sendCompany(game) {
  const k = K(game.state);
  if (!C.atWar(game)) return 'There’s no war.';
  if ((k.squads || 0) >= WAR.squadMax) return 'Both companies are already there.';
  // The Institute keeps the count of squires (features/institute.js), when it's there.
  if (typeof INST.sendSquires === 'function' && INST.sendSquires(game, WAR.squadSize) === 0) return 'Not enough squires left.';
  k.squads = (k.squads || 0) + 1;
  game.addMeter('hAsche', -2);
  return `${WAR.squadSize} squires go to the front. Asche −2.`;
}

// The War Map's buttons (index.js panels: war). Free: they don't spend the day.
// Each carries bot(game, opts, r) → true when js/sim/bot.js should press it.
export function warActions(game) {
  if (!C.atWar(game)) return [];
  const s = game.state;
  const f = s.flags;
  const k = K(s);
  const out = [];
  const fundedFor = f.warFundedAt != null ? s.absTurn - f.warFundedAt : 99;
  out.push({ id: 'fund.treasury', inline: true, label: 'Fund from the treasury (€100k)', run: (g) => fundWar(g, 'treasury'),
    bot: (g, o) => fundedFor >= 3 && (s.m.treasury ?? 0) >= (o.strong ? 110 : 150) && f.warFundedAt !== s.absTurn });
  out.push({ id: 'fund.personal', inline: true, label: `Fund from your own money (${fmtMoney(3000000)})`, run: (g) => fundWar(g, 'personal'),
    bot: (g, o) => o.strong && fundedFor >= 3 && (s.m.treasury ?? 0) < 110 && s.m.money >= 3500000 && f.warFundedAt !== s.absTurn });
  if (s.flags.venusSaved && turnsIn(s) >= PEACE_AT) return out;
  if (!k.op) for (const id of OP_ORDER) {
    const op = OPS[id];
    const cost = op.cost?.treasury ? ` (−€${op.cost.treasury}k)` : '';
    out.push({ id: `op.${id}`, inline: true, label: `Order: ${op.label}${cost}`, run: (g) => giveOrder(g, id), bot: (g, o, r) => botOrder(g, o, r) === id });
  }
  const free = knightsFree(game).length;
  const there = knightsAtFront(game).length;
  if (free) out.push({ id: 'send.knights', inline: true, label: `Send two knights (${free} at home)`, run: sendTwo, bot: (g, o, r) => (o.strong ? there < 4 && (s.m.front ?? 50) < 70 : there < 2 && r < 0.15) });
  if ((k.squads || 0) < WAR.squadMax) out.push({ id: 'send.squires', inline: true, label: `Send a company of squires (${WAR.squadSize})`, run: sendCompany, bot: (g, o) => o.strong && (s.m.front ?? 50) < 35 });
  if (there || k.squads) out.push({ id: 'home', inline: true, label: 'Bring them home', run: (g) => { bringHome(g); return 'Everyone at the front comes home.'; }, bot: () => false });
  return out;
}

// What the bots order (js/sim/bot.js presses the matching button). → op id or null
function botOrder(game, o, r) {
  const s = game.state;
  const tr = s.m.treasury ?? 0;
  const kn = knightsAtFront(game).length;
  const front = s.m.front ?? 50;
  if (!o.strong) {
    // A plain player: an order about half the time, picked without much thought.
    const k = K(s);
    if (k._botAt === s.absTurn) return k._bot;
    k._botAt = s.absTurn;
    k._bot = r < 0.5 ? null : ['push', 'hold', 'supply', 'talks', kn ? 'raid' : 'hold'][Math.floor(r * 10) % 5];
    if (k._bot === 'push' && tr < 125) k._bot = 'hold';
    if (k._bot === 'supply' && tr < 120) k._bot = 'hold';
    return k._bot;
  }
  if ((s.m.pressure ?? 0) >= 75) return 'talks';
  if (kn >= 2 && front > 25 && s.absTurn % 3 === 0) return 'raid';
  if (tr >= 140 && front < 85) return s.absTurn % 3 === 1 ? 'supply' : 'push';
  if (tr >= 45) return 'supply';
  return kn ? 'raid' : 'hold';
}

// The War Map's council section (warmap.js warMapView).
export function councilBlocks(game) {
  const s = game.state;
  const f = s.flags;
  const k = K(s);
  const blocks = [];
  if (!C.atWar(game)) {
    const fallen = k.fallen.length;
    if (fallen || k.squiresLost) blocks.push({ text: `The house lost ${fallen} knight${fallen === 1 ? '' : 's'}${k.squiresLost ? ` and ${k.squiresLost} squire${k.squiresLost === 1 ? '' : 's'}` : ''} at the front.`, tone: 'dim' });
    return blocks;
  }
  const acts = Object.fromEntries(warActions(game).map((a) => [a.id, a]));
  const btn = (id, label, off = null, missing = 'Not now.') => (acts[id] ? { label, run: acts[id].run, off } : { label, run: () => null, off: missing });
  // Funding.
  const n = f.warFunds || 0;
  const ago = f.warFundedAt != null ? s.absTurn - f.warFundedAt : null;
  const funded = ago != null && ago < 4;
  const signed = f.warFundedAt === s.absTurn ? 'Signed this turn.' : null;
  blocks.push({ head: 'FUNDING', sub: funded ? `Funded: ${4 - ago} more turn${4 - ago === 1 ? '' : 's'} · ${n} paid` : `Not funded · ${n} paid` });
  blocks.push({ list: [
    { name: 'Treasury', desc: 'Four turns at even odds. Front +2. Beowulf +2.', right: '€100k', act: btn('fund.treasury', 'Fund: treasury', signed || ((s.m.treasury ?? 0) < 100 ? 'Not enough.' : null)) },
    { name: 'Your money', desc: 'Same as the treasury.', right: fmtMoney(3000000), act: btn('fund.personal', 'Fund: your money', signed || (s.m.money < 3000000 ? 'Not enough.' : null)) },
    { name: 'Unfunded', desc: 'The turns lean French. Beowulf slips.', tone: funded ? 'dim' : 'down' },
  ] });
  // The order.
  const saved = f.venusSaved && turnsIn(s) >= PEACE_AT;
  blocks.push({ head: 'ORDERS', sub: k.op ? `This turn: ${OPS[k.op].label}` : saved ? 'The peace is coming' : 'One a turn. None: the generals hold.' });
  if (k.last) blocks.push({ text: `Last turn: ${k.last.ordered ? OPS[k.last.op].label : 'no order'}, ${KIND_WORD[k.last.kind]} (${plus(k.last.delta)}).`, tone: k.last.kind === 'german' ? 'up' : k.last.kind === 'french' ? 'down' : null });
  if (!saved) {
    const there = knightsAtFront(game).length;
    blocks.push({ list: OP_ORDER.map((id) => ({
      name: OPS[id].label, desc: OP_ROW[id][0], right: OP_ROW[id][1],
      tone: k.op === id ? 'up' : k.op ? 'dim' : null,
      act: k.op ? null : btn(`op.${id}`, OPS[id].label, id === 'raid' && !there ? 'No knight there.' : ((s.m.treasury ?? 0) < (OPS[id].cost?.treasury || 0) ? 'Not enough.' : null)),
    })) });
  }
  if (k.next) blocks.push({ text: 'Supply cut: the next turn leans German.', tone: 'up' });
  if (k.boost) blocks.push({ text: `You went to the front: the next turn leans German${k.boost >= WAR.visitClean ? ', hard' : ''}.`, tone: 'up' });
  // The knights.
  const there = knightsAtFront(game);
  const lost = k.fallen.length;
  blocks.push({ head: 'THE KNIGHTS', sub: `${there.length} at the front · ${k.squads ? `${k.squads * WAR.squadSize} squires · ` : ''}${lost} fallen` });
  if (there.length) blocks.push({ text: `At the front: ${there.map((x) => x.name).join(', ')}.`, tone: 'dim' });
  const free = knightsFree(game).length;
  blocks.push({ list: [
    { name: 'Two knights', desc: 'Each tilts the turns German. A death: Pressure +3.', right: `${free} at home`, act: btn('send.knights', 'Send two knights', null, 'None left.') },
    { name: `${WAR.squadSize} squires`, desc: 'Tilt the turns German. Deaths: Pressure +2.', right: `Asche −2 · ${k.squads || 0}/${WAR.squadMax}`, act: btn('send.squires', 'Send squires', null, 'Both there.') },
    ...(acts.home ? [{ name: 'Home', desc: 'Everyone at the front comes home.', act: btn('home', 'Bring them home') }] : []),
    { name: 'Go to the Front', desc: 'Day action. Clean heartbeat: the next turn leans hard German.', right: 'Energy −25 · Pressure +4 · Stress +4' },
  ] });
  return blocks;
}

// ───────────────────────── scenes ─────────────────────────

// The first council, the turn after Strasbourg (or after the recall).
const ROOM = {
  id: 'konig.wc.room', trigger: 'turn', group: 'war', priority: 66,
  when: { all: [AT_WAR, { fn: (ctx) => turnsIn(S(ctx)) >= 1 }] },
  title: 'THE WAR ROOM', sub: 'The long room',
  beats: [
    'Heinrich has the portraits taken down off the end wall of the long room, and the Bundeswehr’s map of the border put up in their place.',
    'A colonel comes up from Munich in a staff car to sit at the table. Heinrich sits on your right. The captain of the knights stands behind him. She’s been a knight since before your mother was Head, and she won’t sit down in the long room.',
    'officer: Head of Estate. Berlin runs the war. But your house has money, runners and a name, and the general staff want to know what you’d like done with them.',
    'heinrich: He means you give the orders.',
    'officer: Every two weeks. We carry them out, and we see.',
    'player: What can I order?',
    'officer: A push, where we’re strong. Holding, where we aren’t. Their supply: the railways out of Lorraine, the fuel. Raids behind the line at night, if your knights will go.',
    'officer: Or talks. Brussels, through Berlin.',
    'heinrich: Talks are for people who are losing.',
    'knight: The knights will go where they’re sent, Head of Estate. Send us.',
    { prompt: 'The colonel is waiting for the first order.', choice: [
      orderChoice('push', '“Push.”', { then: ['heinrich: Good.', 'The colonel writes it down and goes out to his car to telephone Munich.'] }),
      orderChoice('hold', '“Hold the line.”', { then: ['officer: Understood.', 'Heinrich doesn’t say anything. He looks at the map.'] }),
      orderChoice('supply', '“Go after their supply.”', { then: ['officer: The railways, then. Mr. Auzmuerzer will want to know what we do with his trucks.', 'ottokar: (from the door) He will, permit me.'] }),
      orderChoice('talks', '“Ask for talks.”', { then: ['heinrich: Already.', 'He gets up and leaves the long room. The colonel watches him go, and writes it down anyway.'] }),
    ] },
    { text: 'Give orders and send knights from the War Map.', style: 'sys' },
  ],
};

// Now and then, on the turns between the month scenes: one of them brings an order.
const council = (id, when, rest) => ({
  id, trigger: 'turn', group: 'war', priority: 45, chance: 0.35, cooldown: 6, card: false,
  when: { all: [AT_WAR, BETWEEN, { seen: 'konig.wc.room' }, { fn: (ctx) => !K(S(ctx)).op && turnsIn(S(ctx)) >= 2 }, ...[].concat(when)] }, ...rest,
});
const COUNCILS = [
  council('konig.wc.c.colonel', { fn: (ctx) => !!frontWhere(S(ctx).m.front ?? 50).next }, {
    title: 'THE COLONEL', sub: 'The war room',
    beats: [
      'The colonel comes up from Munich with a new map rolled under his arm and spreads it over the end of the table.',
      (ctx) => {
        const w = frontWhere(S(ctx).m.front ?? 50);
        return w.side === 'french'
          ? [`officer: The French are tired in front of ${w.next || 'Munich'}. Two weeks of rain, and their trucks are on the wrong side of the hills. If we go now, we push them back toward ${w.held}.`]
          : [`officer: There’s a gap in front of ${w.next}. Their reserves went south last week. If we go now, we can be in ${w.next} before they notice.`];
      },
      'heinrich: Then go.',
      'officer: It costs. Fuel, shells, men. Berlin has asked the houses to pay for the fuel.',
      'player: And if it goes wrong?',
      'officer: Then we lose more ground than if we’d sat still.',
      { prompt: 'The colonel wants a push.', choice: [
        orderChoice('push', '“Push.”', { then: ['heinrich: Good.', 'The colonel rolls the map up again and goes out to telephone Munich.'] }),
        orderChoice('hold', '“Not yet. Hold.”', { then: ['officer: Understood.', 'heinrich: You’ll wish you had.'] }),
      ] },
    ],
  }),
  council('konig.wc.c.captain', { fn: (ctx) => knightsAtFront(ctx.game).length > 0 }, {
    title: 'THE CAPTAIN', sub: 'Field telephone',
    beats: [
      'The captain of the knights calls from the front on a field telephone. The line is bad. You hold the receiver to your good ear.',
      'knight: Head of Estate. There’s a French fuel dump in a quarry behind their line. Lightly guarded. We can be there and back before light.',
      'player: How many of you?',
      'knight: Six. Running, no packs. We’re faster than anything they’ve got on those roads.',
      'player: And how many come back?',
      'knight: Most of us.',
      { prompt: 'She wants to raid it.', choice: [
        orderChoice('raid', '“Go.”', { then: ['knight: Thank you, Head of Estate.', 'The line goes dead before you can say anything else.'] }),
        { text: '“No. Stay where you are.”', hint: 'No order.', then: ['knight: Understood.', 'She hangs up.'] },
      ] },
    ],
  }),
  council('konig.wc.c.railways', [], {
    title: 'THE RAILWAYS', sub: 'House Auzmuerzer',
    beats: [
      'Ottokar comes up to the study with a timetable. It’s the French one, the SNCF’s, for the lines out of Lorraine, and somebody has marked it up in pencil.',
      'ottokar: Permit me. Their trains to the front run from Nancy and Metz, and they run on time. Every one of them. They are very proud of it.',
      'ottokar: The Bundeswehr would like to stop that. It would like my trucks for the engineers, and some of my drivers, who know those roads from the racing calendar.',
      'player: And you?',
      'ottokar: I would like my trucks back afterwards. In one piece, if possible.',
      { prompt: 'Ottokar’s trucks.', choice: [
        orderChoice('supply', '“Lend them.”', { then: ['ottokar: Very good. I’ll put it in the book.', 'He does, with the date and the time, before he leaves the room.'] }),
        { text: '“Keep them.”', hint: 'Auzmuerzer +2.', do: { m: { hAuz: 2 } }, then: ['ottokar: Thank you, Head of Estate. Truly.'] },
      ] },
    ],
  }),
  council('konig.wc.c.brussels', [], {
    title: 'BRUSSELS', sub: 'House Fritz',
    beats: [
      'Margarethe comes up after the session with a letter from Brussels on EU paper. She’s already read it twice.',
      'margarethe: The Commission wants a week of quiet on the line. No pushes, no raids. If both sides give it, they’ll call the foreign ministers together.',
      'margarethe: Berlin will say yes if the house says yes. Berlin likes having somebody else to blame.',
      'heinrich: A week of quiet is a week for the French to dig in.',
      'margarethe: A week of quiet is a week nobody from this house dies, Heinrich.',
      { prompt: 'Brussels wants a quiet week.', choice: [
        orderChoice('talks', '“Give it to them.”', { then: ['margarethe: Thank you.', 'heinrich: You’ll see.'] }),
        orderChoice('hold', '“Hold, but no promises.”', { then: ['margarethe: They won’t like that.', 'She writes it down anyway.'] }),
      ] },
    ],
  }),
];

// The knights leave (the first time she sends them).
const KNIGHTS_GO = {
  id: 'konig.wc.knights.go', group: 'wcKnights', priority: 70, title: 'THE GATE', sub: 'Half past four',
  beats: [
    { if: { flag: 'bellsStopped' },
      then: ['The knights leave at half past four. There are no bells. The yard is full anyway: the squires came down in the dark without being told.'],
      else: ['The knights leave at half past four, right after the bells. The squires are already out in the yard in the dark.'] },
    (ctx) => {
      const there = knightsAtFront(ctx.game).map((x) => x.name);
      return there.length ? [`${there.join(' and ')} come down the steps in their boots, with packs on.${there.length > 2 ? '' : ' Nobody else is going yet.'}`] : [];
    },
    'Heinrich reads their names out at the gate, the way the codex says. The squires stamp once for each name, on the cobbles, all together.',
    'One of them stops in front of you on her way to the truck.',
    'knight: Head of Estate.',
    { prompt: 'She’s waiting for you to say something.', choice: [
      { text: '“Come back.”', hint: 'Honor +1.', do: { m: { honor: 1 } }, then: ['knight: Yes, Head of Estate.', 'She gets in the truck.'] },
      { text: '“Win.”', hint: 'Beowulf +1.', do: { m: { hBeowulf: 1 } }, then: ['knight: Yes, Head of Estate.', 'heinrich: Good.'] },
    ] },
    'The trucks go down the road to the village with their lights off. You stand at the gate until you can’t hear them anymore.',
  ],
};

// A knight's funeral, the turn after she falls.
const HEAD_OF = { beowulf: 'Heinrich Beowulf', fritz: 'Margarethe Fritz', muller: 'Konrad Müller', asche: 'Ilse Asche', schulz: 'Walburga Schulz', auzmuerzer: 'Ottokar Auzmuerzer', geriat: 'Hedwig Geriat' };
const FUNERAL = {
  id: 'konig.wc.funeral', once: false, group: 'wcFuneral', priority: 75, title: 'THE CHAPEL', sub: 'A funeral',
  beats: [(ctx) => {
    const k = K(S(ctx));
    const d = k.unburied.shift();
    if (!d) return [];
    // Two in one turn: the next one the turn after.
    if (k.unburied.length) S(ctx).queue.push({ id: 'konig.wc.funeral', at: S(ctx).absTurn + 1 });
    const house = d.house && C.HOUSE_BY_ID[d.house] ? C.HOUSE_BY_ID[d.house].name : null;
    const head = d.house === 'linder' ? (S(ctx).seen['konig.post.linder'] ? 'Moka' : 'Anselm Linder') : HEAD_OF[d.house];
    return [
      `They bring ${d.name} home from the front in an army truck, in a box with the house flag over it. She was killed ${d.why}.`,
      'The funeral is in the chapel on Saturday. The squires line the yard from the gate to the chapel door, and stand there in the cold for an hour before the truck comes.',
      ...(house && head ? [`${head} sits in the front row for ${house}. ${d.house === 'beowulf' ? 'He doesn’t look at you.' : 'They don’t look at you.'}`] : []),
      'Heinrich reads the codex over her: the line about a knight who doesn’t come home. He reads it the way he reads it at every funeral.',
      { prompt: 'The chaplain looks at you.', choice: [
        { text: 'Speak.', hint: 'Honor +2. Stress +4.', do: { m: { honor: 2, stress: 4 } },
          then: [`You stand at the front and say her name, where she was from, and what she ran. You don’t say anything about the war. It’s short.`, 'The squires stamp once when you sit down.'] },
        { text: 'Let Heinrich do it.', hint: 'Beowulf +1.', do: { m: { hBeowulf: 1 } },
          then: ['Heinrich says she did her duty. He says it twice.'] },
      ] },
    ];
  }],
};

// ── the front, herself (the day action) ──
// How the heartbeat went, read off the engine's tally (engine/heart.js s.heart).
const markHeart = { do: { fn: (ctx) => { const k = K(S(ctx)); const h = S(ctx).heart || {}; k._hb = { n: h.n || 0, clean: h.clean || 0, misses: h.misses || 0 }; } }, silent: true };
function heartResult(ctx) {
  const k = K(S(ctx));
  const h = S(ctx).heart || {};
  const b = k._hb || { n: 0, clean: 0, misses: 0 };
  if ((h.n || 0) === b.n) return 'none';
  if ((h.clean || 0) > b.clean) return 'clean';
  return (h.misses || 0) - b.misses <= 2 ? 'shaky' : 'bad';
}
function visitOutcome(ctx, place) {
  const k = K(S(ctx));
  const r = heartResult(ctx);
  const v = r === 'clean' ? WAR.visitClean : r === 'bad' ? 0 : WAR.visitShaky;
  k.boost = Math.max(k.boost || 0, v);
  (k.visits ||= []).push({ abs: S(ctx).absTurn, place, r });
  if (r === 'clean') return [
    'You don’t flinch. You don’t even turn your head. Afterwards the soldiers who were there tell the ones who weren’t, and by the evening it’s all along the line.',
    { text: 'The next turn leans hard German.', style: 'sys' },
  ];
  if (r === 'bad') return [
    'You’re sick behind a truck on the way back to the car. A corporal sees it.',
    { do: { m: { pressure: 2 } } },
    { text: 'No help to the front. Pressure +2.', style: 'sys' },
  ];
  return [
    'You get through it. Your hands don’t stop shaking until you’re in the car.',
    { text: 'The next turn leans German a little.', style: 'sys' },
  ];
}
const strasbourgHeld = (ctx) => frontWhere(S(ctx).m.front ?? 50).taken.includes('Strasbourg');
const FRONT_VISIT = {
  id: 'konig.wc.front', title: 'THE FRONT', sub: 'A day at the war', once: false, card: false,
  beats: [
    'Heinrich doesn’t want you to go. He sends four of his guard with you anyway, and a car with no crest on it.',
    { do: { m: { energy: -25, pressure: 4, stress: 4 } } },
    { prompt: 'Where?', choice: [
      { text: 'Strasbourg.',
        then: [
          { if: { fn: strasbourgHeld },
            then: [
              'The Bundeswehr has held Strasbourg for weeks. The road in is lined with burnt-out cars, pushed off onto the verges.',
              'Your driver goes the long way, round the cathedral square. The hotel is still there, with plywood over the ground-floor windows and a soldier at the door.',
              'You make him stop. You stand on the pavement across from it for a minute, in your coat, while the guard watch the rooftops.',
              'Then you walk the line by the canal with a lieutenant who keeps calling you Fräulein and then apologizing for it. The soldiers stand up when they see who it is. Some of them salute. One of them asks for your autograph, on a ration box.',
            ],
            else: [
              'The French hold Strasbourg. You go to Kehl instead, on the German bank, where the bridge used to be.',
              'From the trenches by the river you can see the cathedral spire over the roofs on the other side. The hotel is somewhere under it.',
              'A lieutenant walks you down the line. The soldiers stand up when they see who it is. One of them asks for your autograph, on a ration box.',
            ] },
          'Then the French start shelling the bank, the way they do every afternoon, the lieutenant says, at about this time.',
          markHeart,
          '<3 Your heart is going hard.',
          (ctx) => visitOutcome(ctx, 'strasbourg'),
        ] },
      { text: 'The Saar.',
        then: [
          'The line on the Saar is a row of farmhouses and hedges, and holes in the ground between them. The knights of the house have one of the farmhouses.',
          (ctx) => {
            const there = knightsAtFront(ctx.game);
            return there.length
              ? [`${there[0].name} meets you at the door, in an army jacket over her silks. She salutes and then doesn’t know what to do with her hands.`, `They run messages up and down the line at night, she says. They’re faster than the motorcycles, and quieter.`]
              : ['The house has no knights here now. The ones who were here left their crest painted on the barn door, gold on blue, a bit crooked.'];
          },
          'You eat with them, at a kitchen table with the windows sandbagged. Army stew, out of the tin.',
          'In the evening the French send up flares, and then the mortars start. Everybody gets down on the floor without a word. So do you.',
          markHeart,
          '<3 You can hear your heart over it.',
          (ctx) => visitOutcome(ctx, 'saar'),
        ] },
      { text: 'A field hospital.',
        then: [
          'The field hospital is in a school gym outside Karlsruhe. The beds go right up to the climbing bars on the walls.',
          'You go down the rows with the head nurse. Most of them are young, and most of them are asleep. A boy with both hands bandaged asks if you’re really her, and you say yes.',
          (ctx) => (K(S(ctx)).squads
            ? ['The house’s squires run the stretchers here. They come in from the road at a run, two to a stretcher, in their steel soles, and go straight back out again.', 'nurse: They’re the fastest bearers on this whole stretch of the line. The army wants more of them.']
            : ['The stretchers come in from the road all afternoon, two soldiers to each one, and go straight back out again.', 'nurse: We could use runners. Fast ones. The army keeps saying it will send some.']),
          'Halfway down the last row the sirens go. The lights go off, and everyone who can walk gets down under the beds.',
          markHeart,
          '<3 You can feel your heart in your throat.',
          (ctx) => visitOutcome(ctx, 'hospital'),
        ] },
    ] },
  ],
};

// ── Beowulf's offer (143) ──
const offerReady = (ctx) => {
  const s = S(ctx);
  const f = s.flags;
  if (!f.head || f.warStage || f.warOn || f.wcRoute || f.sic_venus || f.partner === 'venus') return false;
  if ((s.m.hBeowulf ?? 0) < 80) return false;
  const npc = s.world?.npcs?.venus;
  if (!npc || npc.ret || (npc.out && s.time.year < npc.out)) return false;
  if ((s.bonds?.venus?.rstage ?? 0) >= 3) return false;
  return f.wcOfferAt == null || s.absTurn - f.wcOfferAt >= 12;
};
const YES = { flags: { warStage: 1, wcRoute: 'beowulf' }, m: { hBeowulf: 5 }, queue: [{ id: 'konig.wc.hit', in: 1 }, { id: 'konig.war.talks1', in: 2 }] };
const OFFER = {
  id: 'konig.wc.offer', trigger: 'turn', group: 'wcOffer', priority: 70, once: false,
  when: { fn: offerReady },
  title: 'HOUSE BEOWULF', sub: 'An offer',
  beats: [
    { do: { fn: (ctx) => { const f = F(ctx); f.wcOfferAt = S(ctx).absTurn; f.wcOffers = (f.wcOffers || 0) + 1; } }, silent: true },
    { if: { fn: (ctx) => (F(ctx).wcOffers || 0) <= 1 },
      then: [
        { if: JAPAN,
          then: ['Heinrich calls at eleven at night, Japan time. He doesn’t ask if it’s a good time.'],
          else: ['Heinrich comes up to the study after the session and shuts the door behind him. He doesn’t sit down.'] },
        'heinrich: Venus Paques.',
        'player: What about her?',
        'heinrich: Le Figaro calls her the queen now. La reine. Every time she runs, they print your name under hers.',
        'player: Under. She’s second.',
        'heinrich: For now. She keeps getting better, and she smiles while she does it. Berlin likes her. Half of my own guard like her.',
        'heinrich: My school has girls who can take care of it. One race, one turn. She’s out for three years, and nobody says your name.',
        'player: You mean hurt her.',
        'heinrich: I mean get her out of your way. You’d look better without her in every photograph. The house would.',
      ],
      else: [
        { if: JAPAN,
          then: ['Heinrich calls again, late, from Bavaria. It’s been six months.'],
          else: ['Heinrich comes up to the study again. It’s been six months. He shuts the door.'] },
        'heinrich: Venus Paques. My school. One race.',
        'player: I said no.',
        'heinrich: You said no. I heard you. Six months on, she’s still in every photograph with you.',
      ] },
    { prompt: 'Heinrich is waiting.', choice: [
      { text: '“Do it.”', hint: 'Venus out for three years. Beowulf up.', do: YES,
        then: [
          'heinrich: Good.',
          '<3 You can feel your heart in your neck.',
          'He doesn’t ask if you’re sure. He goes out, and you hear him on the stairs, already on the phone to somebody.',
        ] },
      { text: '“No.”', hint: 'Beowulf −3. He asks again in six months.', do: { m: { hBeowulf: -3 } },
        then: ['heinrich: Soft.', 'heinrich: I’ll ask again.'] },
    ] },
  ],
};

// The hit (Beowulf's route; Zange's is zange.js konig.zange.hit).
const HIT = {
  id: 'konig.wc.hit', priority: 90, title: 'LONGCHAMP', sub: 'A prep race',
  beats: [
    'Venus’s next race is a prep race at Longchamp. You watch it on the satellite channel, on your own.',
    'There’s a girl in the field nobody has heard of, in plain grey silks, from a school in Bavaria the commentator can’t find on his list.',
    'Venus waves to the stand on the walk to the gate, with both arms, the way she does everywhere. She waves to the girl in grey, too.',
    'On the far turn the girl in grey comes across from the outside and puts her through the rail.',
    'The French commentator says her name twice, and then nothing at all.',
    '--',
    'Both ankles. Three years.',
    'The girl in grey stands on the turf with her hands behind her back until the stewards get to her, and tells them nobody sent her. By the evening the French police have the school’s name off her entry form. By the morning it’s in Le Monde, beside a photograph of the Königsstätten crest.',
    'Heinrich sends a note up to the study, in pencil.',
    '~ Done. H. B.',
    'The next morning the French embassy in Berlin telephones the Institute and asks to speak to the Head of Estate.',
    { do: { fn: sideline('venus'), m: { hFritz: -6, worth: -3 }, castStress: { venus: 40 }, castMood: { venus: -2 } } },
  ],
};

// ── the day action ──
const ACTIONS = [
  { id: 'front', label: 'Go to the Front', title: 'THE FRONT',
    desc: 'Energy −25. Pressure +4. Stress +4. Clean heartbeat: the next turn leans hard German.',
    req: AT_WAR, hide: true, event: 'konig.wc.front',
    // js/sim/bot.js: when a bot goes.
    bot: (game, o, r) => {
      const s = game.state;
      const k = K(s);
      if (!C.atWar(game) || k.boost || (s.m.energy ?? 0) < 60) return false;
      if (s.flags.venusSaved) return false;
      return o.strong ? (s.m.pressure ?? 0) < 55 && r < 0.35 : r < 0.06;
    } },
];

export default {
  events: [ROOM, ...COUNCILS, KNIGHTS_GO, FUNERAL, FRONT_VISIT, OFFER, HIT],
  actions: ACTIONS,
  hooks: {
    turnStart: (game) => { const e = councilRoll(game); councilNote(game); return e; },
  },
};
