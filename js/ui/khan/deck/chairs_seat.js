// The chairs at musical chairs, and how they move (Agnes Khan's horror; docs/khan/HORROR18.md). chairs.js has the game.
//
// A chair stands on four legs, so it can't lean without getting up on two of them. When somebody drops onto one it tips onto its back legs, comes down, knocks, tips
// a little to the front and stops. The cushion's on a spring, and it takes a while to come up again. The bigger they are, the slower all of it is.
//
//   curve([[t, v], …]) → (t) → v    through all of them, and never past one, so it can stop somewhere without shaking      looksAt(E, x, y, z, far) → she's looking at it
//   seats(E, K) → { make(c), sit(c, how hard, wait), up(c), step(c, dt), place(c) }                                         tow(E, S, c, …) → step(dt): it's being dragged away
import { snd } from '../snd.js';
import { mat4 } from '../gl.js';
import { mesh, textures } from '../places.js';
import { at as spot } from '../models.js';
import { cushion, tubeOf, turned, block, dice } from '../shape.js';
import { level } from '../light.js';
import { clamp, ease, wrap, bearing, dist, panOf, gentle } from '../view.js';

snd.add({ chairsdrag: { file: 'chairs18', v: 0.8, takes: [[0.1, 1.3], [1.55, 1.28], [2.98, 1.12], [4.25, 1.3], [5.7, 1.05], [6.9, 1.15], [8.2, 1.15], [9.5, 1.25]] }, chairsskid: { file: 'chairs18', v: 0.6, takes: [[10.9, 0.85], [11.9, 0.75], [12.8, 1], [13.95, 0.85]] } });

export const curve = (k) => {
  const n = k.length; const s = k.slice(1).map((b, i) => (b[1] - k[i][1]) / (b[0] - k[i][0])); const m = k.map((p, i) => p[2] ?? (!i || i === n - 1 || s[i - 1] * s[i] <= 0 ? 0 : 2 * s[i - 1] * s[i] / (s[i - 1] + s[i])));
  return (t) => { if (t <= k[0][0]) return k[0][1]; if (t >= k[n - 1][0]) return k[n - 1][1]; let i = 0; while (t > k[i + 1][0]) i += 1; const w = k[i + 1][0] - k[i][0]; const u = (t - k[i][0]) / w; const [a, b] = [u * u, u * u * u]; return k[i][1] * (2 * b - 3 * a + 1) + m[i] * w * (b - 2 * a + u) + k[i + 1][1] * (3 * a - 2 * b) + m[i + 1] * w * (b - a); };
};
export const looksAt = ({ cam }, x, y, z, far = 2.4, near = 0.26) => { const [a, b, c] = [x - cam.x, y - cam.y, z - cam.z]; const d = Math.hypot(a, b, c); const p = Math.cos(cam.pitch); return d < far && (a * Math.sin(cam.yaw) * p + b * Math.sin(cam.pitch) - c * Math.cos(cam.yaw) * p) / d > Math.cos(near); };

const N = 6; // how many cushions there are between a full one and a flat one. The last one's flatter than flat, for when somebody's just landed on it
export function seats(E, K) {
  const { G } = E; const L = level(); const f = mesh(); K.put(f); const G9 = 9.8;
  // It's tied to the back of the chair, with a bow on each side.
  if (L > 1) for (const s of [-1, 1]) { const P = spot(s * 0.166, K.seat + 0.024, K.post); const o = { sh: 1.5, n: 5 }; turned(f, 'linen', P, [[-0.007, 0.017], [0, 0.0205], [0.007, 0.017]], { seg: 10, sh: 1.4 }); tubeOf(f, 'linen', P, [[-s * 0.016, -0.004, 0.028], [-s * 0.008, 0, 0.018]], 0.0036, o); for (const e of [-1, 1]) { tubeOf(f, 'linen', P, [[s * 0.018, 0, 0.004], [s * 0.027, 0.012, e * 0.014], [s * 0.03, 0.007, e * 0.031], [s * 0.028, -0.006, e * 0.026], [s * 0.019, -0.001, 0.004]], 0.0026, o); tubeOf(f, 'linen', P, [[s * 0.019, 0, 0.004], [s * 0.026, -0.02, 0.004 + e * 0.009], [s * 0.024, -0.052 - 0.012 * e, 0.004 + e * 0.015]], 0.0025, o); } }
  const frame = G.mesh(f); const tall = (p) => 0.056 - 0.024 * p; const n = [10, 14, 20][L];
  // Full it's five and a half centimeters high, with a cord sewn around the edge. Somebody's weight makes two hollows in it, and it gets dark, since they're between it and the lamp.
  const pads = Array.from({ length: N + 1 }, (_, i) => {
    const p = i / (N - 1); const q = mesh(); const k = clamp(p, 0, 1); const sh = 2 - 1.7 * k ** 0.7; const w = 0.366 + 0.006 * p; const d = 0.356 + 0.006 * p; const h = tall(p);
    const lobe = (a, c) => -0.011 * p * (Math.exp(-(((a - 0.078) / 0.052) ** 2) - ((c + 0.03) / 0.08) ** 2) + Math.exp(-(((a + 0.078) / 0.052) ** 2) - ((c + 0.03) / 0.08) ** 2)) + 0.004 * p * Math.exp(-((a / 0.022) ** 2) - ((c - 0.09) / 0.06) ** 2);
    cushion(q, spot(0, 0, 0.012), { mat: 'linen', w, d, h, sh, seed: 7, n, fat: 0.27, flat: 0.5, seam: false, dent: [0, -0.02, 0.006 + 0.012 * p, 0.15], creases: 0.45 + 0.5 * p, out: L ? lobe : null });
    // The cord's where the top and the bottom of it are sewn together, and there's a line of stitches next to it.
    const y = h * 0.25 + 0.004; const out = (t) => 1 - 0.055 * (1 - t * t); const at = (e, t) => { const [u, v] = [[t, -1], [1, t], [-t, 1], [-1, -t]][e]; const c = Math.max(0, Math.abs(u) + Math.abs(v) - 1.72) / 0.28; const r = 1 - 0.045 * c * c; return [u * w / 2 * out(v) * r * 1.008, v * d / 2 * out(u) * r * 1.008]; }; const M = [6, 9, 14][L];
    const pts = [0, 1, 2, 3].flatMap((e) => Array.from({ length: M }, (_1, j) => { const [a, c] = at(e, j / M * 2 - 1); return [a, y + 0.0012 * Math.sin(j * 2.1 + e), c]; })); pts.push(pts[0]); tubeOf(q, 'linen', spot(0, 0, 0.012), pts, 0.0052, { sh: sh * 1.12, n: L > 1 ? 7 : 5 });
    if (L > 1) for (let e = 0; e < 4; e++) for (let j = 0; j < 17; j++) { const [a, c] = at(e, (j + 0.5) / 17 * 1.84 - 0.92); const [s, z] = e % 2 ? [0.0011, 0.0042] : [0.0042, 0.0011]; const [x1, z1] = [a * 0.952, c * 0.952]; const y1 = y + (h - y) * 0.47; q.quad('dark', [x1 - s, y1, z1 + z + 0.012], [x1 + s, y1, z1 + z + 0.012], [x1 + s, y1, z1 - z + 0.012], [x1 - s, y1, z1 - z + 0.012], { sh: 1.2 }); }
    return G.mesh(q);
  });
  const [back, front] = K.feet; const say = (name, c, v, more = {}) => { const d = dist(E.cam, c.x, c.z); snd.play(name, { v: v * clamp(1.5 / (0.8 + d * 0.22), 0.25, 1) * (gentle() ? 0.7 : 1), pan: panOf(bearing(E.cam, c.x, c.z)), rate: 1 / c.k ** 0.3, ...more }); };
  const M = {
    make: (c) => Object.assign(c, { p: c.t, pv: 0, th: 0, w: 0, yw: 0, yv: 0, sk: 0, sv: 0, load: c.t, wait: 0, fid: 3 + 4 * dice(Math.round(c.a * 90), 8), next: null, on1: true, it: [{ ...frame }, ...pads.map((q) => ({ ...q }))] }),
    // Somebody's put a hand on it, and then they sit down. hard: how heavy they are. wait: how long the hand's there first
    sit(c, hard = 1, wait = 0.17) { if (wait && !E.calm) { c.yv += 0.5 * Math.sign(c.turn); c.w += 0.16; } c.next = { in: wait, f: () => { c.load = 1; c.slow = false; if (E.calm) return; const s = c.k ** 0.5; c.pv += 7 * hard / s; c.w += 0.95 * hard / s; c.yv += ((0.1 + 0.12 * Math.abs(c.turn)) * Math.sign(c.turn) * c.lean - c.yw) / 0.075; c.sv += (-0.02 * c.k * hard - c.sk) / 0.075; if (hard > 0.7) say('chairsskid', c, 0.3); } }; },
    // They lean forward and they're up, and it slides back a bit.
    up(c, push = 1) { if (!E.calm) c.w -= 0.5 * push / c.k ** 0.5; c.next = { in: 0.2, f: () => { c.load = 0; c.slow = false; if (E.calm) return; c.w += 0.42 * push / c.k ** 0.5; c.sv += (-0.045 * c.k * push - c.sk) / 0.075; c.yv += (0.06 * c.turn - c.yw) / 0.09; say('chairsskid', c, 0.35 * push); } }; },
    step(c, dt) {
      if (c.next && (c.next.in -= dt) <= 0) { const { f: go } = c.next; c.next = null; go(); }
      if (E.calm) { c.p += clamp((c.slow ? ease(c.t) : c.load) - c.p, -dt / 0.5, dt / 0.35); M.place(c); return; }
      const s = c.k ** 0.35; const n1 = Math.max(1, Math.ceil(dt / 0.008)); const h = dt / n1;
      for (let i = 0; i < n1; i++) {
        // Down it goes past where it stays, and up it comes slowly, the last part of it slowest.
        const to = c.slow ? 0.85 * ease(c.t) : c.load; if (to >= c.p || to > 0.05) { const w = 20 / s; c.pv += (w * w * (to - c.p) - 2 * 0.36 * w * c.pv) * h; c.p = Math.min(1.24, c.p + c.pv * h); } else { c.pv = 0; c.p = Math.max(0, c.p - (c.p > 0.4 ? 2.4 : 0.12 + c.p * 0.9) / s * h); }
        if (c.th || c.w) { const was = c.th; c.w -= (Math.sign(c.th) || Math.sign(c.w)) * G9 * 0.62 * (0.7 + 0.5 * c.load) / c.k * h; c.th += c.w * h; if (was && was * c.th <= 0) { const v = Math.abs(c.w); if (v * c.k ** 0.5 > 0.16) { if (v * c.k ** 0.5 > 0.3) say('floor', c, clamp(v * 0.55, 0.1, 0.5), { rate: 1.35 / c.k ** 0.35 }); c.w *= 0.5; } else c.th = c.w = 0; } }
        c.yw += c.yv * h; c.yv *= Math.exp(-h / 0.075); c.sk += c.sv * h; c.sv *= Math.exp(-h / 0.075);
      }
      // Nobody sits still.
      if (c.load && !c.next && c.k < 6 && !c.hers && (c.fid -= dt) < 0) { c.fid = 2.6 + 5 * dice(Math.round(c.p * 9999), 5, Math.round(c.yw * 999)); c.pv -= 2.2 / s; c.w += (0.12 + 0.1 * dice(Math.round(c.fid * 99), 2)) / c.k ** 0.5; c.yv += 0.3 * (c.fid > 5 ? 1 : -1); if (dist(E.cam, c.x, c.z) < 3.2) say('woodcreak', c, 0.16, { rate: 1.15 / c.k ** 0.3 }); }
      M.place(c);
    },
    // Where all of it is. It turns over the two feet that are still on the floor.
    place(c, more = null) {
      const yaw = c.ry + c.yw; let Q = mat4.at(c.x + Math.sin(c.ry) * c.sk, c.y || 0, c.z + Math.cos(c.ry) * c.sk, yaw, 0, 0, c.k); if (c.th) { const at0 = c.th > 0 ? back : front; Q = mat4.mul(mat4.mul(Q, mat4.at(0, 0, at0, 0, -c.th)), mat4.at(0, 0, -at0)); } if (more) Q = mat4.mul(Q, more);
      const i = clamp(Math.round(c.p * (N - 1)), 0, N); const y = tall(c.p) / tall(i / (N - 1)); const S = mat4.mul(Q, new Float32Array([1, 0, 0, 0, 0, y, 0, 0, 0, 0, 1, 0, 0, K.seat, 0, 1])); c.it.forEach((it, j) => { it.on = c.on && (!j || j === i + 1); it.m = j ? S : Q; });
    },
  };
  return M;
}

// It's being taken away. Something's got it by the top of its back and it's pulling, a heave at a time, on its back legs, past her and out to where there isn't any light.
//   a: which way it goes      → (dt) → it's gone
export function tow(E, S, M, c, a) {
  const [x0, z0, ry0] = [c.x + Math.sin(c.ry) * c.sk, c.z + Math.cos(c.ry) * c.sk, c.ry + c.yw]; const P = 1.12 * c.k ** 0.22; const far = 1.45 / c.k ** 0.2; const lie = [0.62, 0.5, 0.4, 0.3][clamp(Math.round((c.k - 1) / 0.8), 0, 3)]; const turn = wrap(a + Math.PI - ry0); let t = 0; let no = 0; let s = 0; const seed = Math.round(ry0 * 50);
  // One heave: it gets going with a jerk, it slides, and it stops.
  const heave = curve([[0, 0], [0.12, 0.02], [0.3, 0.26], [0.72, 0.86], [0.92, 1], [1, 1]]); c.sk = 0; c.load = 0;
  return (dt) => {
    t += dt; const n = Math.floor(t / P); const u = t / P - n; if (n >= no) { no = n + 1; const d = dist(E.cam, c.x, c.z); snd.play('chairsdrag', { v: 0.85 * clamp(1.6 / (0.9 + d * 0.3), 0.14, 1) * (gentle() ? 0.7 : 1), pan: panOf(bearing(E.cam, c.x, c.z)), rate: 1 / c.k ** 0.22, at: 0.04 }); }
    s = (n + (E.calm ? u : heave(u))) * far; const up = ease(t / (P * 0.7)); const go = E.calm ? 0 : Math.sin(Math.PI * clamp((u - 0.1) / 0.85, 0, 1)); const bend = 0.35 * Math.sin(s * 0.5 + seed); c.x = x0 + Math.sin(a) * s + Math.cos(a) * bend * 0.4; c.z = z0 + Math.cos(a) * s - Math.sin(a) * bend * 0.4;
    // It chatters on the boards while it's moving, and it hangs a little to one side and then to the other one, for each step of whoever that is.
    c.yw = 0; c.ry = ry0 + turn * ease(s / 1.5) + (E.calm ? 0 : 0.07 * Math.sin((n + u) * Math.PI) * go); c.th = lie * up * (1 - 0.1 * go) + 0.007 * go * Math.sin(t * 88); c.p = Math.max(0, c.p - dt * 0.8);
    const r = dist(c, 0, S.mid); const gone = clamp((r - 4.7) / 1.9, 0, 1); M.place(c, E.calm ? null : mat4.at(0, 0, 0, 0, 0, 0.035 * go * (n % 2 ? 1 : -1))); for (const it of c.it) it.gone = gone; return gone >= 1;
  };
}

// The line from the fire drill, and the number at the end of it. They're older than the chairs. z0 → z1 at x, and the number's in front of where it stops.
export function painted(G, x, z0, z1, num, r) {
  const worn = (g, w, h, k) => { g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < k; i++) { const s = 0.6 + r() ** 3 * 7; g.beginPath(); g.ellipse(r() * w, r() * h, s, s * (0.5 + 2.5 * r()), 0, 0, 7); g.fill(); } g.globalCompositeOperation = 'source-over'; };
  // The floor's dark along the edges of it, where the mop never gets.
  const sheet = (name, w, h, k, f) => { const [c, d] = [0, 0].map(() => Object.assign(document.createElement('canvas'), { width: w, height: h })); const g = c.getContext('2d'); g.fillStyle = '#fff'; f(g); worn(g, w, h, k); const q = d.getContext('2d'); q.fillStyle = q.strokeStyle = '#1c1c1c'; q.lineWidth = 15; q.lineJoin = 'round'; f(q, true); worn(q, w, h, k * 0.5); q.drawImage(c, 0, 0); Object.assign(textures(name), { canvas: d, data: undefined, once: true, mode: 0, gain: 1, bump: 0 }); };
  sheet('chairs-line', 64, 512, 290, (g, dirt) => g.fillRect(dirt ? 1 : 10, 0, dirt ? 62 : 44, 512)); sheet('chairs-num', 256, 128, 330, (g, dirt) => { g.font = '900 150px "Arial Narrow", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(num, 128, 70, 220); if (dirt) g.strokeText(num, 128, 70, 220); });
  const m = mesh(); const y = 0.004; const n = Math.max(1, Math.round((z0 - z1) / 1.1)); for (let i = 0; i < n; i++) { const [a, b] = [z0 + (z1 - z0) * i / n, z0 + (z1 - z0) * (i + 1) / n]; m.quad('chairs-line', [x - 0.09, y, a], [x + 0.09, y, a], [x + 0.09, y, b], [x - 0.09, y, b], { uv: [0, 0, 1, 1], sh: 1.9 }); }
  m.quad('chairs-num', [x - 0.4, y, z1 - 0.1], [x + 0.4, y, z1 - 0.1], [x + 0.4, y, z1 - 0.5], [x - 0.4, y, z1 - 0.5], { uv: [0, 0, 1, 1], sh: 1.9 }); return G.mesh(m, { cast: false });
}
// The loudspeaker's cable comes down the pole and goes along the floor, and there's the plug. It isn't in anything.
export function cable(m, z, a) {
  const P = spot(0, 0, z, a); tubeOf(m, 'black', P, [[0.03, 2.5, 0.02], [0.034, 2.1, 0.022], [0.038, 1.2, 0.024], [0.044, 0.3, 0.03], [0.05, 0.08, 0.036], [0.1, 0.045, 0.1], [0.22, 0.041, 0.2], [0.31, 0.012, 0.29], [0.35, 0.006, 0.42], [0.27, 0.006, 0.55], [0.13, 0.006, 0.58], [0.08, 0.006, 0.68], [0.12, 0.008, 0.78]], 0.0068, { sh: 2.2, n: 6 }); for (const y of [2.05, 1.3, 0.55]) turned(m, 'iron', P, [[y - 0.012, 0.0265], [y - 0.01, 0.031], [y + 0.01, 0.031], [y + 0.012, 0.0265]], { seg: 10, sh: 1.8 });
  const Q = spot(Math.cos(a) * 0.12 + Math.sin(a) * 0.78, 0, z - Math.sin(a) * 0.12 + Math.cos(a) * 0.78, a + 0.35); block(m, 'white', Q, 0.05, 0.028, 0.058, { b: 0.0145, c: 0.03, r: 0.007, sh: 1.6 }); block(m, 'gray', Q, 0.03, 0.02, 0.03, { b: 0.0145, c: -0.01, r: 0.006, sh: 1.2 }); for (const s of [-1, 1]) block(m, 'chrome', Q, 0.0026, 0.011, 0.03, { a: s * 0.0105, b: 0.0145, c: 0.073, r: 0.0005, sh: 2.4 }); return [Q(0, 0.01, 0.03)[0], 0.01, Q(0, 0.01, 0.03)[2]];
}
