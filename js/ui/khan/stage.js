// Agnes Khan's stage tricks: what the browser does with a scene's { fx } and { widget } beats
// (engine/scenes.js), and her ambience. Everything here is undone by stopFx(io): leaving the scene,
// the career or the page never leaves the game looking wrong. (What the Psychosis ending leaves behind is
// inside later careers, in ui/khan/haunt.js.)
import { h } from '../dom.js';
import { drone } from './drone.js';
import { sfx } from '../sfx.js';
import { still } from './shimmer.js';
import { HORROR_FX, HORROR_WIDGETS, stopHorror } from './horror.js';
import { warWidget } from './war.js';

const FX = {
  // The dream: the page goes dark at the edges and the hum changes.
  dream(io, a) {
    document.body.classList.toggle('khan-dream', a.on !== false);
    drone.set(a.on === false ? bed(io) : 'dream', 2.5);
  },
  // The room she wakes in, the raid, the church: just the sound.
  hum(io, a) { drone.set(a.on === false ? null : a.bed || 'hum', a.secs ?? 4); },
  thump(io, a) { drone.thump(a.v ?? 0.5); },
  // Eejee comes in: a yellow edge along one side of the stage for a few seconds.
  eejee(io, a) {
    const el = h(`div.ee-edge.${a.side || 'right'}`, { 'aria-hidden': 'true' });
    document.getElementById('frame')?.append(el);
    setTimeout(() => el.classList.add('go'), 30);
    setTimeout(() => el.remove(), still() ? 1200 : 4200);
  },
  // A blessing or a curse lands: the edge in the goddess's color.
  glow(io, a) {
    const el = h('div.god-glow', { 'aria-hidden': 'true', style: { '--tint': a.color || '#fff' } });
    document.getElementById('frame')?.append(el);
    setTimeout(() => el.remove(), 3200);
  },
  ...HORROR_FX,
};

// These still happen when somebody's skipping: they set something up, or it's the only chance to see it.
const KEEP = new Set(['dream', 'horror', 'wrong', 'lost', 'tab', 'clip', 'paper', 'photo', 'dark']);

const WIDGETS = { war: warWidget, ...HORROR_WIDGETS };

// The hum she lives with outside of dreams: path.humBed(game) → a bed's name, or null.
function bed(io) { return io.game.path.humBed?.(io.game) || null; }
export function syncHum(io) { if (!document.body.classList.contains('khan-dream') && !document.body.classList.contains('khan-horror')) drone.set(bed(io), 5); }

export async function playFx(io, name, args = {}) {
  const f = FX[name];
  if (!f) return undefined;
  if (io.skip && args.wait !== true && !KEEP.has(name)) return undefined;
  return f(io, args);
}

export async function playWidget(io, name, spec) {
  const w = WIDGETS[name];
  if (!w) throw new Error(`Unknown widget "${name}"`);
  return w(io, spec);
}

export function stopFx(io, scope = 'all') {
  document.body.classList.remove('khan-dream');
  document.querySelectorAll('.ee-edge, .god-glow').forEach((x) => x.remove());
  if (scope === 'scene') { syncHum(io); return; }
  drone.set(null, 1.5);
  stopHorror(io);
}
export { sfx };
