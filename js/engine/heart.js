// The heartbeat quicktime (König's career; docs/konig/PLAN.md §4, 124–126). After the closet
// minigame in Roblox Doors: her heart beats in pairs, lub then dub, faster for a few seconds, then
// stops. Each beat is half the heart rolling in from its side to the heart in the middle (the two
// tides), and the player presses that side as it lines up (left: Q, A, ← or the left half of the box; right: E, D, → or the right half).
// A missed or wrong beat costs the path's meter (Pressure) and stress; every beat clean takes a
// little off.
//
//   "<3 caption"   a scene line: a heartbeat, the caption over it, calm ("You can hear your heart.").
//                  Written lines always play. A career without path.heart reads it as quiet narration.
//   path.heart     { meter, miss: {…per missed beat}, missCap, clean: {…}, window, max, thresholds,
//                    highAt, highChance, raceBefore(game, race), captions: { race, threshold, high },
//                    rate(level) → × how often the ambient ones come (spacing ÷, chance ×; default 1),
//                    intro: [lines]: her thoughts over the blurred box, only before the very first one,
//                    calm(game) → true: fewer, slower beats; off(game) → true: no heartbeats at all }
//
// The ambient ones (before a race, Pressure crossing a threshold, now and then while it's high) keep
// to `max` per window of `window` turns. Intensity follows the meter: more pairs, and faster.
import { applyEffects } from './effects.js';
import { SeededRNG } from './rng.js';

const DEFAULTS = {
  meter: null, miss: { stress: 2 }, missCap: 6, clean: { stress: -1 }, window: 4, max: 2,
  thresholds: [], highAt: 101, highChance: 0, raceBefore: null, intro: null,
  captions: { race: 'Your heart is going.', threshold: 'You can hear your own heart.', high: 'Your heart won’t settle.' },
  win: 180, firstWin: 240,
};

export function heartConfig(game) {
  const c = game.path.heart;
  return c ? { ...DEFAULTS, ...c, captions: { ...DEFAULTS.captions, ...(c.captions || {}) } } : null;
}

// The beats: pairs whose spacing shrinks from slow to fast, then stops. level 0–1 (the meter /100).
// → { beats: [{ t, lane }], ms }   t in ms from the start; lane 0 = left (lub), 1 = right (dub).
export function makeBeats(seedKey, level, first = false, calm = false) {
  const rng = new SeededRNG(seedKey);
  const lv = Math.max(0, Math.min(1, calm ? level - 0.3 : level));
  const pairs = 6 + Math.round(lv * 4) + (rng.next() < 0.5 ? 0 : 1) - (calm ? 2 : 0);
  const slow = 1150 - lv * 200;
  const fast = Math.max(420, 600 - lv * 140);
  const beats = [];
  let t = first ? 1700 : 1400;
  for (let i = 0; i < pairs; i++) {
    const k = pairs > 1 ? i / (pairs - 1) : 1;
    // Eases in: slow at first, then it runs away.
    const step = slow + (fast - slow) * (k * k);
    const gap = Math.max(200, Math.round(step * 0.34));
    beats.push({ t: Math.round(t), lane: 0 }, { t: Math.round(t + gap), lane: 1 });
    t += step + (rng.next() - 0.5) * 40;
  }
  return { beats, ms: Math.round(t + 700) };
}

function windowId(game, cfg) {
  const s = game.state;
  return `${s.time.year}.${Math.floor(s.time.turn / cfg.window)}`;
}
function windowFull(game, cfg) {
  const s = game.state;
  // With a rate: spacing instead of windows. At rate 1, one per window / max turns.
  if (cfg.rate && cfg.meter) {
    const r = Math.max(0.05, cfg.rate(((s.m[cfg.meter] ?? 0)) / 100));
    return s.heartAmbAt != null && s.absTurn - s.heartAmbAt < cfg.window / cfg.max / r;
  }
  const w = s.heartWin;
  return !!w && w.id === windowId(game, cfg) && w.n >= cfg.max;
}
const rateOf = (game, cfg) => (cfg.rate && cfg.meter ? cfg.rate(((game.state.m[cfg.meter] ?? 0)) / 100) : 1);

// Run one. → { misses, total } or null (no player to ask, or this career has none).
export async function heartQte(game, io, caption, { ctx = null, ambient = false, where = 'scene' } = {}) {
  const cfg = heartConfig(game);
  if (!cfg) return null;
  const s = game.state;
  if (ambient && windowFull(game, cfg)) return null;
  if (cfg.off?.(game)) return null;
  const first = !s.flags.heartSeen;
  s.heartN = (s.heartN || 0) + 1;
  const level = ((cfg.meter && s.m[cfg.meter]) || 0) / 100;
  const { beats, ms } = makeBeats(`heart-${s.seed}-${s.absTurn}-${s.heartN}`, level, first, !first && !!cfg.calm?.(game));
  const spec = { caption, beats, ms, win: first ? cfg.firstWin : cfg.win, first, intro: first ? cfg.intro : null, where, id: ctx?.event?.id || where };
  const res = await io.heart?.(spec);
  if (!res) return null;
  const id = windowId(game, cfg);
  if (s.heartWin?.id !== id) s.heartWin = { id, n: 0 };
  s.heartWin.n += 1;
  if (ambient) s.heartAmbAt = s.absTurn;
  s.flags.heartSeen = true;
  const total = beats.length;
  const misses = Math.max(0, Math.min(total, res.misses ?? total));
  const tally = (s.heart ||= { n: 0, clean: 0, misses: 0 });
  tally.n += 1;
  tally.misses += misses;
  if (!misses) tally.clean += 1;
  const m = {};
  if (misses) {
    for (const [k, v] of Object.entries(cfg.miss)) m[k] = Math.min(v * misses, v * cfg.missCap);
  } else Object.assign(m, cfg.clean);
  const eff = Object.fromEntries(Object.entries(m).filter(([k, v]) => v && game.meterDef(k)));
  if (Object.keys(eff).length) await io.effects(applyEffects({ m: eff }, ctx || game.ctx()));
  return { misses, total };
}

// A "<3 caption" line in a scene.
export async function heartBeat(game, io, caption, ctx) {
  const cfg = heartConfig(game);
  if (!cfg || cfg.off?.(game)) { await io.line({ text: caption, style: 'dim' }); return null; }
  await heartQte(game, io, caption, { ctx });
  return game.state.pendingEnding && !ctx.event?.isEnding ? { end: true } : null;
}

// Its own short moment, outside a scene (Pressure crossing a line, or high; before a race).
async function moment(game, io, title, caption, opts) {
  await io.sceneStart({ id: 'sys.heart', title, card: false, kind: 'system' });
  const r = await heartQte(game, io, caption, { ambient: true, ...opts });
  await io.sceneEnd({});
  return r;
}

// Turn start: the meter crossed one of the thresholds (upward) since the last look, or it's high
// and the dice say so.
export async function heartAmbient(game, io) {
  const cfg = heartConfig(game);
  const s = game.state;
  if (!cfg || !cfg.meter || s.time.phase === 'pre' || windowFull(game, cfg)) return;
  const v = s.m[cfg.meter] ?? 0;
  const last = s.flags.heartLast ?? 0;
  s.flags.heartLast = v;
  const crossed = cfg.thresholds.find((th) => last < th && v >= th);
  if (crossed != null) { await moment(game, io, cfg.meter.toUpperCase(), cfg.captions.threshold, { where: 'threshold' }); return; }
  if (v >= cfg.highAt && new SeededRNG(`heart-high-${s.seed}-${s.absTurn}`).next() < cfg.highChance * rateOf(game, cfg)) {
    await moment(game, io, cfg.meter.toUpperCase(), cfg.captions.high, { where: 'high' });
  }
}

// At the gate, before the race (path.heart.raceBefore decides which races).
export async function heartRace(game, io, race) {
  const cfg = heartConfig(game);
  if (!cfg?.raceBefore || !cfg.raceBefore(game, race)) return;
  await moment(game, io, 'THE GATE', cfg.captions.race, { where: 'race' });
}
