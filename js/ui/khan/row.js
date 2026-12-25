// The thirteenth night, on the way home (Agnes Khan's horror, docs/khan/HORROR10.md). Her house is the last one in the row, and the
// row's longer than it was the night before.
//
//   rowWidget(io, spec) → Promise(null)      rowText(io) → the same thing without the 3D
//
// It's one piece of road that joins onto itself (places.js row), so whichever way she goes she's going along it, and there isn't a way
// back. Her footprints stay where she's left them, and after a while they're in front of her. Nothing else happens. It lets go
// of her once she's walked far enough, whichever way that was, and at the most it's a minute and a half.
import { h, win, clear, btn } from '../dom.js';
import { snd } from './snd.js';
import { stage } from './nights.js';
import { supported3d } from './gl.js';
import { row, ROW } from './places.js';
import { still } from './shimmer.js';
import { open3d, sayer, controls, coarse, keysLine, fullscreen, feet, gentle } from './view.js';

const LAST = 'It’s the last house in the row.';

export function rowWidget(io, spec) {
  const instead = () => (spec.fallback ? spec.fallback(io, spec) : Promise.resolve(null)); if (!supported3d()) return instead();
  return new Promise((resolve) => {
    const root = stage(io, 'k3w'); const V = open3d('A row of houses that have burned down, at night, in the snow.'); if (!V) { resolve(instead()); return; }
    const { G } = V; const P = row(G); const calm = still(); const cam = { x: 0.2, y: 1.5, z: -2, yaw: 0, pitch: -0.04, roll: 0, fov: 1.12 }; const S = sayer(); const C = controls(V, cam, {});
    const keys = keysLine(coarse() ? [['', 'Drag to look around']] : [['W A S D', 'walk'], ['mouse', 'look'], ['shift', 'faster']]); root.append(V.box, S.el, keys, h('div.k3-btns', fullscreen(V)), C.pad); setTimeout(() => keys.classList.add('gone'), 9000);
    const wind = snd.loop('wind', { v: 0.13 }); snd.ready('snow'); V.onEnd(() => wind.stop(0.5)); let over = false; V.lost = () => { if (!over) { over = true; resolve(instead()); } };
    const bare = G.prints(700, 'bare'); const scene = { items: [...P.items, bare], lights: [], env: P.env, cam, hand: { x: 0, y: 1, z: 0, i: 1.4 } }; for (const i of [-1, 1]) scene.items.push(Object.assign(Object.create(bare), { m: at(i * ROW) })); G.warm(scene);
    const walk = feet(cam, { walls: P.walls, bounds: P.bounds, ground: P.ground }, { speed: 1.95, sound: 'snow' }); const need = gentle() ? ROW * 1.3 : ROW * (2.1 + Math.random() * 1.1); let far = 0; let t = 0; let stride = 0; let foot = 0; let lamp = 1; let out = 0; let px = cam.x; let pz = cam.z;
    V.loop((dt, now) => {
      t += dt; const went = walk(C, dt); far += went; stride += went;
      if (stride > 0.62) { stride = 0; foot ^= 1; const s = foot ? 1 : -1; const yaw = Math.atan2(cam.x - px, -(cam.z - pz)); const x = cam.x + Math.cos(yaw) * 0.12 * s; const z = cam.z + Math.sin(yaw) * 0.12 * s; bare.add(x, P.ground(x, z) + 0.03, z, yaw, 0.15, 0.33, s < 0); px = cam.x; pz = cam.z; }
      // She's back at the other end of it, and nothing about it's changed except for what she's left there.
      if (cam.z < -ROW) { cam.z += ROW; pz += ROW; } else if (cam.z > 0) { cam.z -= ROW; pz -= ROW; }
      // Eejee's light goes out, and when it comes on again there's her house (walk.js).
      if (!out && (far > need || t > 95)) { out = 0.001; C.walk = false; walk.stop(); } if (out) { out += dt; lamp = Math.max(0, 1 - out * 5); if (out > 0.9 && !over) { over = true; V.close(); clear(io.stage); resolve(null); return; } if (out > 0.35) root.classList.add('k3-black', 'k3-now'); }
      Object.assign(scene.hand, { x: cam.x - Math.cos(cam.yaw) * 0.52 + Math.sin(cam.yaw) * 0.15, y: cam.y - 0.42, z: cam.z - Math.sin(cam.yaw) * 0.52 - Math.cos(cam.yaw) * 0.15, i: (1.42 + (calm ? 0 : 0.08 * Math.sin(now * 0.0017) + 0.05 * Math.sin(now * 0.0071))) * lamp });
      G.frame(scene, now);
    });
    S.say(LAST, { ms: 6000 }); if (window.WFS?.test) window.WFS.walk = { cam, C, V, scene, S, get far() { return far; }, need, skip() { far = need; } };
  });
}
const at = (z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, z, 1]);

export function rowText(io) {
  return new Promise((resolve) => {
    const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); root.append(win('THE ROAD', [say, acts])); let n = 0; const wind = snd.loop('wind', { v: 0.13 });
    const L = [LAST, 'You go past a truck tire, and a shoe, and a bed frame.', 'You go past a truck tire, and a shoe, and a bed frame. There are footprints in the snow in front of you, and whoever it was hadn’t got any boots on.', 'You turn around and go back the other way. There’s the bed frame, and the shoe, and the tire.', 'Eejee’s light goes out, and then it comes on again.'];
    const b = btn('KEEP WALKING', () => { n += 1; snd.play('snow', { v: 0.8 }); if (n >= L.length) { wind.stop(0.3); clear(io.stage); resolve(null); return; } clear(say); say.append(h('p', L[n])); }, { cls: 'pixel' }); say.append(h('p', L[0])); acts.append(b);
  });
}
