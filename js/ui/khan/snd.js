// The horror's sounds. Each one is worked out sample by sample into a short buffer the first time it's
// needed, and played through the game's own effects gain (Options → Sound). Two of them are recordings, with a
// made one until the file's loaded (RECORDED): her steps in the snow, and the handle of a real hand pump.
//
//   snd.play('knock', { v: 1, pan: 0, rate: 1, at: 0, far: false })    names: see MAKE
//   snd.knock(3, { pan: 0.8, far: true })   several, unevenly, like a hand does it
//   snd.loop('engine', { v, pan }) → { set({ v, pan, rate }), stop(secs) }
//   snd.scream(secs, v)    the loudest thing in the route, at v: 1
//   snd.hush(k, secs)   everything here goes down to k (0: nothing at all), and stays there until hush(1)
//   snd.stuck(secs)     what a computer does when it hangs in the middle of a sound
//
// `far` puts it behind a wall. OPTIONS → Gentler horror keeps the quiet ones and drops LOUD.
import { sfx } from '../sfx.js';

const gentle = () => document.body.classList.contains('gentle');
const LOUD = new Set(['scream', 'glitch', 'slam', 'blare', 'hit']);
const LOOPS = new Set(['engine', 'wind', 'blaze', 'dial', 'line']);

// A small seeded noise source, so a sound is the same sound every time.
const noise = (seed) => { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 2147483648 - 1; }; };
const TAU = Math.PI * 2;
// One-pole low-pass and high-pass, by cutoff.
const lp = (sr) => { let y = 0; return (x, f) => { y += (1 - Math.exp(-TAU * f / sr)) * (x - y); return y; }; };
const hp = (sr) => { const l = lp(sr); return (x, f) => x - l(x, f); };
// A ringing body: { f, d } decays over d seconds.
const ring = (t, parts) => parts.reduce((a, [f, d, g]) => a + Math.sin(TAU * f * t) * Math.exp(-t / d) * g, 0);

// name: [seconds, (sr) => (t, i, n) => sample]
const MAKE = {
  // Knuckles on a wooden door.
  knock: [0.34, (sr) => { const r = noise(3); const l = lp(sr); return (t) => ring(t, [[118, 0.05, 0.8], [187, 0.035, 0.5], [411, 0.016, 0.3], [902, 0.007, 0.2]]) + l(r(), 1800) * Math.exp(-t / 0.006) * 1.4; }],
  // The flat of a hand.
  slam: [0.7, (sr) => { const r = noise(4); const l = lp(sr); return (t) => ring(t, [[62, 0.16, 1], [97, 0.11, 0.7], [173, 0.05, 0.4]]) + l(r(), 900) * Math.exp(-t / 0.03) * 1.6 + (t > 0.09 ? ring(t - 0.09, [[340, 0.03, 0.2], [517, 0.02, 0.14]]) : 0); }],
  // A boot going into dry snow: it squeaks as it packs.
  snow: [0.32, (sr) => { const r = noise(5); const l = lp(sr); const g = hp(sr); let hold = 0; return (t, i) => { if (i % 5 === 0) hold = r(); const e = Math.min(1, t / 0.03) * Math.exp(-Math.max(0, t - 0.05) / 0.07); const grit = Math.abs(hold) > 0.55 ? hold : hold * 0.2; return g(l(grit, 3400), 420) * e * 1.5 * (0.6 + 0.4 * Math.sin(TAU * (34 + t * 60) * t)); }; }],
  // A shoe on lino, and a bare foot on boards.
  floor: [0.2, (sr) => { const r = noise(6); const l = lp(sr); return (t) => ring(t, [[84, 0.03, 0.7], [160, 0.018, 0.3]]) + l(r(), 2600) * Math.exp(-t / 0.012) * 0.5; }],
  bare: [0.2, (sr) => { const r = noise(7); const l = lp(sr); return (t) => ring(t, [[71, 0.035, 0.7]]) + l(r(), 700) * Math.exp(-t / 0.02) * 0.8; }],
  // The pump handle, until the real one's loaded: iron coming down on iron, twice, and the rod dragging in between.
  pump: [1.6, (sr) => { const r = noise(8); const l = lp(sr); const g = hp(sr); const hit = (t, at, k) => (t < at ? 0 : ring(t - at, [[118 * k, 0.06, 0.8], [331 * k, 0.05, 0.5], [747 * k, 0.03, 0.3], [1610 * k, 0.012, 0.2]]) + l(r(), 2400) * Math.exp(-(t - at) / 0.006)); return (t) => hit(t, 0.02, 1) + hit(t, 0.78, 0.86) * 0.9 + g(l(r(), 1500), 300) * 0.22 * (Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 0.1) / 0.6))) + Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 0.86) / 0.6)))) * (0.7 + 0.3 * Math.sin(TAU * 13 * t)); }],
  drip: [0.22, () => (t) => Math.sin(TAU * (900 + 1500 * t) * t) * Math.exp(-t / 0.03) * 0.6],
  shutter: [0.42, (sr) => { const r = noise(9); const g = hp(sr); const c = (t, at) => (t < at ? 0 : g(r(), 1400) * Math.exp(-(t - at) / 0.009)); return (t) => c(t, 0) + c(t, 0.06) * 0.7 + (t > 0.12 && t < 0.36 ? Math.sin(TAU * (210 + 40 * Math.sin(t * 90)) * t) * 0.16 : 0); }],
  // A cassette going in, and the heads coming up to it.
  tapeIn: [0.95, (sr) => { const r = noise(10); const l = lp(sr); const hit = (t, at, f) => (t < at ? 0 : ring(t - at, [[f, 0.03, 0.7], [f * 2.3, 0.012, 0.4]]) + l(r(), 3000) * Math.exp(-(t - at) / 0.008)); return (t) => hit(t, 0, 140) + hit(t, 0.28, 95) * 0.9 + (t > 0.4 ? Math.sin(TAU * (90 + 130 * (t - 0.4)) * t) * 0.09 * Math.min(1, (0.95 - t) * 4) : 0); }],
  tapeOut: [0.7, (sr) => { const r = noise(11); const l = lp(sr); return (t) => ring(t, [[120, 0.03, 0.8], [277, 0.014, 0.4]]) + (t > 0.22 ? ring(t - 0.22, [[74, 0.07, 0.8]]) + l(r(), 2000) * Math.exp(-(t - 0.22) / 0.01) : 0); }],
  rewind: [1.4, () => { let ph = 0; return (t, i, n) => { const x = i / n; ph += (420 + 2100 * Math.min(1, x * 1.6) + 60 * Math.sin(t * 70)) / 44100; return (Math.sign(Math.sin(TAU * ph)) * 0.12 + Math.sin(TAU * ph * 0.51) * 0.2) * Math.min(1, x * 12, (1 - x) * 10); }; }],
  // A switch, for lamps.
  switch: [0.08, (sr) => { const r = noise(12); const g = hp(sr); return (t) => g(r(), 1800) * Math.exp(-t / 0.004) + ring(t, [[1900, 0.006, 0.4]]); }],
  // The picture tearing: short held buzzes at the wrong pitches.
  glitch: [0.5, () => { const r = noise(13); let f = 200; let g = 1; let held = 0; return (t, i) => { if (i % 1900 === 0) { f = 60 + Math.abs(r()) * 2400; g = Math.abs(r()) > 0.3 ? 1 : 0; } if (i % 9 === 0) held = Math.sign(Math.sin(TAU * f * t)) * 0.4 + r() * 0.35; return held * g; }; }],
  // Something says the wrong thing on a loudspeaker.
  blare: [1.1, () => { let held = 0; return (t, i, n) => { if (i % 6 === 0) held = Math.tanh(3 * (Math.sin(TAU * 440 * t) + Math.sin(TAU * 466 * t) + Math.sin(TAU * 311 * t))); return held * 0.45 * Math.min(1, (1 - i / n) * 9); }; }],
  // The number two girl, half a length behind: two feet, on turf.
  hoof: [0.17, (sr) => { const r = noise(14); const l = lp(sr); return (t) => ring(t, [[58, 0.04, 1], [92, 0.02, 0.4]]) + l(r(), 520) * Math.exp(-t / 0.02) * 1.1; }],
  // A lid, a bolt, somebody writing on a label maker one letter at a time, and the strip coming out.
  lid: [0.5, (sr) => { const r = noise(17); const l = lp(sr); return (t) => ring(t, [[88, 0.07, 0.9], [146, 0.05, 0.5], [230, 0.03, 0.3]]) + l(r(), 1100) * Math.exp(-t / 0.02) * 1.2; }],
  key: [0.09, (sr) => { const r = noise(18); const g = hp(sr); return (t) => g(r(), 1500) * Math.exp(-t / 0.003) * 0.8 + ring(t, [[640, 0.008, 0.5], [1480, 0.005, 0.3]]) + (t > 0.045 ? g(r(), 2200) * Math.exp(-(t - 0.045) / 0.003) * 0.35 : 0); }],
  strip: [0.62, (sr) => { const r = noise(19); const l = lp(sr); const g = hp(sr); return (t, i, n) => { const x = i / n; return g(l(r(), 3200), 700) * (0.35 + 0.65 * Math.abs(Math.sin(TAU * 21 * t))) * Math.min(1, x * 14, (1 - x) * 8) * 0.7; }; }],
  // A strip of paper being pushed along the boards.
  slide: [0.5, (sr) => { const r = noise(20); const l = lp(sr); const g = hp(sr); return (t, i, n) => { const x = i / n; return g(l(r(), 2400 + 1600 * x), 900) * Math.sin(Math.PI * x) * 0.55; }; }],
  // A page torn out of a notebook.
  tearing: [0.55, (sr) => { const r = noise(21); const g = hp(sr); let k = 0; return (t, i, n) => { if (i % 90 === 0) k = Math.abs(r()); return g(r(), 1300) * (0.25 + 0.75 * k) * Math.sin(Math.PI * Math.min(1, i / n * 1.1)) * 0.8; }; }],
  // Outside the box, a long way off. A bell in a small tower, and one shot.
  bell: [3.4, () => (t) => ring(t, [[392, 1.5, 0.42], [786, 0.9, 0.24], [1011, 0.55, 0.2], [1180, 0.4, 0.12], [1987, 0.2, 0.08], [196, 1.9, 0.2]]) * (1 - Math.exp(-t / 0.002))],
  shot: [1.3, (sr) => { const r = noise(22); const l = lp(sr); return (t) => l(r(), 260 + 3000 * Math.exp(-t / 0.03)) * (Math.exp(-t / 0.05) * 2.4 + Math.exp(-t / 0.4) * 0.35); }],
  // Your own heart, with your fingers in your ears.
  heart: [0.9, () => (t) => Math.sin(TAU * 46 * t) * Math.exp(-t / 0.07) * 1.1 + (t > 0.24 ? Math.sin(TAU * 41 * (t - 0.24)) * Math.exp(-(t - 0.24) / 0.09) * 0.8 : 0)],
  // One breath in, through a cold nose.
  gasp: [0.8, (sr) => { const r = noise(23); const l = lp(sr); const g = hp(sr); return (t, i, n) => { const x = i / n; return g(l(r(), 900 + 2400 * x), 500) * Math.sin(Math.PI * x) ** 1.4 * (0.8 + 0.2 * Math.sin(TAU * 9 * t)) * 0.8; }; }],
  // A payphone's bell: two gongs and a hammer between them. One ring of it.
  bells: [1.5, () => { return (t) => { let v = 0; const hits = Math.min(24, Math.floor(t * 24) + 1); for (let i = Math.max(0, hits - 7); i < hits; i++) { const q = t - i / 24; v += ring(q, i % 2 ? [[1318, 0.16, 0.2], [2790, 0.07, 0.12], [4310, 0.03, 0.06]] : [[1108, 0.18, 0.2], [2410, 0.08, 0.12], [3890, 0.03, 0.06]]); } return Math.tanh(v * 0.9) * 0.8 * (t > 1 ? Math.exp(-(t - 1) / 0.13) : 1); }; }],
  // Somebody running straight into you.
  hit: [0.9, (sr) => { const r = noise(27); const l = lp(sr); const g = hp(sr); return (t) => Math.tanh((ring(t, [[44, 0.22, 1.6], [71, 0.12, 1.2], [133, 0.05, 0.8]]) + l(r(), 3400) * Math.exp(-t / 0.05) * 2.2 + g(r(), 2600) * Math.exp(-t / 0.18) * 0.5) * 1.8) * 0.9; }],
  // Loops. A telephone line with a long way to go; a truck with its engine left on, a good way off; a lamp's flame; wind over snow, which keeps still
  // (wind that swells sounds like the sea); a fire as big as a building; and a telephone nobody's put back.
  wind: [6, (sr) => { const r = noise(24); const a = lp(sr); const b = hp(sr); const c = lp(sr); return (t) => { const f = 620 + 60 * Math.sin(TAU * t / 6) + 35 * Math.sin(TAU * t / 2 + 1); const x = r(); return b(a(x, f), f * 0.82) * 1.5 + c(x, 120) * 0.5; }; }],
  blaze: [4, (sr) => { const r = noise(25); const l = lp(sr); const g = hp(sr); let pop = 0; return () => { const x = r(); if (r() > 0.9994) pop = 1; pop *= 0.9975; return l(x, 210) * 2.2 + g(r() * pop, 700) * 0.7; }; }],
  line: [3, (sr) => { const r = noise(28); const l = lp(sr); const g = hp(sr); let pop = 0; return (t) => { const x = r(); if (r() > 0.9997) pop = 1; pop *= 0.98; return g(l(x * (0.5 + pop), 2600), 420) * 0.8 + 0.05 * Math.sin(TAU * 50 * t); }; }],
  dial: [1, () => (t) => (Math.sin(TAU * 400 * t) * 0.5 + Math.sin(TAU * 800 * t) * 0.06) * 0.5],
  engine: [2, (sr) => { const r = noise(15); const l = lp(sr); return (t) => { const c = (t * 11) % 1; return l(Math.exp(-c * 5) * (0.8 + 0.2 * Math.sin(TAU * 1.5 * t)) * (0.5 + 0.5 * r()) + 0.35 * Math.sin(TAU * 44 * t) + 0.2 * Math.sin(TAU * 66 * t), 210) * 1.6; }; }],
  flame: [2, (sr) => { const r = noise(16); const g = hp(sr); let pop = 0; return (t, i, n) => { if (r() > 0.99965) pop = 0.9; pop *= 0.9965; return g(r() * pop, 500) * Math.min(1, i / 800, (n - i) / 800); }; }],
};

// The scream. A throat pushed past what it can do, played on a card that can't keep up: the voice tears,
// one slice of it sticks and repeats, the sample rate falls through the floor, and it ends mid-sample.
function scream(sr, secs) {
  const n = Math.floor(sr * secs); const raw = new Float32Array(n); const r = noise(77);
  let ph = 0; let sub = 0; let jit = 0; const b1 = lp(sr); const b2 = hp(sr); const b3 = hp(sr);
  for (let i = 0; i < n; i++) {
    const t = i / sr; const x = i / n;
    if (i % 220 === 0) jit = r();
    const f0 = (760 + 520 * Math.min(1, t / 0.12) - 240 * x) * (1 + 0.035 * jit + 0.05 * Math.sin(TAU * 27 * t));
    ph += f0 / sr; sub += (f0 * 0.5 + 3) / sr;
    const saw = 2 * (ph % 1) - 1; const low = 2 * (sub % 1) - 1;
    const air = r();
    const rough = 0.55 + 0.45 * Math.sign(Math.sin(TAU * (61 + 30 * x) * t));
    let v = (saw * 0.8 + low * 0.55 * rough + saw * saw * saw * 0.6 + air * (0.35 + 0.5 * x)) * (0.65 + 0.35 * rough);
    v = b2(v, 640) * 1.3 + b3(air, 3600) * 0.35;
    raw[i] = Math.tanh(b1(v, 7800) * 4.2);
  }
  const out = new Float32Array(n); let i = 0; let held = 0;
  while (i < n) {
    const x = i / n; const roll = Math.abs(r());
    const len = Math.floor(sr * (0.03 + 0.07 * Math.abs(r())));
    if (x > 0.16 && roll < 0.42) {                      // a slice sticks
      const reps = 2 + Math.floor(Math.abs(r()) * 5); const piece = Math.floor(len * (0.25 + 0.5 * Math.abs(r())));
      for (let k = 0; k < reps && i < n; k++) for (let j = 0; j < piece && i < n; j++, i++) out[i] = raw[Math.min(n - 1, Math.floor(x * n) + j)];
    } else if (x > 0.3 && roll < 0.66) {                // the rate falls
      const step = 6 + Math.floor(Math.abs(r()) * 34);
      for (let j = 0; j < len && i < n; j++, i++) { if (j % step === 0) held = Math.round(raw[i] * 5) / 5; out[i] = held; }
    } else if (x > 0.45 && roll < 0.76) {               // nothing, for a blink
      for (let j = 0; j < len * 0.6 && i < n; j++, i++) out[i] = 0;
    } else for (let j = 0; j < len && i < n; j++, i++) out[i] = raw[i];
  }
  return out;
}

const made = {};
function buffer(ctx, name, secs) {
  const key = name === 'scream' ? `scream${secs}` : name;
  if (made[key]?.sampleRate === ctx.sampleRate) return made[key];
  const sr = ctx.sampleRate;
  let d;
  if (name === 'scream') d = scream(sr, secs);
  else { const [len, make] = MAKE[name]; const n = Math.floor(sr * len); const f = make(sr); d = new Float32Array(n); for (let i = 0; i < n; i++) d[i] = f(i / sr, i, n); const e = Math.floor(sr * 0.004); if (!LOOPS.has(name)) for (let i = 0; i < e; i++) d[n - 1 - i] *= i / e; }
  // Noise that goes around has to meet itself: the last half a second fades into the first.
  if (name === 'wind' || name === 'blaze') { const e = Math.floor(sr * 0.5); const m = d.length - e; for (let i = 0; i < e; i++) { const k = i / e; d[i] = d[i] * Math.sqrt(k) + d[m + i] * Math.sqrt(1 - k); } d = d.slice(0, m); }
  const b = ctx.createBuffer(1, d.length, sr);
  b.copyToChannel(d, 0);
  made[key] = b;
  return b;
}

// Everything goes through one gain, so that all of it can go quiet at once.
let room = null; let quiet = 1;
function into({ ctx, bus }) {
  if (room?.context !== ctx) { room = ctx.createGain(); room.gain.value = quiet; }
  room.disconnect(); room.connect(bus);
  return room;
}

// ── what's recorded: [start, length] of each take in the file ──
const RECORDED = {
  snow: { v: 1.05, takes: [[0.25, 0.45], [0.95, 0.62], [1.82, 0.62], [2.69, 0.62], [3.56, 0.62], [4.43, 0.595], [5.275, 0.616], [6.142, 0.62], [7.012, 0.62], [7.882, 0.586], [8.717, 0.589], [9.557, 0.62], [10.427, 0.45]] },
  pump: { v: 0.9, takes: [[0, 1.488], [1.738, 1.888], [3.875, 1.912], [6.038, 1.2]] },
};
function load(name) {
  const R = RECORDED[name]; const out = sfx.out();
  if (!out || R.buf || R.loading) return;
  R.loading = fetch(new URL(`../../../assets/horror/${name}.mp3`, import.meta.url)).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status))))).then((b) => out.ctx.decodeAudioData(b)).then((b) => { R.buf = b; }).catch(() => { R.loading = null; });
}

function chain(out, { v = 1, pan = 0, far = false }) {
  const { ctx } = out;
  const g = ctx.createGain(); g.gain.value = v;
  let last = g;
  if (far) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420; last.connect(f); last = f; }
  let p = null;
  if (ctx.createStereoPanner) { p = ctx.createStereoPanner(); p.pan.value = pan; last.connect(p); last = p; }
  last.connect(into(out));
  return { g, p };
}

export const snd = {
  play(name, opts = {}) {
    if (LOUD.has(name) && gentle()) return;
    const out = sfx.out();
    if (!out || !MAKE[name]) return;
    try {
      const s = out.ctx.createBufferSource(); s.playbackRate.value = opts.rate || 1;
      const R = RECORDED[name];
      // Never the same one twice in a row.
      if (R?.buf) {
        let k = Math.floor(Math.random() * R.takes.length); if (k === R.last) k = (k + 1) % R.takes.length; R.last = k;
        s.buffer = R.buf; s.connect(chain(out, { ...opts, v: (opts.v ?? 1) * R.v }).g); s.start(out.ctx.currentTime + (opts.at || 0), ...R.takes[k]);
        return;
      }
      if (R) load(name);
      s.buffer = buffer(out.ctx, name);
      s.connect(chain(out, { ...opts, v: (opts.v ?? 1) * 0.55 }).g);
      s.start(out.ctx.currentTime + (opts.at || 0));
    } catch { /* never let a sound break the game */ }
  },
  knock(n = 3, opts = {}) { let at = opts.at || 0; for (let i = 0; i < n; i++) { snd.play('knock', { ...opts, at, v: (opts.v ?? 1) * (0.85 + Math.random() * 0.3), rate: (opts.rate || 1) * (0.97 + Math.random() * 0.06) }); at += 0.2 + Math.random() * 0.07; } },
  loop(name, opts = {}) {
    const out = sfx.out();
    const none = { set() {}, stop() {} };
    if (!out || !MAKE[name]) return none;
    const { ctx } = out;
    const s = ctx.createBufferSource(); s.buffer = buffer(ctx, name); s.loop = true;
    const c = chain(out, { ...opts, v: 0.0001 });
    c.g.gain.setTargetAtTime((opts.v ?? 1) * 0.4, ctx.currentTime, 0.4);
    s.connect(c.g); s.start();
    let on = true;
    return {
      set({ v, pan, rate }) { if (!on) return; const t = ctx.currentTime; if (v != null) c.g.gain.setTargetAtTime(Math.max(0.0001, v * 0.4), t, 0.12); if (pan != null && c.p) c.p.pan.setTargetAtTime(Math.max(-1, Math.min(1, pan)), t, 0.08); if (rate != null) s.playbackRate.setTargetAtTime(rate, t, 0.2); },
      stop(secs = 0.4) { if (!on) return; on = false; const t = ctx.currentTime; c.g.gain.cancelScheduledValues(t); c.g.gain.setTargetAtTime(0.0001, t, secs / 3); s.stop(t + secs + 0.1); },
    };
  },
  // v: 1 is the loudest thing in the route.
  scream(secs = 2.4, v = 1) {
    if (gentle()) return;
    const out = sfx.out();
    if (!out) return;
    try {
      const { ctx } = out; const b = buffer(ctx, 'scream', secs);
      // Two of them, a hair apart, one in each ear.
      for (const [pan, rate, at] of [[-0.75, 1, 0], [0.75, 0.985, 0.011]]) { const s = ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = rate; s.connect(chain(out, { v: 0.6 * v, pan }).g); s.start(ctx.currentTime + at); s.stop(ctx.currentTime + secs); }
    } catch { /* as above */ }
  },
  // Everything here, down to k. Whatever's playing already goes with it.
  hush(k = 1, secs = 0.8) { k = Math.max(0, Math.min(1, k)); if (Math.abs(k - quiet) < 0.004) return; quiet = k; if (room) { const t = room.context.currentTime; room.gain.cancelScheduledValues(t); room.gain.setTargetAtTime(k, t, Math.max(0.005, secs / 3)); } },
  get quiet() { return quiet; },
  // A slice of whatever it was in the middle of, about thirty times a second, until it lets go.
  stuck(secs = 3) {
    if (gentle()) return;
    const out = sfx.out(); if (!out) return;
    try {
      const { ctx, bus } = out; const n = Math.floor(ctx.sampleRate * 0.031); const b = ctx.createBuffer(1, n, ctx.sampleRate); const d = b.getChannelData(0); const r = noise(26); const l = lp(ctx.sampleRate); let hold = 0;
      for (let i = 0; i < n; i++) { if (i % 3 === 0) hold = l(r(), 2100) * 1.6 + 0.35 * Math.sin(TAU * 100 * i / ctx.sampleRate) + 0.16 * Math.sin(TAU * 610 * i / ctx.sampleRate); d[i] = Math.tanh(hold); }
      const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; const g = ctx.createGain(); g.gain.value = 0.2; s.connect(g).connect(bus); s.start(); s.stop(ctx.currentTime + secs);
    } catch { /* as above */ }
  },
  // Worked out ahead, so nothing hitches when it's needed.
  ready(...names) { for (const n of names) if (RECORDED[n]) load(n); const out = sfx.out(); if (out) for (const n of names) { try { buffer(out.ctx, n, n === 'scream' ? 2.4 : undefined); } catch { /* as above */ } } },
  names: Object.keys(MAKE),
  render: (name, sr = 22050, secs = 2.4) => (name === 'scream' ? scream(sr, secs) : (() => { const [len, make] = MAKE[name]; const n = Math.floor(sr * len); const f = make(sr); return Float32Array.from({ length: n }, (_, i) => f(i / sr, i, n)); })()),
};
