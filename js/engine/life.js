// Day-to-day systems that sit around the turn: morning states, lingering stress, stress tiers,
// stat milestones, full-screen cards, the month-end recap, the diary and the inner voice.
import { evalCond, stressTierOf } from './conditions.js';
import { addDiary } from './inbox.js';
import { turnDate } from './calendar.js';
import { fmtMoney } from './util.js';

export function stressTier(game) {
  const id = stressTierOf(game);
  return (game.content.config.stressTiers || []).find((t) => t.id === id) || { id: 'steady', label: '' };
}

// ───────────────────────── mornings ─────────────────────────

function pickText(game, list, ctx) {
  const ok = (list || []).filter((t) => typeof t === 'string' || !t.when || evalCond(t.when, ctx));
  // Conditional variants win over plain lines when they apply.
  const special = ok.filter((t) => typeof t !== 'string');
  const pool = special.length && game.rng.next() < 0.7 ? special : ok;
  const t = pool.length ? pool[Math.floor(game.rng.next() * pool.length)] : null;
  return t == null ? '' : typeof t === 'string' ? t : t.text;
}

const MORNING_KEYS = new Set(['energy', 'stress', 'train', 'fail', 'race']);

export function rollMorning(game) {
  const s = game.state;
  const ctx = game.ctx();
  const list = [...(game.path.mornings || []), ...game.content.mornings]
    .filter((m) => !m.path || m.path === s.pathId)
    .sort((a, b) => (b.priority || 0) - (a.priority || 0));
  let pick = null;
  for (const m of list) {
    if (m.when && !evalCond(m.when, ctx)) continue;
    const ch = typeof m.chance === 'function' ? m.chance(game) : m.chance;
    if (ch != null && game.rng.next() >= ch) continue;
    pick = m;
    break;
  }
  pick ||= game.content.mornings[game.content.mornings.length - 1];
  const mods = (typeof pick.mods === 'function' ? pick.mods(game) : pick.mods) || {};
  const text = pickText(game, pick.text, ctx);
  s.morning = { id: pick.id, label: pick.label, text, mods };
  if (mods.energy) game.addMeter('energy', mods.energy);
  if (mods.stress) game.addMeter('stress', mods.stress);
  // Any other key that names a meter moves it (canon: Self-worth).
  for (const [k, v] of Object.entries(mods)) if (!MORNING_KEYS.has(k) && v && typeof v === 'number' && game.meterDef(k)) game.addMeter(k, v);
  s.sleptEarly = false;
  return s.morning;
}

export function morningTrainMult(game) { return game.state.morning?.mods?.train ?? 1; }
export function morningFail(game) { return game.state.morning?.mods?.fail ?? 0; }

// ───────────────────────── lingering stress ─────────────────────────

export function lingerTick(game) {
  const s = game.state;
  let total = 0;
  const labels = [];
  for (const l of s.linger) {
    total += l.stress;
    labels.push(l.label);
    l.turns -= 1;
  }
  s.linger = s.linger.filter((l) => l.turns > 0);
  if (total) game.addMeter('stress', total);
  return total ? { total, labels } : null;
}

// ───────────────────────── milestones ─────────────────────────

export function checkMilestones(game) {
  const s = game.state;
  const hit = [];
  for (const m of [...game.content.milestones, ...(game.path.milestones || [])]) {
    if (s.flags[`ms_${m.id}`]) continue;
    if ((s.stats[m.stat] ?? 0) < m.gte) continue;
    s.flags[`ms_${m.id}`] = true;
    game.pushCard(m.title, `${m.sub} · ${m.desc}`, 'milestone');
    game.log(`Milestone: ${m.sub}. ${m.desc}`);
    hit.push(m);
  }
  return hit;
}

// Play queued full-screen cards (romance stages, milestones) as one short system scene.
export async function drainCards(game, io) {
  const s = game.state;
  if (!s.pendingCards?.length) return;
  const cards = s.pendingCards.splice(0);
  for (const c of cards) {
    await io.sceneStart({ id: `sys.card.${c.kind}`, title: c.kind === 'romance' ? 'ROMANCE' : c.kind === 'milestone' ? 'MILESTONE' : '', sub: '', card: false, kind: 'system' });
    await io.card({ title: c.title, sub: c.sub, kind: c.kind });
    await io.sceneEnd({});
  }
}

// ───────────────────────── month-end recap ─────────────────────────

function snap(game) {
  const s = game.state;
  const bonds = {};
  for (const [id, b] of Object.entries(s.bonds)) if (b.met && game.content.cast[id] && !game.content.cast[id].noSocial) bonds[id] = { bond: b.bond, rivalry: b.rivalry, rstage: b.rstage ?? 0 };
  return {
    stats: { ...s.stats }, m: { ...s.m }, rank: { ...(s.career.rank || {}) }, races: s.career.races.length, bonds,
    abs: s.absTurn, turn: s.time.turn, year: s.time.year,
  };
}

export function recapStart(game) {
  const s = game.state;
  s.recap = { from: snap(game), castLog: [], notes: [] };
}

export function recapNote(game, text, kind = 'note') {
  const r = game.state.recap;
  if (!r) return;
  (kind === 'cast' ? r.castLog : r.notes).push(text);
  if (r.castLog.length > 14) r.castLog.splice(0, r.castLog.length - 14);
  if (r.notes.length > 14) r.notes.splice(0, r.notes.length - 14);
}

export function recapModel(game) {
  const s = game.state;
  const r = s.recap;
  if (!r) return null;
  const now = snap(game);
  const stats = game.content.statIds.map((k) => ({ id: k, name: game.content.statById[k].name, short: game.content.statById[k].short, from: r.from.stats[k], to: now.stats[k] }))
    .filter((x) => x.from !== x.to);
  const meterKeys = ['energy', 'stress', 'renown', 'standing', ...Object.keys(game.path.meters || {}).filter((k) => game.path.meters[k].display !== 'hidden')];
  const meters = meterKeys.map((k) => ({ id: k, label: game.meterDef(k)?.label || k, from: Math.round(r.from.m[k] ?? 0), to: Math.round(now.m[k] ?? 0) }))
    .filter((x) => x.from !== x.to);
  const races = s.career.races.slice(r.from.races).map((x) => ({ name: x.name, grade: x.grade, place: x.place, field: x.field }));
  const ranks = (game.content.config.tiers || []).slice(0, (s.career.tier || 0) + 1).map((t) => ({ name: t.name, from: r.from.rank[t.id], to: now.rank[t.id] }));
  const bonds = Object.entries(now.bonds).map(([id, b]) => {
    const f = r.from.bonds[id] || { bond: 0, rivalry: 0, rstage: 0 };
    return { id, name: game.name(id), color: game.content.cast[id]?.color, dBond: Math.round(b.bond - f.bond), dRiv: Math.round(b.rivalry - f.rivalry), stageUp: b.rstage > f.rstage };
  }).filter((x) => (x.dBond || x.dRiv || x.stageUp) && !game.content.cast[x.id]?.bondWords);
  return {
    month: `${turnDate(s.time.turn).label.replace(/^(Early|Late) /, '')} ${s.time.year}`,
    stats, meters, races, ranks, bonds,
    money: { from: r.from.m.money, to: now.m.money, debtFrom: r.from.m.debt || 0, debtTo: now.m.debt || 0, fmt: fmtMoney },
    cast: r.castLog.slice(), notes: r.notes.slice(),
    vices: { alcohol: [r.from.m.alcohol, now.m.alcohol], gambling: [r.from.m.gambling, now.m.gambling] },
  };
}

// ───────────────────────── diary ─────────────────────────
// path.diary: [{ id, when, text | [texts] | (ctx) => text, weight, priority, cooldown }]
// One entry a turn, written at turn end. Higher priority entries (tied to something that just
// happened) beat the general mood pool; an entry can't repeat until its cooldown (default 30 turns) passes.

export function writeDiary(game, fmt) {
  const s = game.state;
  const list = game.path.diary;
  if (!list?.length || s.time.phase === 'pre') return null;
  const ctx = game.ctx();
  const ok = list.filter((e) => {
    const last = s.diaryUsed[e.id];
    if (last != null && s.absTurn - last < (e.cooldown ?? 30)) return false;
    if (e.once && last != null) return false;
    return !e.when || evalCond(e.when, ctx);
  });
  if (!ok.length) return null;
  const top = Math.max(...ok.map((e) => e.priority || 0));
  const tier = ok.filter((e) => (e.priority || 0) === top);
  const total = tier.reduce((a, e) => a + (e.weight ?? 10), 0);
  let r = game.rng.next() * total;
  let pick = tier[tier.length - 1];
  for (const e of tier) { r -= e.weight ?? 10; if (r <= 0) { pick = e; break; } }
  let text = typeof pick.text === 'function' ? pick.text(ctx) : pick.text;
  if (Array.isArray(text)) text = text[Math.floor(game.rng.next() * text.length)];
  if (!text) return null;
  s.diaryUsed[pick.id] = s.absTurn;
  addDiary(s, fmt ? fmt(text, ctx) : text, { tone: pick.tone || null });
  return text;
}

// ───────────────────────── the inner voice ─────────────────────────
// path.innerVoice: { speaker: 'voice', chance(game) → 0..1, lines: [{ text, when, after: [castIds], weight }] }

export function pickVoiceLine(game, ctx, speakerId) {
  const conf = game.path.innerVoice;
  if (!conf) return null;
  if (conf.when && !evalCond(conf.when, ctx)) return null;
  const p = typeof conf.chance === 'function' ? conf.chance(game) : (conf.chance ?? 0);
  if (!(game.rng.next() < p)) return null;
  const vctx = { ...ctx, after: speakerId };
  const ok = (conf.lines || []).filter((l) => (!l.after || l.after.includes(speakerId)) && (!l.when || evalCond(l.when, vctx)));
  if (!ok.length) return null;
  const specific = ok.filter((l) => l.after);
  const pool = specific.length && game.rng.next() < 0.6 ? specific : ok;
  const total = pool.reduce((a, l) => a + (l.weight ?? 10), 0);
  let r = game.rng.next() * total;
  for (const l of pool) { r -= l.weight ?? 10; if (r <= 0) return l.text; }
  return pool[pool.length - 1].text;
}
