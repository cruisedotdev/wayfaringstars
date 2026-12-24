// The hum under Agnes Khan's career, made in WebAudio on the music bus (Options → Music), so there's no
// file to load. It's a building's electricity: 50 Hz (Tokyo's mains) and what sits on top of it. There's no
// noise in it and nothing swells, because noise that swells sounds like the sea. It's meant to be so steady
// that you stop hearing it, and then to stop.
//
//   drone.set('hum' | 'dream' | 'tape' | 'empty' | 'village' | 'war' | null, seconds)
//   drone.duck(k)  down to k of what it was, until duck(1)
//   drone.cut()    off, between two samples      drone.sag(cents, secs)  the power dips, and comes back
//   drone.thump()  a single low knock            (every other sound: ui/khan/snd.js)
import { sfx } from '../sfx.js';

// p: [Hz, level, wave] · g: loudness · cut: low-pass (Hz) · sub: a tone under it that wanders (Hz) ·
// buzz: how much the tube flickers (0–1) · drift: how far the partials pull against each other (cents)
const MAINS = [[50, 0.34, 'triangle'], [100, 0.3, 'sine'], [150, 0.14, 'triangle'], [200, 0.1, 'sine'], [250, 0.07, 'triangle'], [350, 0.05, 'sine'], [450, 0.03, 'triangle']];
const BEDS = {
  hum: { p: MAINS.slice(0, 3), g: 0.045, cut: 240, sub: 0, buzz: 0, drift: 4 },
  dream: { p: [[110, 0.3, 'sine'], [164.8, 0.22, 'sine'], [220, 0.16, 'sine']], g: 0.075, cut: 700, sub: 0, buzz: 0, drift: 7 },
  tape: { p: MAINS, g: 0.085, cut: 1500, sub: 0, buzz: 0.25, drift: 6 },
  empty: { p: MAINS, g: 0.1, cut: 900, sub: 36, buzz: 0.5, drift: 14 },
  village: { p: [[50, 0.12, 'triangle'], [100, 0.07, 'sine']], g: 0.12, cut: 260, sub: 33, buzz: 0, drift: 22 },
  war: { p: [[65.4, 0.3, 'triangle'], [98, 0.24, 'sine'], [130.8, 0.14, 'sine']], g: 0.09, cut: 520, sub: 0, buzz: 0, drift: 9 },
};

let low = 1; // drone.duck
let cur = null; // { name, gain, nodes, oscs, level, ctx, timer }

function start(name) {
  const out = sfx.musicOut();
  const B = BEDS[name];
  if (!out || !B) return null;
  const { ctx, bus } = out;
  const t = ctx.currentTime;
  const gain = ctx.createGain(); gain.gain.value = 0.0001;
  const tube = ctx.createGain(); tube.gain.value = 1;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = B.cut; lp.Q.value = 0.5;
  lp.connect(tube).connect(gain).connect(bus);
  const nodes = []; const oscs = [];
  const tone = (f, level, type) => {
    const o = ctx.createOscillator(); o.type = type; o.frequency.value = f;
    const g = ctx.createGain(); g.gain.value = level;
    o.connect(g).connect(lp); o.start(t); nodes.push(o); oscs.push(o);
    return o;
  };
  const wander = (param, hz, depth) => {
    const l = ctx.createOscillator(); l.frequency.value = hz;
    const g = ctx.createGain(); g.gain.value = depth;
    l.connect(g).connect(param); l.start(t); nodes.push(l);
  };
  B.p.forEach(([f, level, type], i) => { const o = tone(f + i * 0.07, level, type); if (i) wander(o.detune, 0.023 + i * 0.011, B.drift); });
  if (B.sub) wander(tone(B.sub, 0.35, 'sine').frequency, 0.06, B.sub * 0.08);
  // A tube that isn't quite seated: it drops out for a blink, a few times a minute.
  const timer = B.buzz ? setInterval(() => {
    if (document.hidden || Math.random() > B.buzz * 0.22) return;
    const n = ctx.currentTime + 0.02;
    for (const [at, v] of [[0, 0.15], [0.05, 1], [0.11, 0.3], [0.15, 1]]) tube.gain.setValueAtTime(v, n + at);
  }, 1000) : 0;
  return { name, gain, nodes, oscs, level: B.g * 2.4, ctx, timer };
}

function fade(d, to, secs) {
  const t = d.ctx.currentTime;
  d.gain.gain.cancelScheduledValues(t);
  d.gain.gain.setTargetAtTime(Math.max(0.0001, to), t, Math.max(0.004, secs / 3));
}
function drop(secs) {
  const old = cur; cur = null;
  if (!old) return;
  clearInterval(old.timer);
  fade(old, 0.0001, secs);
  setTimeout(() => { for (const n of old.nodes) { try { n.stop(); } catch { /* already */ } } old.gain.disconnect(); }, secs * 1000 + 600);
}

export const drone = {
  get name() { return cur?.name || null; },
  set(name, secs = 4) {
    if (cur?.name === name || (!cur && !name)) return;
    drop(secs);
    if (!name) return;
    cur = start(name);
    if (cur) fade(cur, cur.level * low, secs);
  },
  cut() { drop(0.01); },
  duck(k = 1, secs = 0.8) { if (Math.abs(k - low) < 0.004) return; low = k; if (cur) fade(cur, cur.level * k, secs); },
  sag(cents = -300, secs = 1.6) {
    if (!cur) return;
    const t = cur.ctx.currentTime;
    for (const o of cur.oscs) { o.detune.cancelScheduledValues(t); o.detune.setTargetAtTime(cents, t, secs / 5); o.detune.setTargetAtTime(0, t + secs * 0.6, secs / 6); }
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
};
