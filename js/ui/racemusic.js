// Race music: a theme over the race, and a bar visualizer behind it.
//
// The theme is the one belonging to the highest world-ranked runner in the field who has one (the
// themes are the records' songs, content/records.js). Never the player's own character's: hers plays
// at the end of the run, on the ending screen. A race with a `theme` (a cast id) always plays that
// character's song, whether she runs or not, unless the player is her (canon: the Königsstätten
// Krönungsrennen plays König's). It fades in when the race screen opens and
// fades out as the result comes up (or a scene breaks in, or the game is left).
//
// The visualizer behind it is ui/viz.js's (bars rising from the bottom, kept clear of the windows).
// Off in calm mode.
import { music } from './music.js';
import { barViz } from './viz.js';
import { sfx } from './sfx.js';
import { standings } from '../engine/world.js';

const FFT = 2048;

let owner = null;             // the race screen whose music is playing

// The song for this race, or null.
export function raceTheme(game, race, paddock) {
  const song = {};
  for (const r of Object.values(game.content.records || {})) if (r.cast && r.song) song[r.cast] = r.song;
  const me = game.state.speaker || game.path.speaker;
  if (race.theme && me !== race.theme) return song[race.theme] || null;
  const runners = paddock.filter((p) => !p.isPlayer && p.cast && p.id !== me && song[p.id]);
  if (!runners.length) return null;
  const rank = {};
  for (const row of standings(game, 'world')) rank[row.id] = row.rank;
  runners.sort((a, b) => (rank[a.id] ?? Infinity) - (rank[b.id] ?? Infinity));
  return song[runners[0].id];
}

// Start the music for a race screen whose root is `root` (already on the stage). Returns { end(secs) }.
export function startRaceMusic(io, race, paddock, root) {
  const game = io.game;
  const url = raceTheme(game, race, paddock);
  const ctl = { ended: false, end() {} };
  if (!url || sfx.musicVolume <= 0) return ctl;
  owner = ctl;
  music.play(url, { from: 1, windUp: 0, fade: 2.5, crackle: false, restart: true, fft: FFT });
  ctl.end = (secs = 2) => {
    if (ctl.ended) return;
    ctl.ended = true;
    if (owner !== ctl) return;
    owner = null;
    if (music.track === url) music.fadeOut(secs);
  };

  const calm = () => !!(io.settings.calm || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  barViz({
    area: root.parentElement, before: root, cover: () => root.querySelectorAll('.win, .rhead'),
    levels: (bins) => music.track === url && music.levels(bins), sampleRate: () => music.sampleRate,
    fft: FFT, calm, alive: () => { if (root.isConnected) return true; ctl.end(); return false; },
  });
  return ctl;
}
