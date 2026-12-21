// The score: music under the game that isn't a theme. Two kinds, both on the music bus (Options →
// Music), both out of the way of the themes (ui/music.js: the record wall, the race themes, the
// ending), which always win:
//
//   a bed   — the path's `ambience(game)` → a URL or null, looped at ambienceVol (0.7 if unset) and
//             muffled above ambienceMuffle Hz if set, for as long as it keeps returning that URL. König: the war. Faded down under a
//             theme or a cue and back up after.
//   a cue   — a scene beat { cue: url }: a track that plays through once from that moment, over
//             every screen after it until it ends. A theme pauses it and it picks up where it was on
//             the next screen without one. While it plays, ui/viz.js's bars rise behind whatever
//             screen is up.
//
//   score.bind(io)   start (WebIO's constructor);   score.update()   re-read the path's ambience
//   score.cue(url)   start a cue;                   score.stop()     everything off (leaving the game)
import { makeTrack, teardown, music } from './music.js';
import { sfx } from './sfx.js';
import { barViz } from './viz.js';

const FFT = 2048;
const TICK = 200;            // ms between looks at what else is playing
const FADE = 0.35;           // the bed's volume moves this much a second (so ~2 s from full to nothing)

let io = null;
let bed = null;              // { tr, url, vol }
let cue = null;              // { tr, url, viz }
let timer = null;

const calm = () => !!(io?.settings?.calm || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
const muted = () => sfx.musicVolume <= 0;
// A theme is out (playing, or winding up to play): the score keeps out of its way.
const themeUp = () => !!music.track;

// Muffle a track, as if through a wall: a low-pass at `hz`, between the source and its gain.
// (Without WebAudio it plays as it is.)
function muffle(tr, hz) {
  if (!hz || !tr.src || !tr.gain) return;
  try {
    const lp = tr.src.context.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = hz;
    lp.Q.value = 0.5;
    tr.src.disconnect();
    tr.src.connect(lp).connect(tr.gain);
    tr.lowpass = hz;
  } catch { /* plays unmuffled */ }
}

function dropBed() { if (bed) { teardown(bed.tr); bed = null; } }
function dropCue() { if (cue) { cue.viz?.stop(); teardown(cue.tr); cue = null; } }

function tick() {
  if (!io) return;
  const hidden = document.hidden;
  // The cue: paused under a theme (or a hidden tab), on again after.
  if (cue) {
    const a = cue.tr.audio;
    if (a.ended) dropCue();
    else if (hidden || themeUp() || muted()) { if (!a.paused) a.pause(); }
    else if (a.paused) a.play().catch(() => {});
  }
  // The bed: up to its volume when nothing else is on, down (and paused at nothing) when it is.
  if (bed) {
    const a = bed.tr.audio;
    const want = hidden || muted() || themeUp() || cue ? 0 : bed.vol;
    const v = bed.tr.vol;
    const step = FADE * (TICK / 1000);
    const nv = want > v ? Math.min(want, v + step) : Math.max(want, v - step);
    if (nv !== v) bed.tr.setVol(nv);
    if (nv <= 0 && want <= 0) { if (!a.paused) a.pause(); }
    else if (a.paused) a.play().catch(() => {});
  }
}

export const score = {
  bind(newIo) {
    io = newIo;
    io.score = score;   // (for the console and tests, with the theme player)
    io.music = music;
    if (!timer) timer = setInterval(tick, TICK);
    score.update();
  },

  // Start or stop the bed to match the path's ambience now.
  update() {
    if (!io) return;
    const game = io.game;
    const url = game.path?.ambience?.(game) || null;
    if (bed?.url === url) return;
    dropBed();
    if (!url) return;
    const tr = makeTrack(url, true);
    tr.audio.preservesPitch = true;
    muffle(tr, game.path.ambienceMuffle);
    bed = { tr, url, vol: game.path.ambienceVol ?? 0.7 };
    tick();
  },

  // Play `url` once from here. A second cue replaces the first.
  cue(url) {
    if (!io || !url || muted()) return;
    dropCue();
    const tr = makeTrack(url, false, FFT);
    tr.setVol(1);
    cue = { tr, url, viz: null };
    const stage = io.stage;
    cue.viz = barViz({
      area: stage, before: stage, fft: FFT, calm, cls: 'race-viz score-viz',
      // Kept clear of every window and block of text on the stage.
      cover: () => stage.querySelectorAll('.win, .story, .titlecard, .ending, .hub > *, .race .rhead, .modal, .chess, .vote'),
      levels: (bins) => {
        if (!cue || cue.tr !== tr || tr.audio.paused || !tr.analyser) return false;
        tr.analyser.getByteFrequencyData(bins);
        return true;
      },
      sampleRate: () => tr.analyser?.context.sampleRate || 48000,
      alive: () => !!cue && cue.tr === tr,
    });
    tick();
  },

  get cueing() { return !!cue && !cue.tr.audio.paused; },
  // What's on, for tests: { bed, bedVol, bedLowpass, bedPlaying, cue, cueAt, cuePlaying }.
  get info() {
    return { bed: bed?.url || null, bedVol: bed ? +bed.tr.vol.toFixed(2) : 0, bedLowpass: bed?.tr.lowpass || 0, bedPlaying: !!bed && !bed.tr.audio.paused,
      cue: cue?.url || null, cueAt: cue ? +cue.tr.audio.currentTime.toFixed(1) : 0, cuePlaying: !!cue && !cue.tr.audio.paused };
  },

  stop() {
    dropCue();
    dropBed();
    io = null;
    clearInterval(timer);
    timer = null;
  },
};
