// Going to get the tape (Agnes Khan's horror, docs/khan/HORROR10.md). On the first three nights there's one at the other end of the
// corridor, and she goes and picks it up and brings it back. It's the same corridor all three times, down to the shoes. On the
// eighth night it's longer, and there are more doors on it. Nobody says so.
//
//   fetchWidget(io, { more, home }) → Promise(null)     fetchText(io, { more })     home: 'dorm' | 'kitchen'
import { h, win, clear, btn } from '../dom.js';
import { snd } from './snd.js';
import { stage } from './nights.js';
import { maze } from './maze.js';
import { mat4 } from './gl.js';
import { mesh } from './places.js';
import { hall } from './halls.js';
import { ease, bearing, dist, steps } from './view.js';

const SHORT = 9.4; const LONG = 21.5;
export function fetchWidget(io, spec) {
  const m = mesh(); m.box('black', 0, 0.014, 0, 0.19, 0.027, 0.105, { sh: 2.2 }); m.box('white', 0, 0.029, 0.006, 0.145, 0.002, 0.05, { sh: 0.95 }); for (const s of [-1, 1]) m.box('dark', s * 0.04, 0.0285, -0.03, 0.035, 0.002, 0.022, { sh: 3 });
  const segs = { way: (E) => {
    const len = spec.more ? LONG : SHORT; const s = hall(E.G, { len, end: 'wall', mouth: 'door', shoes: spec.home === 'kitchen' ? null : 'out', lit: spec.more ? [1, 0, 1, 0] : [1, 1], hand: 0.2, seed: 21, things: true }); s.ports.in.door = { k: 0, open: false, locked: true };
    const [x, z] = [0.12, -len + 0.7]; const tape = E.G.mesh(m, { m: mat4.at(x, 0, z, 0.3) }); s.items.push(tape); let got = 0; let back = false;
    return Object.assign(s, { step(E2, dt) {
      const { cam } = E2; if (got && got < 1) { got = Math.min(1, got + dt / 0.55); const k = ease(got); tape.m = mat4.at(x + (cam.x - x) * k, 1.05 * k, z + (cam.z - z) * k, 0.3); if (got >= 1) tape.on = false; }
      if (!got) { const d = dist(cam, x, z); if (d < 1.5 && Math.abs(bearing(cam, x, z)) < 0.9) E2.offer('PICK IT UP', () => { got = 0.001; E2.offer(null); snd.play('book', { v: 0.4 }); }); else E2.offer(null); return; }
      if (!back && cam.z > -1.7 && Math.abs(bearing(cam, 0, 0)) < 0.8) E2.offer('GO BACK IN', () => { back = true; E2.offer(null); snd.play('open', { v: 0.75 }); E2.end(null, 700); }); else if (!back) E2.offer(null);
    } });
  } };
  return maze(io, spec, { label: 'The corridor outside your room, at night.', start: 'way', speed: 1.75, barefoot: false, segs, begin(E) { snd.ready('floor', 'open', 'book'); steps.left = 0; E.V.nerve = null; } });
}
export function fetchText(io, spec) {
  return new Promise((resolve) => {
    const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }, h('p', spec.more ? 'There’s something on the floor at the other end of the corridor. You go down there to get it, and it takes you longer than it did the other times.' : 'There’s something on the floor at the other end of the corridor. You go down there to get it.')); const acts = h('div.actions'); let got = false;
    const b = btn('PICK IT UP', () => { if (got) { clear(io.stage); resolve(null); return; } got = true; snd.play('book', { v: 0.4 }); clear(say); say.append(h('p', spec.more ? 'There are more doors on it than there used to be. There isn’t a television in your room any more, so you take it to the A/V room.' : { door: 'You walk back with it. You left your door open, and it’s shut.', lamp: 'You walk back with it. The light outside your door has gone off.', longer: 'You walk back with it. It’s farther than it was when you came.' }[spec.odd] || 'You walk back with it.')); b.textContent = 'GO BACK IN'; }, { cls: 'pixel' }); acts.append(b); root.append(win('THE CORRIDOR', [say, acts]));
  });
}
