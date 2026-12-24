// Game: owns the save state + content, and the small accessors everything else uses.
import { traitFactor } from './traitparts.js';
import { StateRNG } from './rng.js';
import { clamp, deepClone } from './util.js';
import { initWorld, addCastNpcs } from './world.js';
import { difficultyOf, noRoofs } from './difficulty.js';

// 3: saves can belong to a disc (state.disc: { id, version, title, author }; pathId 'disc:<uuid>').
export const SAVE_VERSION = 3;

// Fields added after a save format was first shipped. upgradeState() fills any that are missing, so
// older saves load into newer builds (idempotent: safe to run on every load).
export function freshExtras() {
  return {
    morning: null, hangover: 0, sleptEarly: false, restStreak: 0, linger: [],
    vice: { dry: 0, lastDrink: -99, drankToday: false, relapses: 0, peakDry: 0 },
    suspicion: {}, lied: {},
    inv: {}, owned: {}, giftLog: {}, sentHome: {},
    cast: {}, invites: [], inbox: [], mailSeq: 0, peeks: [],
    diary: [], diaryUsed: {}, recap: null, pendingCards: [], raceMods: null, lastCastResults: [],
    ranRaceId: null, raceDrink: false, turnNotes: [],
  };
}

export function upgradeState(state, content) {
  const p = content.paths[state.pathId];
  const extras = freshExtras();
  for (const [k, v] of Object.entries(extras)) if (state[k] === undefined) state[k] = v;
  for (const [k, v] of Object.entries(freshExtras().vice)) if (state.vice[k] === undefined) state.vice[k] = v;
  if (state.m.debt === undefined) state.m.debt = 0;
  // A v1 save may carry negative money; that is debt now.
  if (state.m.money < 0) { state.m.debt += -state.m.money; state.m.money = 0; }
  for (const [k, d] of Object.entries(p?.meters || {})) if (state.m[k] === undefined) state.m[k] = d.start ?? 0;
  state.career.entries ||= [];
  for (const b of Object.values(state.bonds || {})) {
    if (b.rstage === undefined) b.rstage = b.romance ? 3 : 0;
    if (b.dates === undefined) b.dates = 0;
  }
  // Saves from before v2.1.3 have no difficulty: they play as Standard.
  state.difficulty ||= 'standard';
  if (content.disc) upgradeForDisc(state, content);
  addCastNpcs(state, content);
  state.v = SAVE_VERSION;
  return state;
}

// A save loads on the newest version of its disc (PLAN §4.6). What the new version no longer has is
// dropped, new bars start at their start values (above), and every bar is clamped to its range.
// Seen ids that vanished stay: harmless. Returns what it changed, for the load notice.
export function upgradeForDisc(state, content) {
  const changed = [];
  const p = content.paths[state.pathId];
  const qn = state.queue.length;
  state.queue = state.queue.filter((q) => content.eventIndex[typeof q === 'string' ? q : q.id]);
  if (state.queue.length !== qn) changed.push(`${qn - state.queue.length} queued scene(s) dropped`);
  if (state.pendingEnding && !content.eventIndex[state.pendingEnding]) { state.pendingEnding = null; changed.push('pending ending dropped'); }
  for (const id of Object.keys(state.bonds || {})) if (!content.cast[id]) { delete state.bonds[id]; changed.push(`${id} is gone`); }
  for (const id of Object.keys(state.cast || {})) if (!content.cast[id]) delete state.cast[id];
  state.invites = (state.invites || []).filter((i) => !i.from || content.cast[i.from]);
  for (const [k, d] of Object.entries({ ...content.coreMeters, ...(p?.meters || {}) })) {
    if (state.m[k] === undefined) continue;
    const v = Math.min(d.max ?? Infinity, Math.max(d.min ?? -Infinity, state.m[k]));
    if (v !== state.m[k]) state.m[k] = v;
  }
  state.traits = state.traits.filter((t) => content.traits[t]);
  if (p?.disc) state.disc = { ...p.disc };
  return changed;
}

// A path can change parts of the shared content for its own career (path.content: { cast, castAI,
// noticeTable, … }: each entry shallow-merged over the shared one, or a function of it; canon: König's career makes Lüft a
// racer and Venus someone you can see). path.scopedChatter: the cast's idle lines come only from
// this path's `chatter` (the shared ones are written for Lüft). Built once per path and content.
function contentFor(content, path) {
  if (!path || (!path.content && !path.scopedChatter)) return content;
  if (path._content?.base === content) return path._content.c;
  const c = { ...content };
  for (const [key, over] of Object.entries(path.content || {})) {
    // A function builds the whole entry from the shared one (arrays: worldScript).
    if (typeof over === 'function') { c[key] = over(content[key]); continue; }
    c[key] = { ...(content[key] || {}) };
    for (const [id, v] of Object.entries(over)) c[key][id] = v && typeof v === 'object' && !Array.isArray(v) && typeof c[key][id] === 'object' ? { ...c[key][id], ...v } : v;
  }
  if (path.scopedChatter) {
    c.cast = { ...c.cast };
    for (const id of Object.keys(c.cast)) if (c.cast[id].chatter || path.chatter?.[id]) c.cast[id] = { ...c.cast[id], chatter: (path.chatter?.[id] || []).slice() };
  }
  Object.defineProperty(path, '_content', { value: { base: content, c }, configurable: true, writable: true, enumerable: false });
  return c;
}

export class Game {
  constructor(content, state) {
    this.path = content.paths[state.pathId];
    if (!this.path) throw new Error(`Unknown path ${state.pathId}`);
    this.content = contentFor(content, this.path);
    content = this.content;
    this.state = state;
    this.rng = new StateRNG(state);
    upgradeState(state, content);
  }

  // opts.difficulty: 'easy' | 'standard' | 'dynamic' (content/difficulty.js), fixed for the save.
  static create(content, pathId, seed = (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0, opts = {}) {
    const p = content.paths[pathId];
    const meters = {
      energy: 100, stress: 0, mood: 0, money: 0, debt: 0, renown: 0, standing: 0, alcohol: 0, gambling: 0,
      ...Object.fromEntries(Object.entries(p.meters || {}).map(([k, d]) => [k, d.start ?? 0])),
      ...(p.start.m || {}),
    };
    const state = {
      v: SAVE_VERSION,
      seed, rng: seed,
      pathId,
      name: p.name, speaker: p.speaker, house: p.house, age: p.age,
      stats: { ...p.start.stats }, roofs: { ...p.start.roofs },
      apt: { ...p.start.apt }, style: p.start.style, traits: [...(p.start.traits || [])],
      m: meters,
      flags: { ...(p.start.flags || {}) },
      bonds: {},
      // path.start.careerYear: a protagonist already racing before 2002 (König: her Classic year).
      time: { phase: 'pre', pre: 0, year: content.config.startYear, turn: 0, careerYear: p.start.careerYear ?? 1, programYear: 1, step: 'start' },
      // path.start.career: her record so far ({ debuted, tier, races: [...] }, canon: König's 2001).
      career: { status: 'program', hail: null, races: [...(p.start.career?.races || []).map((r) => ({ ...r }))], debuted: !!p.start.career?.debuted, tier: p.start.career?.tier ?? 0, rank: {}, peak: {}, pts: [], reviews: [], startStats: { ...p.start.stats }, ...(p.start.career?.marks ? { marks: [...p.start.career.marks] } : {}) },
      injury: null, bet: null, log: [], seen: {}, cooldown: {}, queue: [], absTurn: 0,
      pendingEnding: null, ending: null, notices: [],
      difficulty: content.difficulty?.[opts.difficulty] ? opts.difficulty : 'standard',
      world: null,
      ...freshExtras(),
    };
    // A disc can relabel the years (calendar.startYear): the engine keeps its own years, the
    // player sees these (dateShort, dateLabel, calYear conditions, `year` in expressions).
    if (content.config.yearOffset) state.yearOffset = content.config.yearOffset;
    if (p.disc) state.disc = { ...p.disc };
    const g = new Game(content, state);
    for (const [id, b] of Object.entries(p.start.bonds || {})) Object.assign(g.bond(id), b);
    initWorld(g);
    return g;
  }

  ctx(extra = {}) { return { game: this, state: this.state, ...extra }; }

  name(id) {
    if (id === 'player' || id === this.state.speaker) return this.state.name;
    return this.content.cast[id]?.name || this.state.world?.npcs[id]?.n || id;
  }

  speaker(id) {
    const c = this.content.cast[id];
    if (!c) return null;
    // A path can rename a speaker as the game goes (path.speakerName → { name, short }; Agnes Khan: the
    // goddesses are ??? until they tell her). tint: her words are in her colour too.
    const over = this.path.speakerName?.(this, id);
    return { id, name: over?.name || c.name, short: over?.short || c.short || c.name.toUpperCase(), color: c.color || '#ddd', ...(c.tint ? { tint: c.color } : {}) };
  }

  meterDef(k) {
    return this.content.coreMeters[k] || this.path.meters?.[k] || null;
  }

  bond(id) {
    const b = this.state.bonds;
    if (!b[id]) b[id] = { bond: 0, rivalry: 0, met: false, romance: false, rstage: 0, dates: 0 };
    return b[id];
  }

  addStat(k, v) {
    const s = this.state;
    const before = s.stats[k];
    const cap = this.content.config.statCap;
    let after = before + v;
    // Dynamic difficulty has no ceilings, only the hard cap.
    if (v > 0) after = noRoofs(this) ? Math.min(after, cap) : Math.min(after, Math.max(before, s.roofs[k]), cap);
    after = clamp(Math.round(after), 0, cap);
    s.stats[k] = after;
    return after - before;
  }

  addMeter(k, v) {
    const def = this.meterDef(k);
    const before = this.state.m[k] ?? 0;
    v = this.scaleGain(k, v);
    this.state.m[k] = clamp(before + v, def.min ?? -Infinity, def.max ?? Infinity);
    if (k === 'standing' && this.state.m[k] < before) this.state.flags._standingHitAt = this.state.absTurn;
  }

  // The traits in force: her own, plus whatever they count as (traits.js `as`), each once.
  activeTraits() {
    const own = this.state.traits || [];
    const out = [];
    for (const t of own) {
      if (!out.includes(t)) out.push(t);
      for (const a of this.content.traits?.[t]?.as || []) if (!out.includes(a)) out.push(a);
    }
    return out;
  }

  // Trait modifiers (traits.js `mods`) bend meter changes: `gain[meter]` multiplies rises,
  // `relief[meter]` multiplies drops. Canon: Depressed doubles stress, Numb halves it and stops
  // Self-worth rising. A bad stretch blunts stress relief too. A meter's own `gainCurve`
  // (path.meters) shrinks rises as it climbs. Stress rises are always whole numbers. Used by
  // addMeter and effects.js.
  scaleGain(k, v) {
    const mods = this.activeTraits().map((t) => this.content.traits?.[t]?.mods).filter(Boolean);
    if (v < 0) {
      let f = 1;
      for (const m of mods) if (m.relief?.[k] != null) f *= m.relief[k];
      if (k === 'stress' && this.inStretch()) f *= this.content.config.stress?.stretchRelief ?? 1;
      if (this.content.traitParts) f *= traitFactor(this, 'meterDrop', k);
      return f === 1 ? v : Math.round(v * f);
    }
    if (!(v > 0)) return v;
    let f = 1;
    let touched = k === 'stress';
    // Easy difficulty: stress builds slower.
    if (k === 'stress') { const d = difficultyOf(this).stressGain ?? 1; if (d !== 1) f *= d; }
    for (const m of mods) if (m.gain?.[k] != null) { f *= m.gain[k]; touched = true; }
    // path.gainScale(game, meter) → × on rises (König: low Honor makes the houses harder to please).
    const pg = this.path.gainScale?.(this, k);
    if (pg != null && pg !== 1) { f *= pg; touched = true; }
    if (this.content.traitParts) { const tf = traitFactor(this, 'meterRise', k); if (tf !== 1) { f *= tf; touched = true; } }
    if (f === 0) return 0;
    v *= f;
    const curve = this.meterDef(k)?.gainCurve;
    if (curve) { v *= Math.max(curve.floor ?? 0, 1 - (this.state.m[k] ?? 0) / (curve.per ?? 100)); touched = true; }
    // A `fine` meter keeps the fraction (Agnes Khan's goddesses, who warm to her over years).
    return touched && !this.meterDef(k)?.fine ? Math.round(v) : v;
  }

  // Positive bond changes grow slowly (config.bondGain). Trait modifiers cut them further
  // (`mods.bondGain`; canon: Numb halves them, Tyrannical quarters them with no floor of 1), except
  // toward anyone a held trait exempts (`bondExempt`; canon: Tyrannical exempts Zange).
  scaleBond(v, id) {
    if (!(v > 0)) return v;
    let f = this.content.config.bondGain ?? 1;
    const exempt = (this.state.traits || []).some((t) => this.content.traits?.[t]?.bondExempt?.includes(id));
    let floor = 1;
    if (!exempt) {
      for (const t of this.activeTraits()) {
        const m = this.content.traits?.[t]?.mods;
        if (m?.bondGain == null) continue;
        f *= m.bondGain;
        if (m.bondNoFloor) floor = 0;
      }
    }
    if (!exempt && this.content.traitParts) f *= traitFactor(this, 'bondGain');
    // path.bondScale(game, id) → × on rises (Agnes Khan: Godolphin's blessing, or her back turned).
    if (this.path?.bondScale) f *= this.path.bondScale(this, id) ?? 1;
    // A path can freeze a bond outright (path.bondFrozen → true: no gains at all).
    if (id && this.path?.bondFrozen?.(this, id)) return 0;
    return Math.max(floor, Math.round(v * f));
  }

  // A bad stretch (see flow.js): a few turns where everything weighs more.
  inStretch() {
    const st = this.state.stretch;
    return !!st && this.state.absTurn <= st.until;
  }

  // Spend money; returns false (and spends nothing) if `allowDebt` is off and it can't be covered.
  spend(amount, allowDebt = true) {
    const s = this.state;
    if (amount <= 0) return true;
    if (!allowDebt && s.m.money < amount) return false;
    s.m.money -= amount;
    return true;
  }

  // Queue a full-screen card (romance stages, milestones). Drained by the flow between scenes.
  pushCard(title, sub = '', kind = 'card') {
    this.state.pendingCards.push({ title, sub, kind });
  }

  countWins(kind = 'any', scope) {
    const s = this.state;
    return s.career.races.filter((r) => {
      if (r.place !== 1) return false;
      if (scope === 'year' && r.cy !== s.time.careerYear) return false;
      switch (kind) {
        case 'any': return true;
        case 'graded': return ['G1', 'G2', 'G3'].includes(r.grade);
        case 'minor': return r.grade === 'G2' || r.grade === 'G3';
        default: return r.grade === kind;
      }
    }).length;
  }

  // `extra.ref` links the entry to a stored scene transcript (state.backlog, kept by the UI).
  log(text, extra = {}) {
    const s = this.state;
    s.log.push({ t: s.absTurn, date: this.dateShort(), text, ...extra });
    if (s.log.length > 150) s.log.splice(0, s.log.length - 150);
  }

  notice(text, kind = 'info') {
    this.state.notices.push({ text, kind });
    this.log(text);
  }

  dateShort() {
    const t = this.state.time;
    if (t.phase === 'pre') return 'PROLOGUE';
    const m = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][Math.floor(t.turn / 2)];
    return `${t.turn % 2 ? 'L' : 'E'}·${m} ${t.year + (this.state.yearOffset || 0)}`;
  }

  markSeen(id) { this.state.seen[id] = (this.state.seen[id] || 0) + 1; }

  totalStats() { return this.content.statIds.reduce((a, k) => a + this.state.stats[k], 0); }

  snapshot() { return deepClone(this.state); }
}
