// The minute before bed (Agnes Khan's horror, docs/khan/HORROR7.md): her own room, every evening from the fourth
// night on. There's a bowl of milk to fill, and there's her bed. One thing in the room is different each time, and
// nothing here ever says so.
//
//   eveningWidget(io, spec) → { filled }     spec: { room, look, mirror, drops, first, empty, fill, sees, fallback }
//   eveningText(io, spec)   the same without 3D: what's different is one of the things she can look at
import { h, clear, win, btn } from '../dom.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { still } from './shimmer.js';
import { stage } from './nights.js';
import { mat4 } from './gl.js';
import { mesh } from './places.js';
import { ROOMS, inRoom, way } from './rooms.js';
import { wrap, clamp, ease, bearing, dist, supported3d, open3d } from './view.js';

// The same room, the other way around.
const FLIP = new Float32Array([-1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
export function flip(P) {
  for (const it of P.items) { const m = it.m; if (m) { let real = m; Object.defineProperty(it, 'm', { configurable: true, get: () => real && mat4.mul(FLIP, real), set: (v) => { real = v; } }); } else it.m = FLIP; }
  const x = (o) => { if (o) o.x = -o.x; }; for (const l of P.lights) x(l); for (const w of P.walls) { w.x = -w.x; w.ry = -w.ry; } for (const k of ['bedAt', 'up', 'door', 'desk', 'other', 'floorAt', 'bowl']) x(P[k]);
  P.see = Object.fromEntries(Object.entries(P.see).map(([k, [a, ...r]]) => [k, [-a, ...r]])); const [a, b, c, d] = P.bounds; P.bounds = [-b, -a, c, d]; return P;
}
// A few drops of it on the floor, on the way from the shelf to her bed.
function dropsOf(G, P) {
  const m = mesh(); const [a, b] = [P.bowl, P.up]; for (let i = 0; i < 7; i++) { const t = 0.16 + i * 0.13; const x = a.x + (b.x - a.x) * t + Math.sin(i * 5.1) * 0.05; const z = a.z + (b.z - a.z) * t + Math.cos(i * 3.7) * 0.05; m.tube('white', x, 0.015, z, 0.014 + (i % 3) * 0.006, 0.002, { seg: 9, sh: 1.3 }); }
  return G.mesh(m);
}

// She can see that she's done it.
const PLAIN = 'You fill it up.';
export function eveningWidget(io, spec) {
  const instead = () => (spec.fallback ? spec.fallback(io, spec) : Promise.resolve({ filled: false }));
  if (!supported3d()) return instead();
  return new Promise((resolve) => {
    const root = stage(io, 'k3w'); const V = open3d(spec.room === 'kitchen' ? 'The church kitchen in the evening.' : 'Your room in the evening.');
    if (!V) { resolve(instead()); return; }
    const { G } = V; const calm = still(); const P = ROOMS[spec.room](G, { gap: true, clock: true, tv: false, ...spec.look }); if (spec.drops) P.items.push(dropsOf(G, P)); if (spec.mirror) flip(P);
    const face = spec.mirror ? -1 : 1; const R = inRoom(io, root, V, P, { yaw: 0, up: true, keys: [['F', 'use']] }); const { cam, S } = R; let filled = false; let pouring = 0; let down = null; let told = 0; let near = 0;
    Object.assign(cam, { x: P.door.x + 0.12 * face, y: 1.5, z: P.door.z - 0.62, yaw: 0, pitch: -0.06 });
    P.clock?.set(9, 40 + (spec.n % 3) * 6); V.lost = () => { if (!R.over) { R.over = true; resolve(instead()); } }; drone.set('hum', 4);
    const fill = () => { if (filled || R.over) return; filled = true; pouring = performance.now(); R.offer(null); snd.play('pour', { v: 0.75 }); if (spec.fill !== PLAIN) S.say(spec.fill); };
    const lie = () => { if (down || R.over) return; R.offer(null); R.C.walk = R.C.look = false; R.C.release(); R.walk.stop(); snd.play('bare', { v: 0.35, rate: 0.8 }); down = { at: performance.now(), from: { ...cam } }; };
    V.loop((dt, now) => {
      if (pouring) { const k = calm ? 1 : clamp((now - pouring - 250) / 3200, 0, 1) ** 0.8; P.bowl.pour(k); if (k >= 1) pouring = 0; }
      if (down) {
        // Onto her back, and there's only the ceiling.
        const k = calm ? 1 : ease((now - down.at) / 1900); const f = down.from; cam.x = f.x + (P.bedAt.x - f.x) * k; cam.y = f.y + (P.bedAt.y - 0.12 - f.y) * k; cam.z = f.z + (P.bedAt.z - f.z) * k; cam.yaw = wrap(f.yaw + wrap(Math.PI - f.yaw) * k); cam.pitch = f.pitch + (0.5 - f.pitch) * k;
        for (const l of P.lights) { l.i0 ??= l.i; l.i = l.i0 * (1 - 0.55 * ease((now - down.at - 1200) / 1600)); }
        if (now - down.at > 3000) R.end(() => resolve({ filled }), 900);
      } else if (!R.over) {
        R.step(dt, now); const b = P.bowl; const db = dist(cam, b.x, b.z); const nb = db < 1.3 && Math.abs(bearing(cam, b.x, b.z)) < 0.85; const nd = dist(cam, P.bedAt.x, P.bedAt.z + 0.8) < 1.35 && Math.abs(bearing(cam, P.bedAt.x, P.bedAt.z + 0.55)) < 1.05;
        if (nb && !filled) { near += dt; if (near > 0.25 && !R.seenBowl) { R.seenBowl = true; S.say(spec.empty); } R.offer('FILL THE BOWL', fill); } else if (nd && !(nb && Math.abs(bearing(cam, b.x, b.z)) < 0.4)) R.offer('LIE DOWN', lie); else R.offer(null);
        R.look(spec.sees || {});
        if (now - told > 30000 && S.quiet > 12000) { told = now; S.say(!filled && !R.seenBowl ? `The bowl’s on the shelf, ${way(cam, b.x, b.z)}.` : `Your bed’s ${way(cam, P.bedAt.x, P.bedAt.z + 0.7)}.`); }
      }
      G.frame(R.scene, now);
    });
    snd.ready('pour'); G.warm(R.scene); if (spec.first) S.say(spec.first, { ms: 6000 }); told = performance.now();
    if (window.WFS?.test) window.WFS.walk = { cam, P, C: R.C, V, scene: R.scene, R, fill, lie, evening: true, get filled() { return filled; } };
  });
}

const WORDS = { photo: 'The photograph', letters: 'The letters', shelf: 'The shelf', drum: 'Your drum', window: 'The window', stove: 'The stove', bed: 'The other bed', boots: 'Your boots', chair: 'The chair', coat: 'The hooks', door: 'The door', wall: 'The wall', floor: 'The floor', box: 'The box', room: 'The room' };
export function eveningText(io, spec) {
  return new Promise((resolve) => {
    const root = stage(io, 'room'); const out = h('div.kh-say', { 'aria-live': 'polite' }, h('p', spec.first)); let filled = false; const say = (t) => { clear(out); out.append(h('p', t)); };
    const fill = btn('FILL THE BOWL', () => { if (filled) return; filled = true; snd.play('pour', { v: 0.7 }); fill.disabled = true; say(spec.fill); }, { cls: 'pixel' }); const lie = btn('LIE DOWN', () => { clear(io.stage); resolve({ filled }); }, { cls: 'pixel' });
    root.append(win(spec.room === 'kitchen' ? 'THE KITCHEN' : 'YOUR ROOM', [out, h('div.kh-names', btn('The bowl', () => say(filled ? spec.fill : spec.empty)), Object.entries({ ...spec.sees, ...spec.flat }).map(([k, t]) => btn(WORDS[k] || k, () => say(t)))), h('div.actions', fill, lie)]));
  });
}
