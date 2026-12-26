// The horror's sounds. Each one is worked out sample by sample into a short buffer the first time it's
// needed, and played through the game's own effects gain (Options → Sound). Some are recordings (RECORDED): her
// steps in the snow and the handle of a real hand pump, which have a made one until the file's loaded, and the
// ones that don't: the scream, everything at a door (knocks, paper, a pen, a label maker), the cart and the eggs,
// and her feet indoors, door handles, and the milk.
//
//   snd.play('knock', { v: 1, pan: 0, rate: 1, at: 0, far: false }) → stop(secs)    names: see MAKE and RECORDED
//   snd.knock(3, { pan: 0.8, far: true })   that many, one after the other (1 to 6). hard: with a fist
//   snd.loop('engine', { v, pan }) → { set({ v, pan, rate }), stop(secs) }    once: it only goes through it once, and it starts all of a sudden
//   snd.scream('church' | 'track', { v })    a throat and a machine. virus.js has the picture that goes with it
//   snd.hush(k, secs)   everything here goes down to k (0: nothing at all), and stays there until hush(1)
//   snd.mute(on)        nothing, and hush() can't bring any of it back until mute(false)
//   snd.stuck(secs, { v })     what a computer does when it hangs: one tone, and it's breaking up as it goes
//
// `far` puts it behind a wall. OPTIONS → Gentler horror keeps the quiet ones and drops LOUD.
import { sfx } from '../sfx.js';

const gentle = () => document.body.classList.contains('gentle');
const LOUD = new Set(['glitch', 'slam', 'blare']);
const LOOPS = new Set(['engine', 'wind', 'blaze']);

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
  // The flat of a hand.
  slam: [0.7, (sr) => { const r = noise(4); const l = lp(sr); return (t) => ring(t, [[62, 0.16, 1], [97, 0.11, 0.7], [173, 0.05, 0.4]]) + l(r(), 900) * Math.exp(-t / 0.03) * 1.6 + (t > 0.09 ? ring(t - 0.09, [[340, 0.03, 0.2], [517, 0.02, 0.14]]) : 0); }],
  // A boot going into dry snow: it squeaks as it packs.
  snow: [0.32, (sr) => { const r = noise(5); const l = lp(sr); const g = hp(sr); let hold = 0; return (t, i) => { if (i % 5 === 0) hold = r(); const e = Math.min(1, t / 0.03) * Math.exp(-Math.max(0, t - 0.05) / 0.07); const grit = Math.abs(hold) > 0.55 ? hold : hold * 0.2; return g(l(grit, 3400), 420) * e * 1.5 * (0.6 + 0.4 * Math.sin(TAU * (34 + t * 60) * t)); }; }],
  // The pump handle, until the real one's loaded: iron coming down on iron, twice, and the rod dragging in between.
  pump: [1.6, (sr) => { const r = noise(8); const l = lp(sr); const g = hp(sr); const hit = (t, at, k) => (t < at ? 0 : ring(t - at, [[118 * k, 0.06, 0.8], [331 * k, 0.05, 0.5], [747 * k, 0.03, 0.3], [1610 * k, 0.012, 0.2]]) + l(r(), 2400) * Math.exp(-(t - at) / 0.006)); return (t) => hit(t, 0.02, 1) + hit(t, 0.78, 0.86) * 0.9 + g(l(r(), 1500), 300) * 0.22 * (Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 0.1) / 0.6))) + Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 0.86) / 0.6)))) * (0.7 + 0.3 * Math.sin(TAU * 13 * t)); }],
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
  // A lid, and one key of something.
  lid: [0.5, (sr) => { const r = noise(17); const l = lp(sr); return (t) => ring(t, [[88, 0.07, 0.9], [146, 0.05, 0.5], [230, 0.03, 0.3]]) + l(r(), 1100) * Math.exp(-t / 0.02) * 1.2; }],
  key: [0.09, (sr) => { const r = noise(18); const g = hp(sr); return (t) => g(r(), 1500) * Math.exp(-t / 0.003) * 0.8 + ring(t, [[640, 0.008, 0.5], [1480, 0.005, 0.3]]) + (t > 0.045 ? g(r(), 2200) * Math.exp(-(t - 0.045) / 0.003) * 0.35 : 0); }],
  // Outside the box, a long way off. A bell in a small tower, and one shot.
  bell: [3.4, () => (t) => ring(t, [[392, 1.5, 0.42], [786, 0.9, 0.24], [1011, 0.55, 0.2], [1180, 0.4, 0.12], [1987, 0.2, 0.08], [196, 1.9, 0.2]]) * (1 - Math.exp(-t / 0.002))],
  shot: [1.3, (sr) => { const r = noise(22); const l = lp(sr); return (t) => l(r(), 260 + 3000 * Math.exp(-t / 0.03)) * (Math.exp(-t / 0.05) * 2.4 + Math.exp(-t / 0.4) * 0.35); }],
  // Your own heart, with your fingers in your ears.
  heart: [0.9, () => (t) => Math.sin(TAU * 46 * t) * Math.exp(-t / 0.07) * 1.1 + (t > 0.24 ? Math.sin(TAU * 41 * (t - 0.24)) * Math.exp(-(t - 0.24) / 0.09) * 0.8 : 0)],
  // One breath in, through a cold nose.
  gasp: [0.8, (sr) => { const r = noise(23); const l = lp(sr); const g = hp(sr); return (t, i, n) => { const x = i / n; return g(l(r(), 900 + 2400 * x), 500) * Math.sin(Math.PI * x) ** 1.4 * (0.8 + 0.2 * Math.sin(TAU * 9 * t)) * 0.8; }; }],
  // Loops. A truck with its engine left on, a good way off; a lamp's flame; wind over snow, which keeps still
  // (wind that swells sounds like the sea); and a fire as big as a building.
  wind: [6, (sr) => { const r = noise(24); const a = lp(sr); const b = hp(sr); const c = lp(sr); return (t) => { const f = 620 + 60 * Math.sin(TAU * t / 6) + 35 * Math.sin(TAU * t / 2 + 1); const x = r(); return b(a(x, f), f * 0.82) * 1.5 + c(x, 120) * 0.5; }; }],
  blaze: [4, (sr) => { const r = noise(25); const l = lp(sr); const g = hp(sr); let pop = 0; return () => { const x = r(); if (r() > 0.9994) pop = 1; pop *= 0.9975; return l(x, 210) * 2.2 + g(r() * pop, 700) * 0.7; }; }],
  engine: [2, (sr) => { const r = noise(15); const l = lp(sr); return (t) => { const c = (t * 11) % 1; return l(Math.exp(-c * 5) * (0.8 + 0.2 * Math.sin(TAU * 1.5 * t)) * (0.5 + 0.5 * r()) + 0.35 * Math.sin(TAU * 44 * t) + 0.2 * Math.sin(TAU * 66 * t), 210) * 1.6; }; }],
  flame: [2, (sr) => { const r = noise(16); const g = hp(sr); let pop = 0; return (t, i, n) => { if (r() > 0.99965) pop = 0.9; pop *= 0.9965; return g(r() * pop, 500) * Math.min(1, i / 800, (n - i) / 800); }; }],
};

const made = {};
function buffer(ctx, name) {
  if (made[name]?.sampleRate === ctx.sampleRate) return made[name];
  const sr = ctx.sampleRate;
  const [len, make] = MAKE[name]; const n = Math.floor(sr * len); const f = make(sr); let d = new Float32Array(n); for (let i = 0; i < n; i++) d[i] = f(i / sr, i, n);
  if (!LOOPS.has(name)) { const e = Math.floor(sr * 0.004); for (let i = 0; i < e; i++) d[n - 1 - i] *= i / e; }
  // Noise that goes around has to meet itself: the last half a second fades into the first.
  if (name === 'wind' || name === 'blaze') { const e = Math.floor(sr * 0.5); const m = d.length - e; for (let i = 0; i < e; i++) { const k = i / e; d[i] = d[i] * Math.sqrt(k) + d[m + i] * Math.sqrt(1 - k); } d = d.slice(0, m); }
  const b = ctx.createBuffer(1, d.length, sr);
  b.copyToChannel(d, 0);
  made[name] = b;
  return b;
}

// Everything goes through one gain, so that all of it can go quiet at once.
let room = null; let quiet = 1; let shut = false;
function into({ ctx, bus }) {
  if (room?.context !== ctx) { room = ctx.createGain(); room.gain.value = quiet; }
  room.disconnect(); room.connect(bus);
  return room;
}

// ── what's recorded: [start, length] of each take in the file ──
const RECORDED = {
  snow: { v: 1.05, takes: [[0.25, 0.45], [0.95, 0.62], [1.82, 0.62], [2.69, 0.62], [3.56, 0.62], [4.43, 0.595], [5.275, 0.616], [6.142, 0.62], [7.012, 0.62], [7.882, 0.586], [8.717, 0.589], [9.557, 0.62], [10.427, 0.45]] },
  pump: { v: 0.9, takes: [[0, 1.488], [1.738, 1.888], [3.875, 1.912], [6.038, 1.2]] },
  // The church, the track, and what it does while the game's hung, which gets louder up to the end.
  scream: { v: 1.5, takes: [[0.1, 3.372], [3.672, 1.55], [5.422, 3.33]] },
  // All of these are in one file. A knock has the times of its hits as well: the first three are knuckles in an
  // empty hallway, and the others are a fist.
  knock: { file: 'door', v: 0.95, takes: [[0.1, 1.074, [0.012, 0.237, 0.454]], [1.294, 1.096, [0.012, 0.246, 0.476]], [2.51, 1.057, [0.012, 0.316, 0.594]], [3.687, 0.907, [0.012, 0.209, 0.407]], [4.714, 1.479, [0.012, 0.218, 0.405, 0.595, 0.784, 0.979]], [6.313, 1.493, [0.012, 0.2, 0.405, 0.61, 0.788, 0.993]]] },
  press: { file: 'door', v: 0.6, takes: [[7.926, 0.359], [8.406, 0.265], [8.79, 0.29], [9.2, 0.299], [9.619, 0.299], [10.039, 0.344], [10.503, 0.299], [10.922, 0.275], [11.317, 0.28]] },
  print: { file: 'door', v: 0.5, takes: [[11.717, 2.28]] },
  slide: { file: 'door', v: 0.75, takes: [[14.117, 1.36]] },
  tearing: { file: 'door', v: 0.7, takes: [[15.597, 0.62]] },
  writing: { file: 'door', v: 0.6, takes: [[16.337, 1.7], [18.157, 1.7], [19.977, 1.7]] },
  creak: { file: 'door', v: 0.9, takes: [[21.797, 3.5]] },
  cart: { v: 0.75, takes: [[0, 15.5]] },
  // What the goddesses say when there's a rule (rule.js), one word in each, made by tools/rule-voice.py.
  rules: { v: 1, takes: [[0.3, 1.843], [2.443, 1.586], [4.33, 1.642], [6.271, 1.811], [8.382, 1.763], [10.445, 1.839], [12.584, 1.656], [14.54, 1.611], [16.451, 1.495], [18.246, 1.741], [20.287, 1.61], [22.197, 1.626], [24.123, 1.769], [26.192, 1.557]] },
  // The short orders over the loudspeakers (pa.js), made by tools/order-voice.py.
  orders: { v: 0.9, takes: [[0.1, 1.938], [2.158, 2.459], [4.737, 2.045], [6.901, 1.804], [8.826, 1.752], [10.697, 1.572], [12.39, 1.65], [14.16, 2.066], [16.346, 2.234], [18.7, 2.062], [20.882, 1.807], [22.809, 2.454], [25.384, 1.858], [27.361, 2.152], [29.633, 2.315], [32.068, 2.079], [34.267, 1.725], [36.112, 2.079], [38.311, 2.255], [40.685, 1.776]] },
  breath: { v: 0.9, takes: [[0, 16.5]] }, // a woman's, and calm: tape 3's, and hers under what she whispers
  // Indoors: a shoe on lino in a corridor, a shoe on tiles, a bare foot on boards, milk going into a bowl, and doors.
  // step: a foot that's come down already isn't played late, when the file's loaded.
  floor: { file: 'house', v: 0.85, step: true, takes: [[0, 0.78], [0.84, 0.78], [1.68, 0.78], [2.52, 0.78], [3.36, 0.78], [4.2, 0.78], [5.04, 0.78], [5.88, 0.78], [6.72, 0.78], [7.56, 0.78], [8.4, 0.78], [9.24, 0.78]] },
  tile: { file: 'house', v: 0.8, step: true, takes: [[10.08, 1.09], [11.23, 1.09], [12.38, 1.09], [13.53, 1.09], [14.68, 1.09], [15.83, 1.09], [16.98, 1.09], [18.13, 1.09], [19.28, 1.09]] },
  bare: { file: 'house', v: 0.75, step: true, takes: [[20.43, 0.3], [20.79, 0.3], [21.15, 0.3], [21.51, 0.3], [21.87, 0.3], [22.23, 0.3], [22.59, 0.3], [22.95, 0.3], [23.31, 0.3], [23.67, 0.3], [24.03, 0.3]] },
  pour: { file: 'house', v: 0.8, takes: [[24.39, 4.1]] },
  handle: { file: 'house', v: 0.8, takes: [[28.61, 0.97], [29.7, 0.87], [30.69, 1.05]] },
  open: { file: 'house', v: 0.7, takes: [[31.86, 1.5], [33.48, 1.6], [35.2, 1.15]] },
  eggs: { v: 0.7, takes: [[0, 16]] },
  // The eleventh night (doors.js). A sliding door in a school, a door shutting at the other end of a hallway, a handle that won't go any
  // further, a chair, a ball, a piano, the bell between lessons (all of it, and the start of it), taps, breakers, a tube that's going, a telephone,
  // a curtain, a swing, a wire fence, a tin locker, a book, somebody on the floor above, ice, a window, and what comes through one of the doors.
  // loop: where it goes around, for the ones that do.
  panel: { file: 'hall', v: 0.8, takes: [[0, 1.95], [2.07, 1.9], [4.09, 2.05], [6.26, 1.85], [8.23, 2.15], [10.5, 2.15]] },
  shut: { file: 'hall', v: 0.8, takes: [[12.77, 2.7], [15.59, 2.5], [18.21, 2.1]] },
  rattle: { file: 'hall', v: 0.75, takes: [[20.43, 1.35], [21.9, 1.05], [25.04, 1.35]] },
  scrape: { file: 'hall', v: 0.8, takes: [[26.51, 2.35], [28.98, 2.15], [31.25, 2.1]] },
  ball: { file: 'hall', v: 0.9, takes: [[33.47, 6.634], [40.224, 2.02]] },
  piano: { file: 'hall', v: 0.8, takes: [[42.364, 12.4], [54.884, 10.834]] },
  chime: { file: 'hall', v: 0.8, takes: [[65.838, 8.912], [74.87, 5.133]] },
  tap: { file: 'hall', v: 0.8, takes: [[80.122, 5.4]], loop: [80.222, 85.422] },
  tapoff: { file: 'hall', v: 0.7, takes: [[85.642, 1.35]] },
  drip: { file: 'hall', v: 0.8, takes: [[87.112, 1.72], [88.952, 1.72], [90.792, 1.72], [92.632, 1.72], [94.472, 1.72], [96.312, 1.72], [98.152, 1.72]] },
  clunk: { file: 'hall', v: 0.85, takes: [[99.992, 2.2], [102.312, 1.7], [104.132, 1.69]] },
  flicker: { file: 'hall', v: 0.7, takes: [[105.942, 1.4], [107.462, 1.9], [109.482, 1.75], [111.352, 1.8], [113.272, 2.2]] },
  bells: { file: 'hall', v: 0.75, takes: [[115.592, 4.0], [119.712, 4.0], [123.832, 4.0]] },
  handset: { file: 'hall', v: 0.85, takes: [[127.952, 0.75], [128.822, 0.6]] },
  dial: { file: 'hall', v: 0.7, takes: [[129.542, 3.2]], loop: [129.742, 132.542] },
  curtain: { file: 'hall', v: 0.8, takes: [[132.862, 2.9], [135.882, 1.45], [137.452, 1.5]] },
  swing: { file: 'hall', v: 0.7, takes: [[139.072, 1.05], [140.242, 1.05], [141.412, 1.05], [142.582, 1.05]] },
  fence: { file: 'hall', v: 0.8, takes: [[143.752, 1.4], [145.272, 3.9]] },
  locker: { file: 'hall', v: 0.8, takes: [[149.292, 1.7], [151.112, 1.75], [152.982, 1.9], [155.002, 1.5]] },
  book: { file: 'hall', v: 0.85, takes: [[156.622, 1.6], [158.342, 2.2]] },
  above: { file: 'hall', v: 0.8, takes: [[160.662, 3.9], [164.682, 3.7], [168.502, 4.1], [172.722, 3.4]] },
  thump: { file: 'hall', v: 0.85, takes: [[176.242, 1.6], [177.962, 1.65]] },
  frozen: { file: 'hall', v: 0.8, takes: [[179.732, 1.45], [181.302, 2.4], [183.822, 2.05], [185.992, 1.9]] },
  glass: { file: 'hall', v: 0.85, takes: [[188.012, 1.94], [190.072, 1.51]] },
  burst: { file: 'hall', v: 1.5, takes: [[191.702, 1.948]] },
  line: { v: 0.8, takes: [[0.12, 8]], loop: [0.12, 8.12] }, // a telephone with nobody talking on it
  // Beds, and they're recordings, too: a lamp, a building with nobody in it, a wind that's getting in somewhere, and a wind.
  hum: { v: 0.8, takes: [[0.12, 16]], loop: [0.12, 16.12] },
  empty: { v: 0.9, takes: [[0.12, 30]], loop: [0.12, 30.12] },
  inside: { v: 0.9, takes: [[0.12, 34]], loop: [0.12, 34.12] },
  gale: { v: 0.9, takes: [[0.12, 32]], loop: [0.12, 32.12] },
  // The tenth pass (docs/khan/HORROR10.md). A washing machine running down, an elevator, a shop's door and its chime, coins, a fridge, a seat
  // that folds up, a call on a trumpet, a gate, a shoulder against a door, and a crowd getting to its feet.
  washstop: { file: 'more', v: 0.8, takes: [[0, 7]] },
  liftdoor: { file: 'more', v: 0.75, takes: [[7.12, 2.8], [10.04, 1.7]] },
  ding: { file: 'more', v: 0.6, takes: [[11.86, 2.9]] },
  shopdoor: { file: 'more', v: 0.7, takes: [[14.88, 2.75]] },
  shopbell: { file: 'more', v: 0.55, takes: [[17.75, 2.05]] },
  coins: { file: 'more', v: 0.75, takes: [[19.92, 0.85], [20.89, 1.3]] },
  fridgedoor: { file: 'more', v: 0.8, takes: [[22.31, 1], [23.43, 1]] },
  seat: { file: 'more', v: 0.8, takes: [[24.55, 2.05], [26.72, 2.05]] },
  fanfare: { file: 'more', v: 0.7, takes: [[28.89, 11.3]] },
  gate: { file: 'more', v: 0.75, takes: [[40.31, 3.6], [44.03, 1.9]] },
  lean: { file: 'more', v: 1, takes: [[46.05, 1.55], [47.72, 1.55], [49.39, 1.55], [51.06, 1.55]] },
  swell: { file: 'crowd', v: 0.9, takes: [[24.32, 15.3]] },
  // Things that keep going until somebody turns them off, and rooms with something running in them.
  washer: { file: 'hums', v: 0.9, takes: [[0, 12.2]], loop: [0.1, 12.1] },
  fridge: { file: 'hums', v: 0.8, takes: [[12.32, 13.2]], loop: [12.42, 25.42] },
  vend: { file: 'hums', v: 0.8, takes: [[25.64, 11.2]], loop: [25.74, 36.74] },
  lift: { file: 'hums', v: 0.9, takes: [[36.96, 14.2]], loop: [37.06, 51.06] },
  heater: { file: 'hums', v: 0.9, takes: [[51.28, 20.2]], loop: [51.38, 71.38] },
  static: { file: 'hums', v: 0.8, takes: [[71.6, 9.2]], loop: [71.7, 80.7] },
  alarm: { file: 'hums', v: 0.8, takes: [[80.92, 7.2]], loop: [81.02, 88.02] },
  buzzer: { file: 'hums', v: 0.75, takes: [[88.24, 6.2]], loop: [88.34, 94.34] },
  kettle: { file: 'hums', v: 0.8, takes: [[94.56, 7.2]], loop: [94.66, 101.66] },
  vacuum: { file: 'hums', v: 0.85, takes: [[101.88, 6.2]], loop: [101.98, 107.98] },
  fan: { file: 'hums', v: 0.85, takes: [[108.2, 9.2]], loop: [108.3, 117.3] },
  radio: { file: 'hums', v: 0.8, takes: [[117.52, 12.2]], loop: [117.62, 129.62] },
  washing: { file: 'hums', v: 0.8, takes: [[129.84, 7.8]], loop: [129.94, 137.54] },
  tick: { file: 'hums', v: 0.8, takes: [[137.76, 8.2]], loop: [137.86, 145.86] },
  crowd: { file: 'crowd', v: 0.9, takes: [[0, 24.2]], loop: [0.1, 24.1] },
  night: { v: 0.9, takes: [[0, 29.2]], loop: [0.1, 29.1] },
  // The twelfth pass (docs/khan/HORROR12.md): a town's loudspeakers, a train, a telephone, and what there is to hear outside at night.
  pachime: { file: 'town', v: 0.8, takes: [[0, 8.8], [8.92, 8.9]] },
  pavoice: { file: 'town', v: 0.8, takes: [[17.94, 8.6], [26.66, 8.6], [35.38, 8.6], [44.1, 8.6]] },
  train: { file: 'town', v: 1, takes: [[52.82, 15.1]] },
  phone: { file: 'town', v: 0.7, takes: [[68.04, 1.8], [69.96, 1.8]] },
  frogs: { file: 'town2', v: 0.9, takes: [[0, 28.2]], loop: [0.1, 28.1] },
  canal: { file: 'town2', v: 0.8, takes: [[28.32, 12.2]], loop: [28.42, 40.42] },
  crossing: { file: 'town2', v: 0.8, takes: [[40.64, 8.26]], loop: [40.74, 48.8] },
  idle: { file: 'town2', v: 0.9, takes: [[59.14, 8.2]], loop: [59.24, 67.24] },
  whir: { file: 'town2', v: 0.7, takes: [[67.46, 6.24]], loop: [67.56, 73.6] },
  ramp: { file: 'town2', v: 0.9, takes: [[73.82, 16.2]], loop: [73.92, 89.92] },
  ballast: { file: 'town2', v: 0.7, takes: [[90.14, 6.01]], loop: [90.24, 96.05] },
  horn: { v: 1, takes: [[0, 16.2]], loop: [0, 16.2] }, // a car alarm, and what happens to it when the battery's empty (van.js)
  // The fourteenth pass (docs/khan/HORROR14.md): what goes off behind her (fright.js), and what it sounds like before that.
  wallswitch: { file: 'wallswitch', v: 0.9, takes: [[0, 0.75]] },
  shutfall: { file: 'bangs', v: 1, takes: [[0, 3]] }, // it hits the floor after 0.44 seconds
  chains: { file: 'bangs', v: 1, takes: [[3.12, 12.2]], loop: [3.22, 15.22] },
  crackling: { file: 'bangs', v: 1, takes: [[15.44, 10.7]], loop: [15.54, 26.04] },
  blast: { file: 'bangs', v: 1, takes: [[26.26, 1.5]] },
  topple: { file: 'bangs', v: 1, takes: [[27.88, 3.9]] },
  slipping: { file: 'bangs', v: 1, takes: [[31.9, 0.8], [32.82, 0.75], [33.69, 0.73]] },
  pianolid: { file: 'bangs', v: 1, takes: [[34.54, 6]] },
  stick: { file: 'bangs', v: 1, takes: [[40.66, 0.32], [41.1, 0.4]] },
  lockrattle: { file: 'bangs', v: 1, takes: [[41.62, 0.73], [42.47, 0.79]] },
  lockbang: { file: 'bangs', v: 1, takes: [[43.379, 2.2]] },
  dogchain: { file: 'bangs', v: 1, takes: [[45.7, 1.32], [47.14, 1.28]] },
  dog: { file: 'bangs', v: 1, takes: [[48.539, 5.4]] },
  candrop: { file: 'bangs', v: 1, takes: [[54.059, 1.03]] },
  // Feet outdoors: a shoe in a puddle, a boot on turf (the made one until it's loaded), and the wind in her ears when she runs.
  puddle: { file: 'steps', v: 1, step: true, takes: [[0.1, 0.36], [0.56, 0.42], [1.08, 0.48], [1.66, 0.42], [2.18, 0.45], [2.73, 0.42], [3.25, 0.5]] },
  hoof: { file: 'steps', v: 0.8, step: true, takes: [[3.85, 0.2], [4.15, 0.2], [4.45, 0.2], [4.75, 0.2], [5.05, 0.2], [5.35, 0.2], [5.65, 0.2], [5.95, 0.2], [6.25, 0.2]] },
  rush: { file: 'steps', v: 1, takes: [[6.55, 10.7]], loop: [6.65, 17.15] },
  // The seventeenth pass (docs/khan/HORROR17.md §5): the fifteen nights from the deck, one file for each night (deck_*.mp3).
  // The drill's school bell is `firebell`, since `alarm` is the alarm clock up there.
  // turf: a field of girls on the grass, always one corner ahead, and the rail they've just gone by.
  pack: { file: 'deck_turf', v: 0.8, takes: [[0.1, 6.2]], loop: [0.2, 6.2] },
  railrattle: { file: 'deck_turf', v: 0.8, takes: [[6.42, 1.14], [7.68, 1.35], [9.15, 1.38]] },
  // tank: the pumps behind the wall, air going up a tank, something very big turning over (slow), and the way out.
  pumproom: { file: 'deck_tank', v: 0.8, takes: [[0.1, 10.2]], loop: [0.2, 10.2] },
  bubbles: { file: 'deck_tank', v: 0.8, takes: [[10.42, 10.2]], loop: [10.52, 20.52] },
  deep: { file: 'deck_tank', v: 0.85, takes: [[20.74, 7.988], [28.848, 7.137], [36.105, 7.678]] },
  turnstile: { file: 'deck_tank', v: 0.8, takes: [[43.903, 2.2]] },
  // chairs: somebody sitting down, the chair creaking under them, and the loudspeaker coming on.
  sit: { file: 'deck_chairs', v: 0.8, takes: [[0.1, 0.75], [0.97, 0.84], [1.93, 1.15], [3.2, 1.03]] },
  woodcreak: { file: 'deck_chairs', v: 0.8, takes: [[4.35, 1.38], [5.85, 2.05], [8.02, 1]] },
  paclick: { file: 'deck_chairs', v: 0.8, takes: [[9.14, 0.6]] },
  // fest: a generator, the insects, a festival that's somewhere else (Asakusa's drums and flute), and what the stalls do.
  generator: { file: 'deck_fest', v: 0.8, takes: [[0.1, 8.2]], loop: [0.2, 8.2] },
  insects: { file: 'deck_fest', v: 0.8, takes: [[8.42, 11.2]], loop: [8.52, 19.52] },
  matsuri: { file: 'deck_fest', v: 0.8, takes: [[19.74, 19.91]], loop: [19.84, 39.55] },
  cork: { file: 'deck_fest', v: 0.8, takes: [[39.77, 0.465]] },
  tin: { file: 'deck_fest', v: 0.8, takes: [[40.355, 1]] },
  rings: { file: 'deck_fest', v: 0.8, takes: [[41.475, 0.72]] },
  plop: { file: 'deck_fest', v: 0.8, takes: [[42.315, 0.9]] },
  windbell: { file: 'deck_fest', v: 0.7, takes: [[43.335, 2.98]] },
  // stairs: feet on a concrete stair, the handrail shaking, and a door a long way down.
  stairwell: { file: 'deck_stairs', v: 0.8, step: true, takes: [[0.1, 0.615], [0.835, 0.595], [1.55, 0.665], [2.335, 0.615], [3.07, 0.595], [3.785, 0.565], [4.47, 0.545], [5.135, 0.665], [5.92, 0.565], [6.605, 0.665]] },
  handrail: { file: 'deck_stairs', v: 0.8, takes: [[7.39, 2.07], [9.58, 2.42], [12.12, 1.62]] },
  farslam: { file: 'deck_stairs', v: 0.8, takes: [[13.86, 3], [16.98, 3.35]] },
  // drill: the school's bell (not `alarm`, which is her clock) and a door with a push bar.
  firebell: { file: 'deck_drill', v: 0.8, takes: [[0.1, 5.2]], loop: [0.2, 5.2] },
  firedoor: { file: 'deck_drill', v: 0.8, takes: [[5.42, 1.18], [6.72, 0.89]] },
  // sea: rain indoors, the tide going out, water on the stairs, wet sand, the drain it's all going down, and the plug's chain.
  rain: { file: 'deck_sea', v: 0.8, takes: [[0.1, 8.2]], loop: [0.2, 8.2] },
  surf: { file: 'deck_sea', v: 0.8, takes: [[8.42, 19.2]], loop: [8.52, 27.52] },
  runoff: { file: 'deck_sea', v: 0.8, takes: [[27.74, 8.2]], loop: [27.84, 35.84] },
  sand: { file: 'deck_sea', v: 0.8, step: true, takes: [[36.06, 0.67], [36.85, 0.67], [37.64, 0.67], [38.43, 0.67], [39.22, 0.67], [40.01, 0.67], [40.8, 0.67], [41.59, 0.67]] },
  drain: { file: 'deck_sea', v: 0.8, takes: [[42.38, 10.2]], loop: [42.48, 52.48] },
  chain: { file: 'deck_sea', v: 0.8, takes: [[52.7, 3.681], [56.501, 2.4]] },
  // story: a candle blown out, somebody turning over, three voices through a wall that don't say anything, and the boards.
  blowout: { file: 'deck_story', v: 0.8, takes: [[0.1, 0.88], [1.1, 0.77], [1.99, 1.2]] },
  turnover: { file: 'deck_story', v: 0.8, takes: [[3.31, 1.9], [5.33, 0.9], [6.35, 1], [7.47, 1.6]] },
  murmur1: { file: 'deck_story', v: 0.8, takes: [[9.19, 11.2]], loop: [9.29, 20.29] },
  murmur2: { file: 'deck_story', v: 0.8, takes: [[20.51, 11.2]], loop: [20.61, 31.61] },
  murmur3: { file: 'deck_story', v: 0.8, takes: [[31.83, 10.2]], loop: [31.93, 41.93] },
  boardcreak: { file: 'deck_story', v: 0.8, takes: [[42.15, 0.7], [42.97, 0.91], [44, 0.97], [45.09, 0.45]] },
  // fair: knuckles on cardboard, a floor with nothing under it, tape coming off the roll, and a knock on something thin.
  cardknock: { file: 'deck_fair', v: 0.8, takes: [[0.1, 0.27], [0.49, 0.27], [0.88, 0.27], [1.27, 0.27]] },
  hollow: { file: 'deck_fair', v: 0.8, step: true, takes: [[1.66, 0.455], [2.235, 0.455], [2.81, 0.455], [3.385, 0.455], [3.96, 0.455], [4.535, 0.455], [5.11, 0.455], [5.685, 0.455]] },
  tape: { file: 'deck_fair', v: 0.8, takes: [[6.26, 1.05], [7.43, 0.8]] },
  flat: { file: 'deck_fair', v: 0.8, takes: [[8.35, 0.275], [8.745, 0.39]] },
  // umbrella: one going up, one coming down, and a train going over.
  umbopen: { file: 'deck_umbrella', v: 0.8, takes: [[0.1, 1.25]] },
  umbshut: { file: 'deck_umbrella', v: 0.8, takes: [[1.47, 1.8]] },
  overhead: { file: 'deck_umbrella', v: 0.8, takes: [[3.39, 14]] },
  // exam: the clock on the wall, other people's pencils, a page, and the stamp.
  clock: { file: 'deck_exam', v: 0.8, takes: [[0.1, 8.218]], loop: [0.2, 8.2176] },
  pencils: { file: 'deck_exam', v: 0.8, takes: [[8.438, 10.2]], loop: [8.5376, 18.5376] },
  pageturn: { file: 'deck_exam', v: 0.8, takes: [[18.758, 0.98], [19.858, 0.71], [20.688, 0.79]] },
  stamp: { file: 'deck_exam', v: 0.8, takes: [[21.598, 0.58]] },
  // ward: the ward at night, a chart picked up, the springs, and the trolley going by itself.
  ward: { file: 'deck_ward', v: 0.8, takes: [[0.1, 12.2]], loop: [0.2, 12.2] },
  clipboard: { file: 'deck_ward', v: 0.8, takes: [[12.42, 0.36], [12.9, 0.36]] },
  bedspring: { file: 'deck_ward', v: 0.8, takes: [[13.38, 0.85], [14.35, 1.25], [15.72, 1.2]] },
  trolley: { file: 'deck_ward', v: 0.8, takes: [[17.04, 9.2]], loop: [17.14, 26.14] },
  // lullaby: somebody humming (a folk sort of tune of her own), something moving inside the wall, plaster coming loose.
  humming: { file: 'deck_lullaby', v: 0.8, takes: [[0.1, 31.489]], loop: [0.2, 31.489] },
  inwall: { file: 'deck_lullaby', v: 0.8, takes: [[31.709, 0.7], [32.529, 0.97], [33.619, 1.03], [34.769, 1.15]] },
  plaster: { file: 'deck_lullaby', v: 0.8, takes: [[36.039, 1.1], [37.259, 0.7], [38.079, 1]] },
  // hunt: a child's crayon, a note being unfolded, and a window that's just been opened.
  crayon: { file: 'deck_hunt', v: 0.8, takes: [[0.1, 1.25], [1.47, 1.1], [2.69, 1.15]] },
  unfold: { file: 'deck_hunt', v: 0.8, takes: [[3.96, 1.5], [5.58, 1.35], [7.05, 1.35]] },
  windowopen: { file: 'deck_hunt', v: 0.8, takes: [[8.52, 1.45]] },
  // wait: the number going up, her paper number, the sign flipping, the bell on the counter, the shutter.
  chime2: { file: 'deck_wait', v: 0.8, takes: [[0.1, 3.6]] },
  ticket: { file: 'deck_wait', v: 0.8, takes: [[3.82, 2.42]] },
  flap: { file: 'deck_wait', v: 0.8, takes: [[6.36, 4.7]], loop: [6.46, 10.96] },
  deskbell: { file: 'deck_wait', v: 0.8, takes: [[11.18, 2.4], [13.7, 2.4]] },
  shutterup: { file: 'deck_wait', v: 0.8, takes: [[16.22, 4.65]] },
};
const SCREAMS = { church: 0, track: 1 }; const HUNG = 2;
function load(name) {
  const R = RECORDED[name]; const out = sfx.out();
  if (!out || R.buf || R.loading) return R.loading;
  const file = R.file || name; const all = Object.values(RECORDED).filter((x, i, l) => (x.file || Object.keys(RECORDED)[i]) === file && l.includes(x));
  const loading = fetch(new URL(`../../../assets/horror/${file}.mp3`, import.meta.url)).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status))))).then((b) => out.ctx.decodeAudioData(b)).then((b) => { for (const x of all) x.buf = b; }).catch(() => { for (const x of all) x.loading = null; });
  for (const x of all) x.loading = loading;
  return loading;
}

function chain(out, { v = 1, pan = 0, far = false }) {
  const { ctx } = out;
  const g = ctx.createGain(); g.gain.value = v;
  let last = g;
  if (far) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = typeof far === 'number' ? far : 420; last.connect(f); last = f; }
  let p = null;
  if (ctx.createStereoPanner) { p = ctx.createStereoPanner(); p.pan.value = pan; last.connect(p); last = p; }
  last.connect(into(out));
  return { g, p };
}

// How to end one of them early: (secs) => it fades out.
const fader = ({ ctx }, s, g) => (secs = 0.5) => { try { const t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0.0001, t, secs / 4); s.stop(t + secs + 0.05); } catch { /* it's over already */ } };

export const snd = {
  // A night's own recordings, from its own file, so that they don't all have to be in this one: { name: { file, v, takes: [[from, long]], loop: [from, to], step } }
  add(defs) { Object.assign(RECORDED, defs); },
  // A recording that goes around, over a loudspeaker that's wearing out. set({ v, wear, rate, pan }): wear is 0 (as it was recorded) to 1 (hardly there: it's slow and
  // crooked, it's squeezed through a small speaker, it stops dead and starts again somewhere else). It isn't any louder for it, v does that. With Gentler horror it stays under a half.
  worn(name, { v = 0.5, wear = 0, rate = 1, pan = 0 } = {}) {
    const none = { set() {}, stop() {} }; const out = sfx.out(); const R = RECORDED[name]; if (!out || !R) return none; const now = { v, wear, rate, pan }; let real = null; let off = false;
    const start = () => {
      if (off || !R.buf) return; const { ctx } = out; const [a, b] = R.loop || [R.takes[0][0], R.takes[0][0] + R.takes[0][1]]; const c = chain(out, { v: 0.0001, pan: now.pan }); const hi = ctx.createBiquadFilter(); hi.type = 'highpass'; const lo = ctx.createBiquadFilter(); lo.type = 'lowpass';
      const bite = ctx.createWaveShaper(); bite.oversample = '2x'; const cut = ctx.createGain(); hi.connect(lo).connect(bite).connect(cut).connect(c.g); const wow = ctx.createOscillator(); const flut = ctx.createOscillator(); const [wg, fg] = [ctx.createGain(), ctx.createGain()]; wow.frequency.value = 0.55; flut.frequency.value = 6.3; wow.connect(wg); flut.connect(fg); wow.start(); flut.start();
      let s = null; let at = a; let since = ctx.currentTime; let drive = -1; let timer = 0;
      const from = (pos) => { if (s) { s.onended = null; try { s.stop(); } catch { /* it never started */ } } s = ctx.createBufferSource(); s.buffer = R.buf; s.loop = true; s.loopStart = a; s.loopEnd = b; s.playbackRate.value = now.rate; wg.disconnect(); fg.disconnect(); wg.connect(s.playbackRate); fg.connect(s.playbackRate); s.connect(hi); at = pos; since = ctx.currentTime; s.start(0, pos); };
      const apply = (secs = 0.25) => { const w = Math.max(0, Math.min(gentle() ? 0.45 : 1, now.wear)); const t = ctx.currentTime; const to = (p, x) => p.setTargetAtTime(x, t, secs); to(c.g.gain, Math.max(0.0001, now.v * 0.4)); if (c.p) to(c.p.pan, Math.max(-1, Math.min(1, now.pan))); to(s.playbackRate, now.rate * (1 - 0.14 * w * w)); to(wg.gain, 0.055 * w ** 1.5); to(fg.gain, 0.012 * w); to(hi.frequency, 40 + 460 * w); to(lo.frequency, 12000 - 9800 * w ** 0.7);
        const d = Math.round(w * 10); if (d !== drive) { drive = d; const k = 1 + 1.6 * d; const n = 513; const q = new Float32Array(n); for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; q[i] = Math.tanh(k * x) / Math.tanh(k) / (1 + 0.09 * d); } bite.curve = q; } };
      // It drops out, and later on it doesn't come back where it was.
      const slip = () => { if (off) return; const w = gentle() ? 0 : now.wear; timer = setTimeout(slip, 350 + Math.random() * (5200 - 4300 * w)); if (Math.random() > w * 0.9 || w < 0.2) return; const t = ctx.currentTime; const gap = 0.04 + Math.random() * 0.5 * w; cut.gain.cancelScheduledValues(t); cut.gain.setValueAtTime(0.0001, t); cut.gain.setValueAtTime(1, t + gap); if (w > 0.5 && Math.random() < w * 0.7) { const long = b - a; from(a + ((at - a + (t - since) - Math.random() * 1.6 + long * 2) % long)); apply(0.01); } };
      from(a); apply(0.4); slip(); real = { apply, stop(secs) { clearTimeout(timer); const t = ctx.currentTime; c.g.gain.cancelScheduledValues(t); c.g.gain.setTargetAtTime(0.0001, t, Math.max(0.005, secs / 3)); for (const n of [s, wow, flut]) n.stop(t + secs + 0.1); } };
    };
    if (R.buf) start(); else load(name)?.then(start);
    return { set(o) { if (off) return; Object.assign(now, o); real?.apply(); }, stop(secs = 0.6) { if (off) return; off = true; real?.stop(secs); } };
  },
  play(name, opts = {}) {
    if (LOUD.has(name) && gentle()) return null;
    const out = sfx.out(); const R = RECORDED[name];
    if (!out || !(MAKE[name] || R)) return null;
    // Nothing's made up for these. They wait until they're loaded.
    if (!MAKE[name] && !R.buf) { let real = null; let off = false; load(name)?.then(() => { if (R.buf && !off && !R.step) real = snd.play(name, opts); }); return (secs) => { off = true; real?.(secs); }; }
    try {
      const s = out.ctx.createBufferSource(); s.playbackRate.value = opts.rate || 1;
      // Never the same one twice in a row.
      if (R?.buf) {
        let k = Math.floor(Math.random() * R.takes.length); if (k === R.last) k = (k + 1) % R.takes.length; R.last = k;
        s.buffer = R.buf; const { g } = chain(out, { ...opts, v: (opts.v ?? 1) * R.v }); s.connect(g); const [from, long] = R.takes[opts.take ?? k]; const skip = opts.skip || 0; s.start(out.ctx.currentTime + (opts.at || 0), from + skip, long - skip);
        return fader(out, s, g);
      }
      if (R) load(name);
      s.buffer = buffer(out.ctx, name);
      const { g } = chain(out, { ...opts, v: (opts.v ?? 1) * 0.55 }); s.connect(g);
      s.start(out.ctx.currentTime + (opts.at || 0));
      return fader(out, s, g);
    } catch { /* never let a sound break the game */ return null; }
  },
  // The last `n` hits of one of them, so that it always ends the way it did. Behind a wall a knock keeps more of itself.
  knock(n = 3, opts = {}) {
    const out = sfx.out(); const R = RECORDED.knock; if (!out) return null;
    if (!R.buf) { let real = null; let off = false; load('knock')?.then(() => { if (R.buf && !off) real = snd.knock(n, opts); }); return (secs) => { off = true; real?.(secs); }; }
    try {
      const fit = R.takes.map((t, i) => i).filter((i) => R.takes[i][2].length >= n && (n > 3 || i > 2 === !!opts.hard)); let k = fit[Math.floor(Math.random() * fit.length)] ?? R.takes.length - 1; if (k === R.last && fit.length > 1) k = fit[(fit.indexOf(k) + 1) % fit.length]; R.last = k;
      const [at, long, hits] = R.takes[k]; const skip = Math.max(0, hits[Math.max(0, hits.length - n)] - 0.012);
      const s = out.ctx.createBufferSource(); s.buffer = R.buf; s.playbackRate.value = opts.rate || 1; const { g } = chain(out, { ...opts, far: opts.far ? 900 : false, v: (opts.v ?? 1) * R.v }); s.connect(g); s.start(out.ctx.currentTime + (opts.at || 0), at + skip, long - skip); return fader(out, s, g);
    } catch { /* as above */ return null; }
  },
  loop(name, opts = {}) {
    const out = sfx.out();
    const none = { set() {}, stop() {} }; const R = RECORDED[name];
    if (!out || !(MAKE[name] || R)) return none;
    // A recording that isn't loaded yet starts when it is, unless it's been told to stop by then.
    if (R && !R.buf) { let real = null; let off = false; let last = null; load(name)?.then(() => { if (R.buf && !off) { real = snd.loop(name, opts); if (last) real.set(last); } }); return { set(o) { last = { ...last, ...o }; real?.set(o); }, stop(secs) { off = true; real?.stop(secs); } }; }
    const { ctx } = out;
    const s = ctx.createBufferSource(); s.buffer = R ? R.buf : buffer(ctx, name); s.loop = !opts.once; if (R?.loop) [s.loopStart, s.loopEnd] = R.loop;
    const c = chain(out, { ...opts, v: 0.0001 });
    if (opts.once) c.g.gain.value = (opts.v ?? 1) * 0.4; else c.g.gain.setTargetAtTime((opts.v ?? 1) * 0.4, ctx.currentTime, 0.4);
    s.connect(c.g); if (R?.loop) s.start(0, R.loop[0]); else s.start();
    let on = true;
    return {
      set({ v, pan, rate }) { if (!on) return; const t = ctx.currentTime; if (v != null) c.g.gain.setTargetAtTime(Math.max(0.0001, v * 0.4), t, 0.12); if (pan != null && c.p) c.p.pan.setTargetAtTime(Math.max(-1, Math.min(1, pan)), t, 0.08); if (rate != null) s.playbackRate.setTargetAtTime(rate, t, 0.2); },
      stop(secs = 0.4) { if (!on) return; on = false; const t = ctx.currentTime; c.g.gain.cancelScheduledValues(t); c.g.gain.setTargetAtTime(0.0001, t, secs / 3); s.stop(t + secs + 0.1); },
    };
  },
  // The loudest thing in the route.
  scream(which = 'church', { v = 1 } = {}) {
    if (gentle()) return;
    const out = sfx.out(); const R = RECORDED.scream;
    if (!out || !R.buf) return;
    try { const s = out.ctx.createBufferSource(); s.buffer = R.buf; s.connect(chain(out, { v: R.v * v }).g); s.start(out.ctx.currentTime, ...R.takes[SCREAMS[which]]); } catch { /* as above */ }
  },
  // Everything here, down to k. Whatever's playing already goes with it.
  hush(k = 1, secs = 0.8) { if (shut) return; k = Math.max(0, Math.min(1, k)); if (Math.abs(k - quiet) < 0.004) return; quiet = k; if (room) { const t = room.context.currentTime; room.gain.cancelScheduledValues(t); room.gain.setTargetAtTime(k, t, Math.max(0.005, secs / 3)); } },
  // Nothing at all, whatever else asks for some, until it's told otherwise.
  mute(on, secs = on ? 0.05 : 2.5) { shut = false; snd.hush(on ? 0 : 1, secs); shut = !!on; },
  get quiet() { return quiet; },
  // The end of it, however long it's been told to take, and then nothing at all for a moment. hush() doesn't touch it.
  stuck(secs = 3, { v = 1 } = {}) {
    if (gentle()) return;
    const out = sfx.out(); const R = RECORDED.scream; if (!out || !R.buf) return;
    try {
      const { ctx, bus } = out; const [at, long] = R.takes[HUNG]; const l = Math.min(long, secs - 0.07); const t = ctx.currentTime; const s = ctx.createBufferSource(); s.buffer = R.buf;
      const g = ctx.createGain(); g.gain.setValueAtTime(0.16 * v, t); g.gain.exponentialRampToValueAtTime(0.7 * v, t + l); s.connect(g).connect(bus); s.start(t, at + long - l, l);
    } catch { /* as above */ }
  },
  // Worked out ahead, so nothing hitches when it's needed.
  ready(...names) { for (const n of names) if (RECORDED[n]) load(n); const out = sfx.out(); if (out) for (const n of names) { try { if (MAKE[n]) buffer(out.ctx, n); } catch { /* as above */ } } },
  names: Object.keys(MAKE),
  render: (name, sr = 22050) => { const [len, make] = MAKE[name]; const n = Math.floor(sr * len); const f = make(sr); return Float32Array.from({ length: n }, (_, i) => f(i / sr, i, n)); },
};
