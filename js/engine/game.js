// Game: owns the save state + content, and the small accessors everything else uses.
import { StateRNG } from './rng.js';
import { CORE_METERS, STAT_IDS } from '../content/stats.js';
import { clamp, deepClone } from './util.js';
import { initWorld } from './world.js';

export const SAVE_VERSION = 1;

export class Game {
  constructor(content, state) {
    this.content = content;
    this.state = state;
    this.rng = new StateRNG(state);
    this.path = content.paths[state.pathId];
    if (!this.path) throw new Error(`Unknown path ${state.pathId}`);
  }

  static create(content, pathId, seed = (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0) {
    const p = content.paths[pathId];
    const meters = {
      energy: 100, stress: 0, mood: 0, money: 0, renown: 0, standing: 0, alcohol: 0, gambling: 0,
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
      time: { phase: 'pre', pre: 0, year: content.config.startYear, turn: 0, careerYear: 1, programYear: 1, step: 'start' },
      career: { status: 'program', hail: null, races: [], debuted: false, tier: 0, rank: {}, peak: {}, pts: [], reviews: [] },
      injury: null, bet: null, log: [], seen: {}, cooldown: {}, queue: [], absTurn: 0,
      pendingEnding: null, ending: null, notices: [],
      world: null,
    };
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
    return { id, name: c.name, short: c.short || c.name.toUpperCase(), color: c.color || '#ddd' };
  }

  meterDef(k) {
    return CORE_METERS[k] || this.path.meters?.[k] || null;
  }

  bond(id) {
    const b = this.state.bonds;
    if (!b[id]) b[id] = { bond: 0, rivalry: 0, met: false, romance: false };
    return b[id];
  }

  addStat(k, v) {
    const s = this.state;
    const before = s.stats[k];
    const cap = this.content.config.statCap;
    let after = before + v;
    if (v > 0) after = Math.min(after, Math.max(before, s.roofs[k]), cap);
    after = clamp(Math.round(after), 0, cap);
    s.stats[k] = after;
    return after - before;
  }

  addMeter(k, v) {
    const def = this.meterDef(k);
    this.state.m[k] = clamp((this.state.m[k] ?? 0) + v, def.min ?? -Infinity, def.max ?? Infinity);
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
    return `${t.turn % 2 ? 'L' : 'E'}·${m} ${t.year}`;
  }

  markSeen(id) { this.state.seen[id] = (this.state.seen[id] || 0) + 1; }

  totalStats() { return STAT_IDS.reduce((a, k) => a + this.state.stats[k], 0); }

  snapshot() { return deepClone(this.state); }
}
