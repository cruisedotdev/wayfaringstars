// Sound effects. Every sound is synthesized with WebAudio at play time; there are no audio files.
// (The theme songs are files, played by ui/music.js through the music bus here.)
//
//   sfx.play(name)            a one-shot from SOUNDS below ('click', 'moodUp', 'gate'…)
//   sfx.voice(id, text)       a burst of dialogue ticks in that speaker's voice (VOICES)
//   sfx.staticStart()         the hyperacusis quicktime static; returns { level(0..1), stop() }
//   sfx.musicOut()            { ctx, bus } for music (Options → Music), or null without WebAudio
//   sfx.crackle()             vinyl surface noise on the music bus; returns { stop() }
//
// The context starts on the first click or key press (browsers block audio before that), suspends
// while the tab is hidden, and runs through one master gain (Options → Sound) and a soft clip so
// nothing piles up into distortion. When Lüft can't hear any more, setMuffled(true) puts everything behind a low-pass.

let ctx = null;
let master = null;
let muffle = null;
let noiseBuf = null;
let crackleBuf = null;
let volume = 0.7;
let musicBus = null;
let musicMuffle = null;
let musicVol = 0.7;
let voicesOn = true;
let muffled = false;
const lastAt = {};

let offline = false;
function ensure(given = null) {
  if (ctx && !given) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC && !given) return null;
  ctx = given || new AC();
  master = ctx.createGain();
  master.gain.value = volume;
  muffle = ctx.createBiquadFilter();
  muffle.type = 'lowpass';
  muffle.frequency.value = muffled ? 380 : 20000;
  // A tanh soft clip: leaves normal levels alone, rounds off anything that piles up. (Firefox's
  // DynamicsCompressor turned even quiet ticks down by three quarters.)
  const clip = ctx.createWaveShaper();
  const curve = new Float32Array(1024);
  for (let i = 0; i < curve.length; i++) curve[i] = Math.tanh((i / (curve.length - 1)) * 2 - 1);
  clip.curve = curve;
  master.connect(muffle).connect(clip).connect(ctx.destination);
  // Music skips the soft clip (it would squash a mastered track) and the master volume.
  // It goes under water with everything else when she can't hear.
  musicBus = ctx.createGain();
  musicBus.gain.value = musicVol * 0.8;
  musicMuffle = ctx.createBiquadFilter();
  musicMuffle.type = 'lowpass';
  musicMuffle.frequency.value = muffled ? 380 : 20000;
  musicBus.connect(musicMuffle).connect(ctx.destination);
  // White noise, and a sparse crackle (single pops at random) for the static.
  const sr = ctx.sampleRate;
  noiseBuf = ctx.createBuffer(1, sr * 2, sr);
  const nd = noiseBuf.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  crackleBuf = ctx.createBuffer(1, sr, sr);
  const cd = crackleBuf.getChannelData(0);
  for (let p = 0; p < 34; p++) {
    const at = Math.floor(Math.random() * (sr - 400));
    const len = 40 + Math.floor(Math.random() * 260);
    const amp = 0.25 + Math.random() * 0.75;
    for (let j = 0; j < len; j++) cd[at + j] += (Math.random() * 2 - 1) * amp * (1 - j / len) ** 2;
  }
  return ctx;
}

// Every tone and noise burst is scaled by this, so the sounds below can keep small, comparable numbers.
const LEVEL = 2.2;

const live = () => ctx && (offline || ctx.state === 'running') && volume > 0;

// ── building blocks ──
// A tone: oscillator → gain envelope (→ optional filter) → master.
function tone({ type = 'sine', f = 440, f2 = null, at = 0, dur = 0.12, vol = 0.1, attack = 0.004, detune = 0, filter = null, vib = null }) {
  const t = ctx.currentTime + at;
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  o.detune.value = detune;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol * LEVEL, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let out = o.connect(g);
  if (filter) {
    const b = ctx.createBiquadFilter();
    b.type = filter.type || 'bandpass';
    b.frequency.value = filter.f;
    b.Q.value = filter.q ?? 1;
    out = out.connect(b);
  }
  if (vib) {
    const lfo = ctx.createOscillator();
    const lg = ctx.createGain();
    lfo.frequency.value = vib.rate;
    lg.gain.value = vib.depth;
    lfo.connect(lg).connect(o.frequency);
    lfo.start(t);
    lfo.stop(t + dur + 0.02);
  }
  out.connect(master);
  o.start(t);
  o.stop(t + dur + 0.02);
}

// A burst of filtered noise.
function noise({ at = 0, dur = 0.1, vol = 0.1, type = 'bandpass', f = 1200, f2 = null, q = 0.8, attack = 0.003, rate = 1 }) {
  const t = ctx.currentTime + at;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  src.playbackRate.value = rate;
  const b = ctx.createBiquadFilter();
  b.type = type;
  b.frequency.setValueAtTime(f, t);
  if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + dur);
  b.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol * LEVEL, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(b).connect(g).connect(master);
  src.start(t, Math.random() * Math.max(0, 1.9 - dur * rate));
  src.stop(t + dur + 0.02);
}

// A bell: a few partials with long, staggered decays.
function bell(f, { at = 0, vol = 0.08, dur = 1.2, partials = [1, 2.01, 3.02, 4.2] } = {}) {
  partials.forEach((p, i) => tone({ f: f * p, at, dur: dur / (1 + i * 0.6), vol: vol / (1 + i * 0.9), attack: 0.003 }));
}

const notes = (list, { type = 'square', vol = 0.05, step = 0.07, dur = 0.1 } = {}) =>
  list.forEach((f, i) => tone({ type, f, at: i * step, dur, vol }));

// ── the sounds ──
const SOUNDS = {
  // interface
  hover: () => tone({ type: 'square', f: 3200, dur: 0.012, vol: 0.01 }),
  click: () => { tone({ type: 'square', f: 1500, f2: 900, dur: 0.035, vol: 0.05 }); noise({ dur: 0.02, vol: 0.03, f: 4000 }); },
  select: () => { tone({ type: 'triangle', f: 660, dur: 0.06, vol: 0.09 }); tone({ type: 'triangle', f: 990, at: 0.05, dur: 0.09, vol: 0.08 }); },
  deny: () => tone({ type: 'square', f: 150, f2: 110, dur: 0.11, vol: 0.06, filter: { type: 'lowpass', f: 900 } }),
  open: () => { noise({ dur: 0.14, vol: 0.05, f: 500, f2: 2600, q: 1.2 }); tone({ type: 'sine', f: 880, at: 0.05, dur: 0.08, vol: 0.04 }); },
  close: () => { noise({ dur: 0.12, vol: 0.04, f: 2400, f2: 500, q: 1.2 }); tone({ type: 'sine', f: 660, dur: 0.06, vol: 0.03 }); },
  toast: () => { tone({ type: 'square', f: 1320, dur: 0.045, vol: 0.035 }); tone({ type: 'square', f: 1760, at: 0.06, dur: 0.05, vol: 0.035 }); },
  toastBig: () => notes([880, 1175, 1760], { step: 0.07, vol: 0.045 }),
  // keitai mail: a flip phone's three short beeps
  mail: () => [0, 0.09, 0.18].forEach((at) => tone({ type: 'square', f: 2093, at, dur: 0.05, vol: 0.035 })),

  // story
  card: () => { bell(196, { vol: 0.055, dur: 1.8 }); noise({ dur: 0.5, vol: 0.015, type: 'lowpass', f: 400 }); },
  romance: () => [523, 659, 784, 1047].forEach((f, i) => tone({ f, at: i * 0.09, dur: 0.9, vol: 0.05, attack: 0.02 })),
  milestone: () => notes([392, 523, 659, 784], { step: 0.08, vol: 0.05, dur: 0.16 }),
  narr: () => noise({ dur: 0.022, vol: 0.09, f: 2600, q: 0.9 }),
  sys: () => tone({ type: 'square', f: 880, dur: 0.05, vol: 0.025 }),

  // what a scene did to you
  moodUp: () => { tone({ f: 659, dur: 0.2, vol: 0.07, attack: 0.01 }); tone({ f: 880, at: 0.1, dur: 0.35, vol: 0.07, attack: 0.01 }); },
  moodDown: () => { tone({ type: 'triangle', f: 440, dur: 0.25, vol: 0.08, attack: 0.01 }); tone({ type: 'triangle', f: 349, at: 0.13, dur: 0.45, vol: 0.08, attack: 0.01, detune: -12 }); },
  statUp: () => tone({ type: 'triangle', f: 1047, f2: 1319, dur: 0.12, vol: 0.05 }),
  statDown: () => tone({ type: 'triangle', f: 523, f2: 392, dur: 0.14, vol: 0.05 }),
  stressUp: () => { tone({ f: 82, f2: 55, dur: 0.22, vol: 0.11 }); noise({ dur: 0.12, vol: 0.03, type: 'lowpass', f: 300 }); },
  stressDown: () => noise({ dur: 0.45, vol: 0.08, f: 1400, f2: 300, q: 0.6, attack: 0.08 }),
  moneyUp: () => { tone({ f: 2637, dur: 0.15, vol: 0.04 }); tone({ f: 3951, at: 0.05, dur: 0.22, vol: 0.035 }); tone({ f: 3136, at: 0.11, dur: 0.18, vol: 0.03 }); },
  moneyDown: () => { tone({ f: 1568, dur: 0.1, vol: 0.035 }); tone({ type: 'triangle', f: 196, at: 0.02, dur: 0.12, vol: 0.05 }); },
  bondUp: () => { tone({ f: 523, dur: 0.18, vol: 0.05, attack: 0.02 }); tone({ f: 784, at: 0.08, dur: 0.3, vol: 0.05, attack: 0.02 }); },
  bondDown: () => tone({ type: 'triangle', f: 392, f2: 294, dur: 0.3, vol: 0.05 }),
  checkOk: () => notes([659, 988], { type: 'triangle', step: 0.07, vol: 0.07, dur: 0.14 }),
  checkFail: () => { tone({ type: 'sawtooth', f: 220, f2: 140, dur: 0.24, vol: 0.05, filter: { type: 'lowpass', f: 1200 } }); },

  // racing
  gate: () => { [523, 1287, 2011, 3150].forEach((f, i) => tone({ type: 'square', f, dur: 0.35 / (1 + i * 0.4), vol: 0.04 / (1 + i * 0.5), filter: { type: 'bandpass', f: f, q: 4 } })); noise({ dur: 0.25, vol: 0.08, f: 900, q: 0.6 }); },
  comm: () => noise({ dur: 0.02, vol: 0.07, f: 2200, q: 1 }),
  crowd: () => noise({ dur: 0.8, vol: 0.06, f: 700, f2: 1100, q: 0.5, attack: 0.15 }),
  win: () => { notes([523, 659, 784, 1047], { step: 0.11, vol: 0.05, dur: 0.16 }); tone({ type: 'square', f: 1047, at: 0.44, dur: 0.6, vol: 0.05 }); tone({ type: 'square', f: 1319, at: 0.44, dur: 0.6, vol: 0.03 }); },
  place: () => notes([659, 784], { step: 0.12, vol: 0.045, dur: 0.18 }),
  lose: () => notes([392, 330, 262], { type: 'triangle', step: 0.16, vol: 0.06, dur: 0.3 }),

  // the quicktime event's verdict
  // The heartbeat quicktime (ui/heart.js): lub (low, longer), dub (a little higher, shorter), a soft
  // click on a hit, a dull thud on a miss, and the hush when it stops.
  heartLub: () => { tone({ f: 62, f2: 38, dur: 0.16, vol: 0.2, attack: 0.006 }); noise({ dur: 0.06, vol: 0.03, type: 'lowpass', f: 220, q: 0.7 }); },
  heartDub: () => { tone({ f: 78, f2: 48, dur: 0.11, vol: 0.15, attack: 0.005 }); noise({ dur: 0.04, vol: 0.02, type: 'lowpass', f: 260, q: 0.7 }); },
  heartHit: () => tone({ f: 660, dur: 0.05, vol: 0.025 }),
  heartMiss: () => { tone({ type: 'triangle', f: 110, f2: 70, dur: 0.18, vol: 0.06 }); noise({ dur: 0.12, vol: 0.04, f: 600, q: 0.6 }); },
  heartClean: () => bell(988, { vol: 0.045, dur: 1.0 }),
  heartStop: () => tone({ f: 46, f2: 30, dur: 0.5, vol: 0.12, attack: 0.02 }),
  qtePerfect: () => bell(1319, { vol: 0.06, dur: 0.9 }),
  qteQuiet: () => tone({ f: 880, dur: 0.12, vol: 0.05 }),
  qteLoud: () => { noise({ dur: 0.25, vol: 0.12, f: 2600, q: 0.7 }); tone({ type: 'sawtooth', f: 3000, dur: 0.2, vol: 0.02 }); },
  qtePeak: () => { noise({ dur: 0.5, vol: 0.07, type: 'highpass', f: 1800, q: 0.5 }); tone({ type: 'sine', f: 3520, dur: 0.9, vol: 0.025 }); tone({ f: 70, f2: 45, dur: 0.3, vol: 0.09 }); },

  // the path-select sashes: velvet rustle, lift, whoosh, unfurl, roll, unroll, the roll landing,
  // the cord back on its hook, the outline typing in
  rustle: () => noise({ dur: 0.2, vol: 0.05, f: 900, f2: 1700, q: 0.6, attack: 0.05 }),
  unfurl: () => { noise({ dur: 0.45, vol: 0.07, f: 300, f2: 1800, q: 0.6, attack: 0.06 }); tone({ f: 196, f2: 392, dur: 0.45, vol: 0.03, attack: 0.1 }); },
  roll: () => { for (let i = 0; i < 9; i++) noise({ at: i * 0.085, dur: 0.07, vol: 0.03 + i * 0.004, f: 700 + i * 140, q: 1.5 }); },
  unroll: () => { for (let i = 0; i < 9; i++) noise({ at: i * 0.08, dur: 0.07, vol: 0.05 - i * 0.004, f: 1800 - i * 150, q: 1.5 }); },
  lift: () => { noise({ dur: 0.24, vol: 0.05, f: 700, f2: 1500, q: 0.7, attack: 0.03 }); tone({ f: 330, f2: 440, dur: 0.22, vol: 0.02, attack: 0.04 }); },
  whoosh: () => noise({ dur: 0.4, vol: 0.075, f: 380, f2: 2600, q: 0.9, attack: 0.14 }),
  thud: () => { tone({ f: 120, f2: 68, dur: 0.17, vol: 0.12 }); noise({ dur: 0.06, vol: 0.04, type: 'lowpass', f: 500 }); },
  hook: () => { tone({ type: 'triangle', f: 1900, dur: 0.05, vol: 0.04 }); tone({ type: 'triangle', f: 2850, at: 0.015, dur: 0.07, vol: 0.025 }); },
  type: () => noise({ dur: 0.014, vol: 0.05, f: 3200, q: 1.2 }),

  // the record wall: a fingertip on a sleeve, a sleeve set down on the ledge, a sleeve pulled off
  // the wall, the disc sliding out of its sleeve and back in, the needle going down and coming up
  sleeve: () => noise({ dur: 0.11, vol: 0.03, f: 2200, f2: 1100, q: 0.9, attack: 0.02 }),
  tock: () => { tone({ type: 'triangle', f: 190, f2: 120, dur: 0.07, vol: 0.06 }); noise({ dur: 0.035, vol: 0.035, type: 'lowpass', f: 1400 }); },
  pull: () => { noise({ dur: 0.3, vol: 0.05, f: 600, f2: 1700, q: 0.7, attack: 0.04 }); tone({ type: 'triangle', f: 240, f2: 150, at: 0.02, dur: 0.08, vol: 0.03 }); },
  slideOut: () => { noise({ dur: 1.0, vol: 0.035, type: 'highpass', f: 2200, f2: 3800, q: 0.5, attack: 0.25 }); noise({ dur: 0.9, vol: 0.02, f: 700, f2: 1100, q: 0.6, attack: 0.3 }); },
  slideIn: () => { noise({ dur: 0.6, vol: 0.035, type: 'highpass', f: 3800, f2: 2000, q: 0.5, attack: 0.12 }); noise({ dur: 0.5, vol: 0.02, f: 1100, f2: 650, q: 0.6, attack: 0.1 }); },
  needle: () => {
    tone({ f: 95, f2: 48, dur: 0.14, vol: 0.07 });
    noise({ dur: 0.05, vol: 0.05, type: 'lowpass', f: 800 });
    for (let i = 0; i < 6; i++) noise({ at: 0.04 + Math.random() * 0.5, dur: 0.008, vol: 0.05 + Math.random() * 0.05, f: 2500 + Math.random() * 2500, q: 1.5 });
  },
  needleUp: () => { noise({ dur: 0.03, vol: 0.04, f: 3000, q: 1.2 }); tone({ f: 70, f2: 40, dur: 0.08, vol: 0.04 }); },
};

// ── voices: one dialogue tick per speaker ──
// type, base pitch (Hz), jitter (fraction of pitch, per tick), tick length (s), gap between ticks
// (s), volume, and an optional filter or vibrato. Anyone not listed gets a voice from her id.
export const VOICES = {
  luft: { type: 'triangle', f: 520, jit: 0.06, len: 0.045, gap: 0.062, vol: 0.06 },
  konig: { type: 'square', f: 175, jit: 0.01, len: 0.05, gap: 0.08, vol: 0.05, filter: { type: 'lowpass', f: 900 } },
  khan: { type: 'sawtooth', f: 690, jit: 0.22, len: 0.035, gap: 0.048, vol: 0.035, filter: { type: 'lowpass', f: 3200 } },
  caviar: { type: 'sine', f: 610, jit: 0.04, len: 0.05, gap: 0.075, vol: 0.05, vib: { rate: 9, depth: 14 } },
  manowar: { type: 'square', f: 430, jit: 0.16, len: 0.04, gap: 0.05, vol: 0.035, bend: 1.35 },
  flight: { type: 'square', f: 900, jit: 0.08, len: 0.025, gap: 0.045, vol: 0.075, filter: { type: 'bandpass', f: 1500, q: 2 } },
  flora: { type: 'sine', f: 400, jit: 0.03, len: 0.07, gap: 0.09, vol: 0.06 },
  venus: { type: 'sine', f: 660, jit: 0.1, len: 0.05, gap: 0.06, vol: 0.05, bend: 1.2 },
  linder: { type: 'sine', f: 150, jit: 0.0, len: 0.06, gap: 0.1, vol: 0.07 },
  director: { type: 'triangle', f: 760, jit: 0.14, len: 0.035, gap: 0.05, vol: 0.05, bend: 1.25 },
  trainer: { type: 'triangle', f: 250, jit: 0.03, len: 0.04, gap: 0.07, vol: 0.06 },
  spiesskonig: { type: 'square', f: 200, jit: 0.02, len: 0.06, gap: 0.09, vol: 0.035, filter: { type: 'lowpass', f: 700 } },
  zwischenzug: { type: 'square', f: 140, jit: 0.01, len: 0.07, gap: 0.11, vol: 0.035, filter: { type: 'lowpass', f: 600 } },
  grandmother: { type: 'triangle', f: 300, jit: 0.04, len: 0.07, gap: 0.12, vol: 0.05, vib: { rate: 6, depth: 6 } },
  grandfather: { type: 'triangle', f: 140, jit: 0.02, len: 0.08, gap: 0.13, vol: 0.06 },
  // The voice in her head: two detuned sines, wavering, under everything else.
  voice: { type: 'sine', f: 233, jit: 0.02, len: 0.11, gap: 0.12, vol: 0.035, vib: { rate: 5, depth: 9 }, detune: 24 },
  announcer: { type: 'sawtooth', f: 330, jit: 0.1, len: 0.05, gap: 0.06, vol: 0.09, filter: { type: 'bandpass', f: 1400, q: 3 } },
  itsuki: { type: 'sawtooth', f: 300, jit: 0.08, len: 0.045, gap: 0.06, vol: 0.09, filter: { type: 'bandpass', f: 1300, q: 3 } },
  yuki: { type: 'sawtooth', f: 560, jit: 0.12, len: 0.04, gap: 0.055, vol: 0.08, filter: { type: 'bandpass', f: 1800, q: 3 } },
};
const TYPES = ['sine', 'triangle', 'square'];
// A disc's own voices (world.voices), set for the game being played.
let extraVoices = {};
function voiceOf(id) {
  if (extraVoices[id]) return { ...voiceOf.base(id), ...extraVoices[id] };
  if (VOICES[id]) return VOICES[id];
  return voiceOf.base(id);
}
voiceOf.base = (id) => {
  if (VOICES[id]) return VOICES[id];
  let n = 0;
  for (const c of String(id)) n = (n * 31 + c.charCodeAt(0)) >>> 0;
  return { type: TYPES[n % 3], f: 200 + (n % 9) * 55, jit: 0.05, len: 0.045, gap: 0.065, vol: TYPES[n % 3] === 'square' ? 0.03 : 0.05 };
}

function ticks(v, n) {
  for (let i = 0; i < n; i++) {
    const f = v.f * (1 + (Math.random() * 2 - 1) * v.jit);
    const spec = { type: v.type, f, f2: v.bend ? f * v.bend : null, at: i * v.gap, dur: v.len, vol: v.vol, filter: v.filter, vib: v.vib };
    tone(spec);
    if (v.detune) tone({ ...spec, detune: v.detune, vol: v.vol * 0.7 });
  }
}

export const sfx = {
  names: Object.keys(SOUNDS),
  // Tests only: render into an OfflineAudioContext.
  _offline(c) { offline = true; ensure(c); master.gain.value = volume; lastAt.voice = 0; },
  get state() { return ctx?.state || 'none'; },
  // Called on every user gesture until the context is running.
  unlock() {
    if (!ensure()) return;
    if (ctx.state === 'suspended' && !document.hidden) ctx.resume().catch(() => {});
  },

  configure(settings) {
    volume = settings.sfx ?? 0.7;
    musicVol = settings.music ?? 0.7;
    voicesOn = settings.voices !== false;
    if (master) master.gain.setTargetAtTime(volume, ctx.currentTime, 0.05);
    if (musicBus) musicBus.gain.setTargetAtTime(musicVol * 0.8, ctx.currentTime, 0.05);
  },

  get musicVolume() { return musicVol; },

  // Where music goes. Starts the context if it hasn't been (call it from a click).
  musicOut() {
    if (!ensure()) return null;
    if (ctx.state === 'suspended' && !document.hidden) ctx.resume().catch(() => {});
    return { ctx, bus: musicBus };
  },

  // Surface noise for a record: the crackle loop, high-passed, on the music bus. Louder for the
  // first few seconds after the needle goes down, then a faint bed under the song.
  crackle() {
    if (!ensure() || musicVol <= 0) return { stop() {} };
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = crackleBuf;
    src.loop = true;
    src.playbackRate.value = 0.42;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1500;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.09, t + 0.05);
    g.gain.setTargetAtTime(0.022, t + 2.5, 1.2);
    src.connect(hp).connect(g).connect(musicBus);
    src.start(t);
    let stopped = false;
    return {
      stop(fade = 0.3) {
        if (stopped) return;
        stopped = true;
        const now = ctx.currentTime;
        g.gain.cancelScheduledValues(now);
        g.gain.setTargetAtTime(0.0001, now, fade / 3);
        src.stop(now + fade + 0.1);
      },
    };
  },

  // She can't hear: everything comes through as if from under water.
  setMuffled(on) {
    if (muffled === !!on) return;
    muffled = !!on;
    if (muffle) muffle.frequency.setTargetAtTime(muffled ? 380 : 20000, ctx.currentTime, 0.2);
    if (musicMuffle) musicMuffle.frequency.setTargetAtTime(muffled ? 380 : 20000, ctx.currentTime, 0.2);
  },

  // Effects made elsewhere (ui/khan/snd.js) go out through the same gain as these: { ctx, bus } or null.
  out() { return live() ? { ctx, bus: master } : null; },
  // hook(name) → true if it dealt with the sound itself (ui/khan/wrong.js: buttons that knock). null: off.
  hook: null,

  play(name, { gap = 30 } = {}) {
    if (!live() || !SOUNDS[name]) return;
    if (sfx.hook?.(name)) return;
    const now = performance.now();
    if (now - (lastAt[name] || 0) < gap) return;
    lastAt[name] = now;
    try { SOUNDS[name](); } catch (e) { if (window.WFS_SFX_DEBUG) throw e; /* never let a sound break the game */ }
  },

  // A disc's voices for the game being played (null for canon).
  setVoices(map) { extraVoices = map || {}; },

  // One line of ticks in a voice spec (the editor's voice preview).
  previewVoice(spec, text = 'Hello there, nice to meet you.') {
    if (!live()) return;
    try { ticks({ ...voiceOf.base('preview'), ...spec }, Math.max(3, Math.min(14, Math.round(text.length / 4)))); } catch (e) { if (window.WFS_SFX_DEBUG) throw e; }
  },

  // A line of dialogue arriving: a few ticks, more for longer lines.
  voice(id, text = '') {
    if (!live() || !voicesOn) return;
    const now = performance.now();
    if (now - (lastAt.voice || 0) < 90) return;
    lastAt.voice = now;
    const n = Math.max(2, Math.min(7, Math.round(String(text).length / 22) + 1));
    try { ticks(voiceOf(id), n); } catch (e) { if (window.WFS_SFX_DEBUG) throw e; }
  },

  // The quicktime event's static. Hiss through a band-pass whose centre climbs with the wave, plus a
  // crackle loop whose speed (so how often it pops, and how high) climbs with it too. In the dead
  // quiet gaps it all but stops, so the gaps can be heard as well as seen.
  staticStart() {
    if (!live()) return { level() {}, stop() {} };
    const t = ctx.currentTime;
    const hiss = ctx.createBufferSource();
    hiss.buffer = noiseBuf;
    hiss.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 0.9;
    bp.frequency.value = 900;
    const g1 = ctx.createGain();
    g1.gain.value = 0.0001;
    hiss.connect(bp).connect(g1).connect(master);
    const crk = ctx.createBufferSource();
    crk.buffer = crackleBuf;
    crk.loop = true;
    crk.playbackRate.value = 0.5;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1200;
    const g2 = ctx.createGain();
    g2.gain.value = 0.0001;
    crk.connect(hp).connect(g2).connect(master);
    hiss.start(t);
    crk.start(t);
    let stopped = false;
    return {
      level(lv) {
        if (stopped) return;
        const x = Math.max(0, Math.min(1, lv || 0));
        const now = ctx.currentTime;
        bp.frequency.setTargetAtTime(500 + x * x * 6000, now, 0.03);
        g1.gain.setTargetAtTime(0.004 + x * x * 0.2, now, 0.025);
        crk.playbackRate.setTargetAtTime(0.3 + x * 3.2, now, 0.04);
        g2.gain.setTargetAtTime(0.02 + x * 0.55, now, 0.03);
      },
      stop() {
        if (stopped) return;
        stopped = true;
        const now = ctx.currentTime;
        g1.gain.setTargetAtTime(0.0001, now, 0.03);
        g2.gain.setTargetAtTime(0.0001, now, 0.03);
        hiss.stop(now + 0.25);
        crk.stop(now + 0.25);
      },
    };
  },
};

// Which sound an effect line makes (engine/effects.js tags each line with a key). One or two per
// batch, the most telling first, so a scene's results don't turn into a chord.
const FX_ORDER = ['mood', 'money', 'bond', 'stress', 'stat'];
export function effectSounds(lines) {
  const by = {};
  for (const l of lines) {
    const k = l.key === 'debt' ? 'money' : l.key;
    if (!FX_ORDER.includes(k) || l.tone === 'info') continue;
    by[k] ||= l.tone;
  }
  const picked = FX_ORDER.filter((k) => by[k]).slice(0, 2);
  picked.forEach((k, i) => {
    const up = by[k] === 'up';
    const name = k === 'stress' ? (up ? 'stressDown' : 'stressUp') : `${k}${up ? 'Up' : 'Down'}`;
    setTimeout(() => sfx.play(name), i * 160);
  });
}

// Wire the interface: unlock on the first gesture, hover ticks and clicks on every button, and
// suspend while the tab is hidden. Buttons can opt out or pick their own sound with data-sfx.
export function installSfx(settings) {
  sfx.configure(settings);
  const unlock = () => sfx.unlock();
  document.addEventListener('pointerdown', unlock, true);
  document.addEventListener('keydown', unlock, true);
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend().catch(() => {});
    else ctx.resume().catch(() => {});
  });
  let hovered = null;
  document.addEventListener('pointerover', (e) => {
    const b = e.target.closest?.('.btn, [data-sfx-hover]');
    if (!b || b === hovered) return;
    hovered = b;
    if (b.disabled || b.dataset.sfx === 'none') return;
    sfx.play(b.dataset.sfxHover || 'hover', { gap: 40 });
  });
  document.addEventListener('pointerout', (e) => { if (hovered && !hovered.contains(e.relatedTarget)) hovered = null; });
  document.addEventListener('click', (e) => {
    const b = e.target.closest?.('button, [role="button"]');
    if (!b) return;
    const own = b.dataset.sfx;
    if (own === 'none') return;
    if (b.getAttribute('aria-disabled') === 'true') { sfx.play('deny'); return; }
    sfx.play(own || 'click');
  }, true);
}
