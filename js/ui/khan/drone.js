// The hum under Agnes Khan's career: a few detuned low tones and a breath of filtered noise, made in
// WebAudio on the music bus (Options → Music), so there's no file to load. It's meant to be so quiet you
// stop noticing it, and then to stop.
//
//   drone.set('hum' | 'dream' | 'tape' | 'empty' | 'village' | 'war' | null, seconds)
//   drone.thump()  a single low knock       drone.shriek()  the one loud sound of the horror route
import { sfx } from '../sfx.js';

// f: base tones (Hz) · det: detune (Hz) · g: loudness · noise: how much breath · cut: low-pass (Hz) ·
// trem: slow swell (Hz)
const BEDS = {
  hum: { f: [55, 82.5], det: 0.18, g: 0.05, noise: 0.012, cut: 260, trem: 0.05 },
  dream: { f: [110, 164.8, 220], det: 0.5, g: 0.06, noise: 0.02, cut: 700, trem: 0.09 },
  tape: { f: [60, 120], det: 0.05, g: 0.05, noise: 0.05, cut: 1800, trem: 0.6 },
  empty: { f: [49], det: 0.1, g: 0.05, noise: 0.03, cut: 180, trem: 0.03 },
  village: { f: [41.2, 43.6], det: 0.3, g: 0.09, noise: 0.05, cut: 320, trem: 0.13 },
  war: { f: [65.4, 98, 130.8], det: 0.35, g: 0.07, noise: 0.015, cut: 520, trem: 0.07 },
};

let cur = null; // { name, gain, nodes }

function noiseBuffer(ctx) {
  const b = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
  const d = b.getChannelData(0);
  let last = 0;
  for (let i = 0; i < d.length; i++) { last = (last + 0.03 * (Math.random() * 2 - 1)) / 1.03; d[i] = last * 3.2; }
  return b;
}

function start(name) {
  const out = sfx.musicOut();
  const B = BEDS[name];
  if (!out || !B) return null;
  const { ctx, bus } = out;
  const t = ctx.currentTime;
  const gain = ctx.createGain();
  gain.gain.value = 0.0001;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass'; lp.frequency.value = B.cut; lp.Q.value = 0.4;
  lp.connect(gain).connect(bus);
  const nodes = [];
  for (const f of B.f) for (const s of [-1, 1]) {
    const o = ctx.createOscillator();
    o.type = 'sine'; o.frequency.value = f + s * B.det;
    const g = ctx.createGain(); g.gain.value = 1 / (B.f.length * 2);
    o.connect(g).connect(lp); o.start(t); nodes.push(o);
  }
  const n = ctx.createBufferSource();
  n.buffer = noiseBuffer(ctx); n.loop = true;
  const ng = ctx.createGain(); ng.gain.value = B.noise / Math.max(0.001, B.g);
  n.connect(ng).connect(lp); n.start(t); nodes.push(n);
  const lfo = ctx.createOscillator(); lfo.frequency.value = B.trem;
  const lg = ctx.createGain(); lg.gain.value = B.g * 0.35;
  lfo.connect(lg).connect(gain.gain); lfo.start(t); nodes.push(lfo);
  return { name, gain, nodes, level: B.g, ctx };
}

function fade(d, to, secs) {
  const t = d.ctx.currentTime;
  d.gain.gain.cancelScheduledValues(t);
  d.gain.gain.setTargetAtTime(Math.max(0.0001, to), t, Math.max(0.02, secs / 3));
}

export const drone = {
  get name() { return cur?.name || null; },
  set(name, secs = 4) {
    if (cur?.name === name || (!cur && !name)) return;
    if (cur) {
      const old = cur;
      fade(old, 0.0001, secs);
      setTimeout(() => { for (const n of old.nodes) { try { n.stop(); } catch { /* already */ } } old.gain.disconnect(); }, secs * 1000 + 600);
      cur = null;
    }
    if (!name) return;
    cur = start(name);
    if (cur) fade(cur, cur.level, secs);
  },
  thump(v = 0.5) {
    const out = sfx.musicOut();
    if (!out) return;
    const { ctx, bus } = out;
    const t = ctx.currentTime;
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(32, t + 0.25);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    o.connect(g).connect(bus); o.start(t); o.stop(t + 0.65);
  },
  // Rough and nonlinear (amplitude wobble around 70 Hz over a falling cluster), about a second long, at
  // the same peak as the game's other loud sounds: it's the quiet before it that does the work.
  shriek() {
    const out = sfx.musicOut();
    if (!out) return;
    const { ctx, bus } = out;
    const t = ctx.currentTime;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.42, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
    const am = ctx.createGain(); am.gain.value = 0.55;
    const l = ctx.createOscillator(); l.type = 'square'; l.frequency.value = 71;
    const lg = ctx.createGain(); lg.gain.value = 0.45;
    l.connect(lg).connect(am.gain); l.start(t); l.stop(t + 1.2);
    for (const f of [933, 988, 1109, 1319]) {
      const o = ctx.createOscillator(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.55, t + 1.05);
      const og = ctx.createGain(); og.gain.value = 0.2;
      o.connect(og).connect(am); o.start(t); o.stop(t + 1.2);
    }
    am.connect(g).connect(bus);
  },
};
