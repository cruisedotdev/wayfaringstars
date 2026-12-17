// Noise quicktime events (hyperacusis). A `!! caption` beat in a scene, and the first noise hit
// of a race, show the sound as a waveform that swings between loud and quiet and scrolls past a
// marker. The player presses once, whenever she likes; the loudness under the marker at that
// moment decides what the sound costs her. No press before the timer runs out counts as the peak.
//   perfect  dead quiet (a gap two bars wide, very hard)  adaptation up
//   quiet    low                                          nothing
//   loud     middling                                     stress
//   peak     loud, or no press                            stress, adaptation down
// The first one ever runs 12 s, every later one 6 s. Pacing: the prologue has its own three; after
// it, each two-month window (config.qte.window turns) gets at least `min` and at most `max`. Past
// the max a noise line is plain narration, and a window that reaches its last turn short of the
// min gets an everyday noise scene (pool 'noise:ambient', run from the flow). They stop for good
// once she has adapted (flag `adapted`, THE VOLUME KNOB) or can't hear at all (Silence).
// Tuning: config.qte.
import { applyEffects } from './effects.js';
import { SeededRNG } from './rng.js';

const DEFAULTS = {
  trait: null, meter: null, doneFlag: 'adapted', goodAt: null, firstNote: '',
  firstMs: 12000, ms: 6000, window: 4, min: 1, max: 2, raceMinNoise: 2, barMs: 30, ahead: 240, behind: 100,
  perfect: 0.06, quiet: 0.33, loud: 0.66,
  effects: { perfect: null, quiet: null, loud: { stress: 2 }, peak: { stress: 4 } },
  race: { perfect: 0, quiet: 0.5, loud: 1, peak: 1.35 },
};

export const TIER_LABEL = { perfect: 'DEAD QUIET', quiet: 'QUIET', loud: 'LOUD', peak: 'PEAK', late: 'TOO LATE' };

export function qteConfig(game) {
  const c = game.content.config.qte || {};
  return { ...DEFAULTS, ...c, effects: { ...DEFAULTS.effects, ...(c.effects || {}) }, race: { ...DEFAULTS.race, ...(c.race || {}) } };
}

// She has the affliction (config.qte.trait; canon: hyperacusis), deaf or not.
export function afflicted(game) {
  const t = qteConfig(game).trait;
  return !!t && game.state.traits.includes(t);
}

// The meter the affliction trains (config.qte.meter; canon: adaptation), 0 without one.
export function adaptLevel(game) {
  const k = qteConfig(game).meter;
  return (k && game.state.m[k]) ?? 0;
}

// She hears it at all: afflicted, and not deafened.
export function hearsNoise(game) {
  const s = game.state;
  const tr = game.content.traits;
  return afflicted(game) && !s.traits.some((t) => tr[t]?.race?.noiseImmune);
}

// Quicktime events are still on: she hears it and hasn't adapted yet.
export function qteOn(game) {
  return hearsNoise(game) && !game.state.flags[qteConfig(game).doneFlag];
}

// The two-month window this turn falls in, and how many quicktime events it has had.
export function qteWindow(game) {
  const s = game.state;
  return `${s.time.year}.${Math.floor(s.time.turn / qteConfig(game).window)}`;
}
function windowCount(game) {
  const w = game.state.qteWin;
  return w && w.id === qteWindow(game) ? w.n : 0;
}

// One may play now: they're on, and (outside the prologue) this window isn't full.
export function qteDue(game) {
  if (!qteOn(game)) return false;
  return game.state.time.phase === 'pre' || windowCount(game) < qteConfig(game).max;
}

// The window ends with this turn and is still short of its minimum.
export function qteShort(game) {
  const s = game.state;
  const cfg = qteConfig(game);
  if (s.time.phase === 'pre' || !qteOn(game)) return false;
  return (s.time.turn + 1) % cfg.window === 0 && windowCount(game) < cfg.min;
}

export function tierOf(level, cfg) {
  if (level == null) return 'peak';
  if (level <= cfg.perfect) return 'perfect';
  if (level <= cfg.quiet) return 'quiet';
  if (level <= cfg.loud) return 'loud';
  return 'peak';
}

// The sound, one bar per `barMs`. bars[behind + k] is under the marker during the k-th slice.
// Loud and quiet stretches 3–9 bars long, eased into each other; a few two-bar holes of near
// silence, which are the only place a perfect press can land. Adaptation turns the whole thing down.
export function makeWave(seedKey, ms, adapt, cfg) {
  const rng = new SeededRNG(seedKey);
  const n = cfg.behind + Math.ceil(ms / cfg.barMs) + cfg.ahead;
  const scale = 1 - 0.4 * Math.min(100, Math.max(0, adapt)) / 100;
  const bars = new Array(n);
  let i = 0;
  let from = 0.7;
  while (i < n) {
    const len = 3 + Math.floor(rng.next() * 7);
    const to = rng.next() < 0.32 ? 0.12 + rng.next() * 0.18 : 0.42 + rng.next() * 0.58;
    for (let k = 1; k <= len && i < n; k++, i++) bars[i] = from + (to - from) * (0.5 - 0.5 * Math.cos(Math.PI * (k / len)));
    from = to;
  }
  for (let j = 0; j < n; j++) bars[j] = Math.round(Math.min(1, Math.max(0.1, (bars[j] + (rng.next() - 0.5) * 0.12) * scale)) * 1000) / 1000;
  // Holes: spread through the window, none in the first 0.8 s.
  const slices = Math.ceil(ms / cfg.barMs);
  const holes = Math.max(2, Math.round(ms / 2500));
  const lo = Math.ceil(800 / cfg.barMs);
  const span = (slices - 4 - lo) / holes;
  for (let k = 0; k < holes; k++) {
    const c = cfg.behind + Math.floor(lo + span * k + rng.next() * Math.max(1, span - 6)) + 2;
    const dip = (j, v) => { if (bars[j] != null) bars[j] = Math.min(bars[j], v); };
    dip(c - 2, 0.24); dip(c - 1, 0.15);
    bars[c] = 0.03; bars[c + 1] = 0.03;
    dip(c + 2, 0.15); dip(c + 3, 0.24);
  }
  return bars;
}

export function levelAt(wave, t) {
  if (t == null || t < 0) return null;
  return wave.bars[wave.behind + Math.floor(t / wave.barMs)] ?? 1;
}

// Run one quicktime event. Returns the tier, or null when the io has no player to ask (the
// endings tool): then nothing happens. `where` is 'scene' or 'race'.
export async function noiseQte(game, io, caption, { where = 'scene', ctx = null } = {}) {
  const s = game.state;
  const cfg = qteConfig(game);
  const first = !s.flags.qteSeen;
  const ms = first ? cfg.firstMs : cfg.ms;
  s.qteN = (s.qteN || 0) + 1;
  const wave = {
    bars: makeWave(`qte-${s.seed}-${s.absTurn}-${s.qteN}`, ms, adaptLevel(game), cfg),
    behind: cfg.behind, ahead: cfg.ahead, barMs: cfg.barMs,
  };
  const res = await io.qte?.({ caption, ms, wave, first, where, id: ctx?.event?.id || where, cut: { perfect: cfg.perfect, quiet: cfg.quiet, loud: cfg.loud } });
  if (!res) return null;
  if (s.time.phase !== 'pre') {
    const id = qteWindow(game);
    if (s.qteWin?.id !== id) s.qteWin = { id, n: 0 };
    s.qteWin.n += 1;
  }
  const level = res.level ?? (res.timeout ? null : levelAt(wave, res.t));
  const tier = tierOf(level, cfg);
  s.flags.qteSeen = true;
  const tally = (s.qte ||= { n: 0, perfect: 0, quiet: 0, loud: 0, peak: 0 });
  tally.n += 1;
  tally[tier] += 1;
  // Only bars this world has: a disc can give the trait without the bar it trains (the checker
  // warns), and the rest of the effect still applies.
  const eff = Object.fromEntries(Object.entries(cfg.effects[tier] || {}).filter(([k]) => game.meterDef(k)));
  if (Object.keys(eff).length) await io.effects(applyEffects({ m: eff }, ctx || game.ctx()));
  if (first && cfg.firstNote) {
    await io.line({ text: cfg.firstNote.replace('{ms}', Math.round(cfg.ms / 1000)).replace('{firstMs}', Math.round(cfg.firstMs / 1000)), style: 'sys' });
  }
  return tier;
}

// A `!! caption` beat. At most one quicktime event per scene, and only while the window has room;
// otherwise the caption plays as plain narration (dim once she's adapted). If she can't hear, it
// doesn't play.
export async function noiseBeat(game, io, caption, ctx) {
  if (!hearsNoise(game)) return null;
  if (!ctx.qteUsed && qteDue(game)) {
    ctx.qteUsed = true;
    await noiseQte(game, io, caption, { ctx });
    return game.state.pendingEnding && !ctx.event?.isEnding ? { end: true } : null;
  }
  await io.line({ text: caption, style: game.state.flags[qteConfig(game).doneFlag] ? 'dim' : 'narr' });
  return null;
}
