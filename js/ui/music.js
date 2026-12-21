// Music: one track at a time, played like a record. A track winds up to speed when it starts and
// winds down when it stops, pitch and all (playbackRate with preservesPitch off), with a little
// vinyl crackle under it. Goes out through sfx's music bus (Options → Music). Pauses while the tab
// is hidden.
//
//   music.prime(url)            from inside a click: lets the track play later on strict browsers
//   music.play(url, opts)       wind up and fade in (from the start with restart: true)
//   music.windDown(secs)        slow to a stop and pause; play() picks it up again
//   music.fadeOut(secs)         fade, then drop the track
import { sfx } from './sfx.js';

let cur = null;      // the track that's playing, or paused
let primed = null;   // a track readied by prime() that hasn't started yet
let pausedByHide = false;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

// Ramp a value from `from` to `to` over `secs` on animation frames. Resolves when done, or when a
// newer ramp on the same key takes over.
function ramp(track, key, from, to, secs, set, ease = easeInOut) {
  const id = (track.ramps[key] = (track.ramps[key] || 0) + 1);
  return new Promise((done) => {
    if (secs <= 0.01) { set(to); done(); return; }
    const t0 = performance.now();
    const step = () => {
      if (track.ramps[key] !== id) { done(); return; }
      const t = clamp((performance.now() - t0) / (secs * 1000), 0, 1);
      set(from + (to - from) * ease(t));
      if (t < 1) requestAnimationFrame(step);
      else done();
    };
    requestAnimationFrame(step);
    // Frames stop in a hidden tab; don't leave the caller waiting.
    setTimeout(() => { if (track.ramps[key] === id) { set(to); track.ramps[key]++; done(); } }, secs * 1000 + 500);
  });
}

export function makeTrack(url, loop, fft = 256) {
  const audio = new Audio();
  audio.preload = 'auto';
  audio.loop = loop;
  audio.src = url;
  // Let the pitch follow the speed, like a turntable.
  audio.preservesPitch = false;
  audio.mozPreservesPitch = false;
  audio.webkitPreservesPitch = false;
  const tr = { url, audio, gain: null, analyser: null, src: null, vol: 0, rate: 1, crackle: null, stopped: false, started: false, gen: 0, ramps: {} };
  const out = sfx.musicOut();
  if (out) {
    try {
      tr.src = out.ctx.createMediaElementSource(audio);
      tr.gain = out.ctx.createGain();
      tr.gain.gain.value = 0;
      tr.analyser = out.ctx.createAnalyser();
      tr.analyser.fftSize = fft;
      tr.analyser.smoothingTimeConstant = 0.72;
      tr.src.connect(tr.gain).connect(tr.analyser).connect(out.bus);
    } catch { tr.gain = null; tr.analyser = null; }
  }
  tr.setVol = (v) => {
    tr.vol = v;
    if (tr.gain) tr.gain.gain.value = v;
    else audio.volume = clamp(v * sfx.musicVolume, 0, 1);
  };
  tr.setRate = (r) => {
    if (Math.abs(r - tr.rate) < 0.004 && r !== 1) return;
    tr.rate = r;
    try { audio.playbackRate = r; } catch { /* out of range on this browser */ }
  };
  tr.setVol(0);
  return tr;
}

export function teardown(tr) {
  if (!tr || tr.stopped) return;
  tr.stopped = true;
  tr.crackle?.stop(0.2);
  tr.ramps = { vol: -1, rate: -1 };
  try { tr.audio.pause(); } catch { /* already gone */ }
  try { tr.src?.disconnect(); tr.gain?.disconnect(); tr.analyser?.disconnect(); } catch { /* fine */ }
  tr.audio.removeAttribute('src');
  try { tr.audio.load(); } catch { /* fine */ }
}

export const music = {
  get playing() { return !!cur && !cur.stopped && !cur.audio.paused; },
  get track() { return cur && !cur.stopped ? cur.url : null; },
  get sampleRate() { return cur?.analyser?.context.sampleRate || 48000; },
  get time() { return cur && !cur.stopped ? { at: cur.audio.currentTime || 0, of: cur.audio.duration || 0 } : null; },

  // Ready a track inside a click without playing it (silent, then paused at once), so the browser
  // counts the later play() as the user's. Leaves whatever is playing alone.
  prime(url, { loop = true } = {}) {
    if ((cur && !cur.stopped && cur.url === url) || primed?.url === url) return;
    teardown(primed);
    const tr = (primed = makeTrack(url, loop));
    const p = tr.audio.play();
    if (p?.then) p.then(() => { if (!tr.started) { tr.audio.pause(); tr.audio.currentTime = 0; } }).catch(() => {});
  },

  // Wind up from `from` × speed over `windUp` seconds and fade in over `fade`. A paused track
  // carries on from where it stopped unless `restart`.
  // `fft` sets the analyser's size (more for a big visualizer; the vinyl meter's 256 is the default).
  async play(url, { windUp = 1.3, from = 0.6, fade = 1.1, loop = true, crackle = true, restart = false, fft = null } = {}) {
    let tr = cur && !cur.stopped && cur.url === url ? cur : primed?.url === url ? primed : null;
    if (!tr) tr = makeTrack(url, loop, fft || 256);
    else if (fft && tr.analyser) tr.analyser.fftSize = fft;
    if (cur && cur !== tr) teardown(cur);
    if (primed === tr) primed = null;
    cur = tr;
    tr.started = true;
    const gen = ++tr.gen;
    if (restart) { try { tr.audio.currentTime = 0; } catch { /* not loaded yet: it starts at 0 anyway */ } }
    tr.setRate(from);
    try { await tr.audio.play(); } catch { return false; }
    if (tr !== cur || tr.stopped || tr.gen !== gen) return false;
    if (crackle) { tr.crackle?.stop(0.1); tr.crackle = sfx.crackle(); }
    ramp(tr, 'rate', from, 1, windUp, tr.setRate, (t) => 1 - (1 - t) ** 2);
    ramp(tr, 'vol', tr.vol, 1, fade, tr.setVol);
    return true;
  },

  // Slow to a stop like a turntable switched off: speed and pitch drop as it fades, then it pauses.
  async windDown(secs = 0.9) {
    const tr = cur;
    if (!tr || tr.stopped) return;
    const gen = tr.gen;
    tr.crackle?.stop(secs * 0.8);
    tr.crackle = null;
    await Promise.all([
      ramp(tr, 'rate', tr.rate, 0.3, secs, tr.setRate, (t) => t * t),
      ramp(tr, 'vol', tr.vol, 0, secs, tr.setVol, (t) => t ** 1.6),
    ]);
    if (tr === cur && tr.gen === gen) tr.audio.pause();
  },

  // A plain fade (leaving the screen), then the track is dropped.
  async fadeOut(secs = 1) {
    teardown(primed);
    primed = null;
    const tr = cur;
    if (!tr || tr.stopped) return;
    const gen = ++tr.gen;
    tr.crackle?.stop(secs);
    tr.crackle = null;
    await ramp(tr, 'vol', tr.vol, 0, secs, tr.setVol, (t) => t);
    if (tr.gen !== gen) return;   // played again while it faded: leave it be
    teardown(tr);
    if (cur === tr) cur = null;
  },

  stop() { teardown(primed); teardown(cur); primed = null; cur = null; },

  // Frequency levels (0–255) into `arr`, for a meter. False if there's nothing to read.
  levels(arr) {
    if (!cur?.analyser || cur.stopped) return false;
    cur.analyser.getByteFrequencyData(arr);
    return true;
  },
};

document.addEventListener('visibilitychange', () => {
  if (!cur || cur.stopped) return;
  if (document.hidden && !cur.audio.paused) { pausedByHide = true; cur.audio.pause(); }
  else if (!document.hidden && pausedByHide) { pausedByHide = false; cur.audio.play().catch(() => {}); }
});
