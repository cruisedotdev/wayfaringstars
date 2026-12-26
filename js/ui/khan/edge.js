// What's behind her in the church on night 14 (Agnes Khan's horror; docs/khan/HORROR16.md). It's the only place in the village where something happens all of a sudden.
//
//   edge({ G, scene, cam, her, box, side, spin, dist, burn, calm }) → { at(t, now) → is it over, stop() }
//     side: which way she's turning, 1 is to the right. spin: how fast, in radians a second. dist: how far away there's room for somebody.
//     burn(yes): all of the coats are burning. calm: no shaking and nothing that rushes by (reduced motion)
//   tear(cv, side) → { el, at(u) }     a picture of cv that's pulled off to that side, 0 to 1. For the version without WebGL, too (left_night.js)
//
// She's turning around, and somebody's at the very edge of the picture, on the side that she's turning toward. However fast she turns, that's as far in as they
// get, and they never come any closer. That's a third of a second, without a sound (SEEN). Then the church is what it was in 1991, all of it at once, and there's the scream. At TORN the
// picture hangs, and it's pulled off to that side, one strip at a time, into the place where they're standing, and there's nothing behind it (GONE).
// It goes from dark to light once and from light to dark once, so it's never more than one flash.
import { h } from '../dom.js';
import { dice } from './shape.js';
import { clamp } from './view.js';

export const SEEN = 0.34; export const TORN = 0.96; export const GONE = 1.9;
const half = (cam, cv) => Math.atan(Math.tan(cam.fov / 2) * cv.width / Math.max(1, cv.height));

export function tear(cv, side = 1) {
  const W = cv.width; const H = cv.height; const el = h('canvas.k3-hung.left-torn', { 'aria-hidden': 'true' }); el.width = W; el.height = H; const g = el.getContext('2d'); g.drawImage(cv, 0, 0); const src = new Uint32Array(g.getImageData(0, 0, W, H).data.buffer); const img = g.createImageData(W, H); const out = new Uint32Array(img.data.buffer);
  // Each strip has its own moment and its own speed.
  const rows = new Float32Array(H * 2); for (let y = 0, i = 0; y < H; i++) { const n = 1 + Math.floor(dice(i, 1) ** 2.4 * H * 0.05); for (let k = 0; k < n && y < H; k++, y++) rows.set([dice(i, 2) * 0.42, 0.7 + dice(i, 3) * 1.5], y * 2); }
  return { el, at(u) {
    for (let y = 0; y < H; y++) { const q = clamp((u - rows[y * 2]) * rows[y * 2 + 1] / 0.62, 0, 1.4) ** 2.1; const b = Math.max(0.05, 1 - 0.86 * Math.min(1, q)) / W; const l = y * W; for (let i = 0; i < W; i++) { const e = Math.floor((q * 1.15 + b * i) * W); out[l + (side > 0 ? W - 1 - i : i)] = e >= W ? 0xff000000 : src[l + (side > 0 ? W - 1 - e : e)]; } }
    g.putImageData(img, 0, 0);
  } };
}

export function edge({ G, scene, cam, her, box, cv = G.canvas, side = 1, spin = 2, dist = 2.1, burn = null, calm = false }) {
  const from = { ...cam }; const v0 = calm ? 0 : side * clamp(Math.abs(spin), 1.3, 4.2); const { lights } = scene; let T = null; let lit = false; scene.cam = cam; scene.items = [...scene.items.filter((i) => i !== her), her];
  // As far in as she gets: a bit more than half of her is in the picture.
  const stand = () => { const y = cam.yaw + side * (half(cam, cv) - 0.12 * her.w / dist); her.on = true; her.face = [cam.x + Math.sin(y) * dist, from.y - 1.52, cam.z - Math.cos(y) * dist]; };
  const hang = () => { T = tear(cv, side); box.append(T.el); };
  const blaze = () => { lit = true; const more = burn?.(true) || []; scene.items = [...scene.items, ...more.filter((i) => !scene.items.includes(i))]; scene.lights = [...(more.lights || []), ...lights.slice(more.lights?.length || 0)]; };
  return {
    at(t, now) {
      const u = t - SEEN; if (u < 0) { cam.yaw = from.yaw + v0 * t * (1 - 0.35 * t / SEEN); stand(); G.frame(scene, now); return false; }
      // The whole picture's knocked sideways when it starts.
      if (t < TORN) { if (!lit) blaze(); else if (calm) return false; if (!calm) { cam.roll = side * 0.16 * (1 - Math.exp(-u * 30)) * (0.45 + 0.55 * Math.exp(-u * 3)); cam.pitch = from.pitch + 0.1 * Math.exp(-u * 5) * Math.cos(u * 17); } stand(); const { ink } = G.fx; G.fx.ink = 0.15; G.frame(scene, now); G.fx.ink = ink; return false; } // (nothing has a line drawn around it while it's burning)
      if (calm) return t >= TORN + 0.3; if (!T) hang(); T.at((t - TORN) / (GONE - TORN)); return t >= GONE;
    },
    stop() { T?.el.remove(); her.on = false; if (lit) burn?.(false); scene.lights = lights; cam.roll = 0; cam.pitch = from.pitch; },
  };
}
