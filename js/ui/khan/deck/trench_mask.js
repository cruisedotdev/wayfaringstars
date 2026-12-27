// The inside of the gas mask, and what it looks like when she pulls it on (Agnes Khan's horror; docs/khan/HORROR18.md §9).
//
//   mask(root, V) → { set({ k, wet }) or set(null), off(), step(dt, cam, calm), slit(k) }
//     k: how far it's on. Up to 0.6 it comes up from below, then it goes dark, and at 1 the straps are over her head and she can see again     wet: how fogged up the glass is
//     off(): she takes it off, and that takes most of a second     step: every frame     slit: what she sees through the periscope
//
// It's worked out once, as a gray picture with light on it, and turned into dots in the same places as the ones in the picture behind it (gl.js, bay), so that the two of them look like one thing. What's behind the
// glass isn't touched. There's just a dot over it wherever there's a scratch, a reflection or some fog.
import { h } from '../../dom.js';
import { ease, clamp, wrap } from '../view.js';
import { h2, dicer, st } from './tank_kit.js';

const mix = (a, b, t) => a + (b - a) * t; const smooth = (t) => t * t * (3 - 2 * t);
const nz = (x, y, s) => { const i = Math.floor(x); const j = Math.floor(y); const a = smooth(x - i); const b = smooth(y - j); return mix(mix(h2(i, j, s), h2(i + 1, j, s), a), mix(h2(i, j + 1, s), h2(i + 1, j + 1, s), a), b); };
// The same dots as gl.js.
const b2 = (x, y) => { const v = (Math.floor(x) & 1) / 2 + (Math.floor(y) & 1) * 0.75; return v - Math.floor(v); };
const BAY = new Uint8Array(64); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) BAY[y * 8 + x] = Math.round((b2(x / 4, y / 4) * 0.0625 + b2(x / 2, y / 2) * 0.25 + b2(x, y) + 0.008) * 255);

// Where everything is, for a picture that's W by H dots. r: how big a window is, c: how far they are from the middle (both in windows), cx: she's closer to the left one on a phone that's held upright.
const layout = (W, H) => { const tall = W < H * 1.05; const r = tall ? W * 0.45 : Math.min(W * 0.215, H * 0.37); const c = tall ? 1.16 : 1.22; const cx = tall ? c * r * 0.96 : 0; return { W, H, r, c, cx, cy: -H * 0.025, a: Math.max(2.72, (W / 2 + Math.abs(cx)) / r * 1.17), b: Math.max(1.74, H / 2 / r * 1.19), foot: H / 2 / r + (tall ? -0.15 : 0.1) }; };

// The picture itself: G how light it is, K 0 rubber and metal, 1 glass, 2 past the edge of it. On the glass, G is what's over it, D how much it's in the way, F how soon it fogs up.
function paint(L) {
  const { r, c, a, b } = L; const w = Math.ceil(a * r * 2) + 6; const hh = Math.ceil(b * r * 2) + 6; const n = w * hh; const Z = new Float32Array(n); const M = new Uint8Array(n); const G = new Uint8Array(n); const K = new Uint8Array(n); const D = new Uint8Array(n); const F = new Uint8Array(n); const [x0, y0] = [w / 2, hh / 2];
  const screws = []; for (const e of [-1, 1]) for (let i = 0; i < 6; i++) { const t = i / 6 * Math.PI * 2 + 0.35 * e; screws.push([e * c + Math.cos(t) * 1.045, Math.sin(t) * 1.045, t * 2.7]); }
  // How far it stands out, first. The windows are in a metal ring, that's in a collar, and the rubber hangs in folds around that.
  for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) {
    const o = j * w + i; const u = (i - x0) / r; const v = (j - y0) / r; const q = (Math.abs(u) / a) ** 6 + (Math.abs(v) / b) ** 6; if (q > 1) { K[o] = 2; continue; }
    const e = u < 0 ? -1 : 1; const du = u - e * c; const d = Math.hypot(du, v); if (d < 0.94) { K[o] = 1; continue; } const t = Math.atan2(v, du); let z = 0;
    if (d < 1.145) { M[o] = 1; z = 0.2 * Math.min(1, (d - 0.93) / 0.045, (1.15 - d) / 0.03); for (const [sx, sy, sa] of screws) { const [p, k] = [u - sx, v - sy]; const f = Math.hypot(p, k); if (f < 0.056) { M[o] = 3; z = 0.21 + 0.035 * Math.sqrt(1 - (f / 0.056) ** 2); if (Math.abs(p * Math.sin(sa) - k * Math.cos(sa)) < 0.0125) M[o] = 2; } else if (f < 0.072) M[o] = 2; } Z[o] = z; continue; }
    // The collar, and then the folds: out from the windows at the sides, across the forehead, and down over the nose.
    const far = ease((d - 1.31) / 0.22); z = 0.13 * Math.sqrt(Math.max(0, 1 - ((d - 1.235) / 0.085) ** 2)); const w1 = nz(u * 2.1 + 9, v * 2.1, 3); const side = e * du;
    const fold = (x, k) => { const s = Math.sin(x); return (1 - Math.abs(s)) ** k; };
    z += far * 0.19 * fold(t * 6.5 + 2.4 * w1 + e * 0.6, 1.7) * ease(0.35 + side * 1.1); const brow = ease((-v - 0.72) / 0.5); z += brow * far * 0.17 * fold(v * 7.5 + 1.5 * u * u * 0.32 + 2.6 * nz(u * 1.2, v * 0.8, 5), 1.5);
    z += 0.2 * Math.exp(-((u / 0.15) ** 2)) * ease((0.95 - Math.abs(v + 0.12)) / 0.4) + 0.05 * Math.exp(-((u / 0.05) ** 2)) * ease((0.7 - Math.abs(v + 0.1)) / 0.3); z += 0.05 * (nz(u * 3.3, v * 3.3, 7) - 0.5) + 0.012 * (nz(u * 14, v * 14, 8) - 0.5);
    // A seam down the forehead, where the two halves have been stuck together, and a strip of tape that's been sewn on all around.
    if (v < -0.55) { const s = Math.abs(u + 0.012 * Math.sin(v * 9)); if (s < 0.045) z += 0.03 * (1 - s / 0.045); if (s < 0.009) z -= 0.05; }
    const E = Math.hypot(u / (a * 0.93), v / (b * 0.86)); const tape = Math.abs(E - 1) * b; if (tape < 0.062) { z += 0.028; const at = Math.atan2(v / b, u / a) * 58; if (Math.abs(tape - 0.045) < 0.0085 && at - Math.floor(at) < 0.62) z += 0.03; }
    // The thing that she's breathing through. There's a plate in it with holes, and most of it's down out of sight.
    const [p, k] = [u, v - L.foot]; const f = Math.hypot(p, k); if (f < 0.72) { if (f > 0.585) z = Math.max(z, 0.16 * Math.sqrt(Math.max(0, 1 - ((f - 0.65) / 0.075) ** 2))); else if (f > 0.5) { M[o] = 1; z = 0.2 + 0.05 * Math.sqrt(Math.max(0, 1 - ((f - 0.543) / 0.043) ** 2)); } else { M[o] = 4; z = 0.09 + 0.012 * Math.cos(f * 26); const g = 0.112; const row = Math.round(k / (g * 0.866)); const col = Math.round(p / g - (row & 1) * 0.5) + (row & 1) * 0.5; if (Math.hypot(p - col * g, k - row * g * 0.866) < 0.036) M[o] = 2; } }
    // Its own edge, rolled over.
    if (q > 0.86) z += 0.09 * Math.sqrt(Math.max(0, 1 - ((q - 0.93) / 0.07) ** 2)); Z[o] = z;
  }
  // The light comes in through the two windows, so whatever's near them and turned to them gets most of it.
  for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) {
    const o = j * w + i; if (K[o]) continue; if (M[o] === 2) { G[o] = 2; continue; } const u = (i - x0) / r; const v = (j - y0) / r; const e = u < 0 ? -1 : 1; const zx = (Z[K[o + 1] ? o : o + 1] - Z[K[o - 1] ? o : o - 1]) * r * 0.5; const zy = (Z[K[o + w] ? o : o + w] - Z[K[o - w] ? o : o - w]) * r * 0.5; const N = 1 / Math.hypot(zx, zy, 1); let s = 0; let hot = 0;
    for (const k of [-1, 1]) { const [lx, ly] = [k * c - u, -0.1 - v]; const d = Math.hypot(lx, ly); const g = 1 / (1 + Math.max(0, d - 0.98) ** 2 * 2.4); const l = 1 / Math.hypot(lx, ly, 0.42 * d); const f = (-zx * lx - zy * ly + 0.42 * d) * l * N; if (f > 0) { s += f * g; hot += f ** (M[o] ? 9 : 14) * g; } } const sky = Math.max(0, (-zy * -0.75 + 0.5) * N * 1.1) ** 2 * (1 - 0.5 * Math.min(1, Math.abs(v) / b)); const tm = Math.atan2(v, u - e * c);
    const d = Math.hypot(u - e * c, v); const nook = M[o] ? 1 : 1 - 0.85 * Math.exp(-(d - 1.145) / 0.022); const wear = nz(u * 26, v * 26, 11); let q = M[o] === 3 ? 0.3 + 0.8 * s : M[o] === 4 ? 0.2 + 0.4 * s - 0.1 * v / b : M[o] ? 0.07 + 0.34 * s + 0.7 * hot + 0.3 * Math.abs(Math.cos(tm * 1.5 + 0.9)) ** 14 + 0.12 * (nz(d * 90, tm * 2, 15) - 0.5) : (0.8 * s ** 1.9 + 0.13 * sky) * (0.66 + 0.62 * nz(u * 6, v * 5, 13)) + 0.42 * hot ** 1.5; if (!M[o] && wear > 0.8) q += (wear - 0.8) * 0.5; if (M[o] && nz(u * 11, v * 11, 14) > 0.66) q *= 0.62; if (M[o] && d < 0.952) q = 0; G[o] = clamp(q * nook, 0, 0.95) * 255;
  }
  // The glass. Scratches, what's been wiped across it with a sleeve, a curved strip of light at the top of each one, and mud along the bottom.
  const cv = document.createElement('canvas'); cv.width = w; cv.height = hh; const g = cv.getContext('2d', { willReadFrequently: true }); const rnd = dicer(77); g.fillStyle = '#000'; g.fillRect(0, 0, w, hh); g.lineCap = 'round';
  for (const e of [-1, 1]) for (let i = 0; i < 34; i++) { const t = rnd() * 6.3; const f = Math.sqrt(rnd()) * 0.9; const [p, k] = [x0 + (e * c + Math.cos(t) * f) * r, y0 + Math.sin(t) * f * r]; const l = r * (0.06 + 0.42 * rnd() ** 3); const dir = e * 0.5 + (rnd() - 0.5) * (i % 3 ? 0.7 : 3); g.strokeStyle = `rgba(255,255,255,${0.45 + 0.55 * rnd()})`; g.lineWidth = i % 9 ? 1 : 2; g.beginPath(); g.moveTo(p, k); g.quadraticCurveTo(p + Math.cos(dir) * l * 0.5 + (rnd() - 0.5) * l * 0.3, k + Math.sin(dir) * l * 0.5, p + Math.cos(dir) * l, k + Math.sin(dir) * l); g.stroke(); }
  const S = g.getImageData(0, 0, w, hh).data; g.fillRect(0, 0, w, hh); g.fillStyle = '#fff'; for (const e of [-1, 1]) for (let i = 0; i < 46; i++) { const t = Math.PI / 2 + (rnd() + rnd() + rnd() - 1.5) * 1.9; const f = 0.95 - 0.3 * rnd() ** 2.2; g.beginPath(); g.ellipse(x0 + (e * c + Math.cos(t) * f) * r, y0 + Math.sin(t) * f * r, 0.8 + rnd() ** 3 * r * 0.035, 0.8 + rnd() ** 3 * r * 0.025, rnd() * 3, 0, 7); g.fill(); } const Q = g.getImageData(0, 0, w, hh).data;
  for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) {
    const o = j * w + i; if (K[o] !== 1) continue; const u = (i - x0) / r; const v = (j - y0) / r; const e = u < 0 ? -1 : 1; const p = u - e * c; const d = Math.hypot(p, v); const t = Math.atan2(v, p);
    const arc = (at, wide, d0, d1) => { const x = Math.abs(wrap(t - at)) / wide; return x < 1 ? Math.min(1, (1 - x) * 3) * st(d0, d0 + 0.02, d) * (1 - st(d1 - 0.03, d1, d)) : 0; }; const smear = nz(u * 2.4 + v * 5, v * 9 - u * 7, 21) * nz(u * 3, v * 3, 22); let s = S[o * 4] / 255 * 0.85;
    s = Math.max(s, 0.66 * arc(-2.2, 0.62, 0.76, 0.86) * (0.55 + 0.45 * nz(u * 9, v * 9, 23)), 0.4 * arc(-2.05, 0.4, 0.685, 0.735), 0.34 * arc(0.75, 0.42, 0.83, 0.88), st(0.3, 0.55, smear) * 0.16); if (d > 0.915) s = 0.45 * ease(0.5 - v * 0.5);
    G[o] = clamp(s, 0, 1) * 255; D[o] = Q[o * 4] > 90 ? 255 : clamp(0.04 + 0.86 * st(0.66, 0.93, d) ** 1.5, 0, 1) * 235; const run = nz(u * 13, 1, 24) > 0.8 && nz(u * 13, v * 1.2, 25) > 0.5 ? 0.3 : 0; F[o] = clamp(0.5 * d * d + 0.36 * nz(u * 3.1, v * 3.1, 26) + 0.1 * nz(u * 13, v * 13, 27) + 0.12 * (v * 0.5 + 0.5) - run, 0, 1) * 255;
  }
  return { w, hh, G, K, D, F };
}

export function mask(root, V) {
  const cv = h('canvas.trench-mask', { 'aria-hidden': 'true' }); cv.hidden = true; const slit = h('div.trench-slit', { 'aria-hidden': 'true' }); slit.hidden = true; root.append(cv, slit); const g = cv.getContext('2d'); let L = null; let P = null; let im = null; let buf = null;
  const now = { k: 0, wet: 0, t: 0, gone: 0 }; const lag = { x: 0, y: 0, yaw: null, pitch: 0 }; let last = ''; let rest = 0;
  const fit = () => { const { width: W, height: H } = V.cv; if (L && L.W === W && L.H === H) return; L = layout(W, H); P = paint(L); cv.width = W; cv.height = H; im = g.createImageData(W, H); buf = new Uint32Array(im.data.buffer); last = ''; };
  // Where it is, how close, how crooked, how dark it is in there, and how much of the way out is shut.
  const pose = (calm) => {
    const { k, t, gone } = now; const { H } = L; if (calm) return k < 1 ? { x: 0, y: 0, s: 1, a: 0, lit: 0, shut: ease(k / 0.7), veil: ease(k / 0.5) } : { x: 0, y: 0, s: 1, a: 0, lit: ease(t / 0.6), shut: Math.max(1 - ease(t / 0.6), gone), veil: 1 - ease((gone - 0.5) * 2) };
    if (gone) { const q = ease(gone); return { x: 0, y: H * 1.5 * q * q, s: 1 - 0.36 * q, a: -0.2 * q, lit: 1, shut: 0, veil: 1 }; }
    if (k < 1) { const a = ease(k / 0.6); const b = ease((k - 0.56) / 0.2); return { x: H * 0.05 * Math.sin(k * 11) * (1 - b), y: H * (mix(1.35, 0.1, a) - 0.16 * b), s: mix(0.55, 0.88, a) + 0.75 * b, a: mix(0.26, 0.02, a) + 0.03 * Math.sin(k * 13), lit: 1 - ease((k - 0.6) / 0.14), shut: ease((k - 0.6) / 0.13), veil: 1 }; }
    // The straps. It sits crooked for a moment, and then the second one snaps and it's straight.
    const j = Math.exp(-t * 7) * Math.cos(t * 24); const q = t > 0.24 ? Math.exp(-(t - 0.24) * 8) * Math.cos((t - 0.24) * 28) : 0; return { x: H * 0.02 * q + lag.x, y: H * (0.045 * j - 0.03 * q) + lag.y, s: 1 + 0.07 * Math.exp(-t * 6), a: 0.05 * (1 - ease((t - 0.2) / 0.12)) + 0.012 * q, lit: ease(t / 0.3), shut: 1 - ease(t / 0.4), veil: 1 };
  };
  const draw = (o) => {
    const { W, H, cx, cy } = L; const { w, hh, G, K, D, F } = P; const wet = now.wet * 1.3; const [c, s] = [Math.cos(o.a) / o.s, Math.sin(o.a) / o.s]; const lit = Math.round(o.lit * 256); const shut = Math.round(o.shut * 256); const veil = Math.round(o.veil * 256); const [ox, oy] = [W / 2 + Math.round(cx + o.x), H / 2 + Math.round(cy + o.y)]; const mist = new Uint8Array(256); for (let i = 0; i < 256; i++) mist[i] = 218 * ease((wet - 1 + i / 255) / 0.5);
    for (let y = 0; y < H; y++) { const row = ((H - 1 - y) & 7) * 8; const [px, py] = [y - oy, -ox]; let mx = py * c + px * s + w / 2; let my = px * c - py * s + hh / 2; for (let x = 0; x < W; x++, mx += c, my -= s) {
      const i = y * W + x; const u = mx | 0; const v = my | 0; if (u < 0 || v < 0 || u >= w || v >= hh) { buf[i] = 0; continue; } const q = v * w + u; const k = K[q]; if (k === 2) { buf[i] = 0; continue; } const th = BAY[row + (x & 7)]; if (veil < 256 && th >= veil) { buf[i] = 0; continue; }
      if (k === 0) { buf[i] = (G[q] * lit >> 8) >= th && G[q] ? 0xffe6e6e6 : 0xff000000; continue; }
      const m = mist[F[q]]; const a = (G[q] > m ? G[q] : m) * lit >> 8; buf[i] = shut && th < shut ? 0xff000000 : a >= th && a > 4 ? 0xffe6e6e6 : 255 - D[q] < th ? 0xff000000 : 0; } }
    g.putImageData(im, 0, 0);
  };
  return {
    set(o) { if (!o || !(o.k > 0)) { now.k = now.gone = 0; cv.hidden = true; last = ''; return; } if (now.gone) now.gone = 0; if (o.k >= 1 && now.k < 1) now.t = 0; now.k = o.k; now.wet = o.wet || 0; }, off() { if (now.k >= 1) now.gone = 0.001; else this.set(null); },
    // It's only done again when something's changed, and 30 times a second at the most.
    step(dt, cam, calm) {
      if (!(now.k > 0)) { lag.yaw = null; return; } fit(); if (now.k >= 1) now.t += dt; if (now.gone) { now.gone += dt / 0.75; if (now.gone >= 1) { this.set(null); return; } } if (lag.yaw != null && !calm) { const f = 1 - Math.exp(-dt * 9); const k = L.H * 0.02 / Math.max(dt, 0.004); lag.x += (clamp(-wrap(cam.yaw - lag.yaw) * k, -L.H * 0.022, L.H * 0.022) - lag.x) * f; lag.y += (clamp((cam.pitch - lag.pitch) * k, -L.H * 0.016, L.H * 0.016) - lag.y) * f; } lag.yaw = cam.yaw; lag.pitch = cam.pitch;
      rest -= dt; if (rest > 0) return; const o = pose(calm); const key = [Math.round(o.x), Math.round(o.y), o.s.toFixed(3), o.a.toFixed(3), o.lit.toFixed(2), o.shut.toFixed(2), o.veil.toFixed(2), Math.round(now.wet * 60)].join(); if (key === last) return; last = key; rest = 1 / 32; cv.style.width = V.cv.style.width; cv.style.height = V.cv.style.height; draw(o); cv.hidden = false;
    },
    ready: fit, slit(k) { slit.hidden = k < 0.02; slit.style.setProperty('--k', k.toFixed(3)); },
  };
}
