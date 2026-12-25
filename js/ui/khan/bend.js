// Before the eighth night (docs/khan/HORROR7.md, HORROR8.md): she goes out for a run before it's light, and she goes into
// the first bend, and it doesn't end. It gets tighter. The rails come in, and the hedges go up, and after a while she can
// touch both sides, and it's still going left.
//
// It never comes out anywhere. The way out is to turn around: the straight's right behind her, and so is the gate.
//
// The bend's always one circle, all the way around her, and it's the circle that shrinks, a little with every meter that
// she runs. So there's never a piece of it that's the wrong size. The pieces are all the same, and they're bent into
// shape on the card (gl.js track). When it's as small as it gets, the straight's put on the end of it behind her back.
// From out there it's two hedges that go around to the left and on into the fog. The rest of the circle isn't there, and
// nobody can tell, because it's further around than anybody can see (SIGHT). Once she's outside and none of it's in the
// picture, it's an ordinary bend again. Nothing that's next to her moves when it does.
//
// She goes past the same place again and again, and it's sooner every time (docs/khan/HORROR12.md): it's 13 seconds the first
// time, and 3 in the end. Her jacket's over the rail there and her water's on the post, and it's never quite how it was. On
// the other side of the circle there's something else, and there are two more things that are different, and they aren't
// the same ones every run. A place (spot) stays where it is on the grass until she's half a circle past it, and then it's
// in front of her, so it's never seen moving. Somebody's running on the other side of the hedge, and it's her.
import { h, win, clear, btn, sleep } from '../dom.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { stage } from './nights.js';
import { still } from './shimmer.js';
import { mat4 } from './gl.js';
import { mesh, seeded } from './places.js';
import { limb, cord, ring } from './models.js';
import { whispers, flatWhisper } from './whisper.js';
import { TAU, clamp, ease, wrap, supported3d, open3d, controls, sayer, fullscreen, coarse, keysLine, loud } from './view.js';

const FIRST = 24; const LONG = 299;                        // meters: the straight before it · where it's as tight as it gets
const WIDE = [3.2, 0.46]; const TALL = [1.05, 3.35]; const FLARE = 5; const RISE = 9; const GATE = 15; const SIGHT = 2.2; const TAIL = 14; const HERS = 9; // HERS: how far in front of the bend she left her jacket
// The circle's as wide as any other bend at first, it's half of that after a few seconds, and then it only ever loses a little.
const radius = (run) => { const q = Math.max(0, run - FIRST); return 1.4 + 10.6 * (1 - clamp(q / (LONG - FIRST), 0, 1)) ** 0.8 + 14 * Math.exp(-((q / 24) ** 1.6)); };
const shape = (run) => { const t = clamp((run - FIRST) / (LONG - FIRST), 0, 1); const r = radius(run); return { r, wide: WIDE[1] + (WIDE[0] - WIDE[1]) * (1 - Math.exp(-(r - 1.4) * 0.22)), tall: TALL[0] + (TALL[1] - TALL[0]) * ease((t - 0.08) / 0.62), close: 0.3 * ease((t - 0.3) / 0.6) }; };
const SAYS = [[46, 'It’s left-handed, and then it’s the straight.']];
const HELP = 'That’s the timing gate.';
const OUT = 'I’ve only been running for a minute.';

// So many meters of it: grass, and a rail and a hedge on both sides, and the hedge has got a front, a top and a back.
// x is 10 and how far it is outside the edge. y over 5 is how much of the hedge's height (gl.js). rail, hedge: [side, from, to],
// what's missing of it, in meters. bare: there isn't a hedge on that side at all.
function piece(G, len, n, shade, { rail = [], hedge = [], bare = 0 } = {}) {
  const m = mesh(); const q = (mat, a, b, c, d, w, l, v0, sh, nr) => { const uv = [[v0 / 2.4, 0], [v0 / 2.4, w / 2.4], [(v0 + l) / 2.4, w / 2.4], [(v0 + l) / 2.4, 0]]; m.tri(mat, a, b, c, uv[0], uv[1], uv[2], [sh[0], sh[1], sh[1]], nr); m.tri(mat, a, c, d, uv[0], uv[2], uv[3], [sh[0], sh[1], sh[0]], nr); };
  const gone = ([side, from, to], s, v) => side === s && v > from && v < to;
  for (let j = 0; j < n; j++) {
    const [a, b] = [-len * j / n, -len * (j + 1) / n]; const l = len / n; const v = len * j / n; const sh = shade((v + l / 2)); q('turf', [-10.5, 0, a], [10.5, 0, a], [10.5, 0, b], [-10.5, 0, b], 4.4, l, v, [sh, sh], [0, 1, 0]);
    for (const s of [-1, 1]) {
      const strip = (mat, x0, y0, x1, y1, w, k, nr) => q(mat, [s * x0, y0, a], [s * x1, y1, a], [s * x1, y1, b], [s * x0, y0, b], w, l, v + (s > 0 ? 1.1 : 0), k, nr);
      if (s === bare) { /* the one next to it has it */ } else if (gone(hedge, s, v + l / 2)) q('turf', [s * 10.42, 0, a], [s * 11.5, 0, a], [s * 11.5, 0, b], [s * 10.42, 0, b], 1.1, l, v, [0.6, 0.6], [0, 1, 0]);
      else { strip('turf', 10.42, 0, 10.48, 7, 1.7, [0.34, 0.64], [-s, 0, 0]); strip('turf', 10.48, 7, 10.85, 7.05, 0.4, [0.7, 0.78], [0, 1, 0]); strip('turf', 10.85, 7.05, 11.2, 6.98, 0.4, [0.78, 0.66], [0, 1, 0]); strip('turf', 11.26, 0, 11.2, 6.98, 1.7, [0.3, 0.56], [s, 0, 0]); }
      if (!gone(rail, s, v + l / 2)) { strip('white', 10.05, 0.98, 10.05, 1.07, 0.1, [0.9, 1], [-s, 0, 0]); strip('white', 10.05, 1.07, 10.12, 1.07, 0.1, [1.2, 1.2], [0, 1, 0]); strip('white', 10.12, 0.98, 10.12, 1.07, 0.1, [0.6, 0.7], [s, 0, 0]); }
    }
  }
  // Where the hedge has been cut you can see into it.
  if (hedge.length) for (const [v, nr] of [[hedge[1], -1], [hedge[2], 1]]) { const s = hedge[0]; q('turf', [s * 10.42, 0, -v], [s * 10.48, 7, -v], [s * 11.2, 6.98, -v], [s * 11.26, 0, -v], 1.7, 0.8, v, [0.4, 0.7], [0, 0, nr]); }
  for (let z = -0.75; z > -len; z -= 1.5) for (const s of [-1, 1]) { const top = rail[0] === s && -z > rail[1] && -z < (rail[1] + rail[2]) / 2 ? 0.37 : 0.98; const [x0, x1, za, zb] = [10.06, 10.11, z + 0.025, z - 0.025]; const f = (a, b, nr, k) => q('white', [s * a[0], 0, a[1]], [s * a[0], top, a[1]], [s * b[0], top, b[1]], [s * b[0], 0, b[1]], 1, 0.05, 0, [0.5 * k, k], nr); f([x0, za], [x0, zb], [-s, 0, 0], 0.85); f([x0, za], [x1, za], [0, 0, 1], 0.7); f([x0, zb], [x1, zb], [0, 0, -1], 0.7); f([x1, za], [x1, zb], [s, 0, 0], 0.5); }
  return G.mesh(m);
}
// The timing gate: two posts with a box on each of them, and a small light.
function gate(G) {
  const m = mesh(); for (const s of [-1, 1]) { m.box('iron', s * 2.7, 0.6, 0, 0.09, 1.2, 0.09, { sh: 2 }); m.box('enamel', s * 2.7, 1.28, 0, 0.24, 0.32, 0.18, { sh: 1.4 }); m.box('glow', s * 2.7, 1.28, 0.095, 0.12, 0.05, 0.01, { faces: 's' }); m.box('glow', s * 2.7, 1.28, -0.095, 0.12, 0.05, 0.01, { faces: 'n' }); } return G.mesh(m);
}
// A lamp on a pole, out behind the hedge next to the gate. It hangs over toward the track.
function lampPost(G) {
  const m = mesh(); m.tube('iron', 0, 2.6, 0, 0.06, 5.2, { r2: 0.045, seg: 8, sh: 2.2 }); limb(m, 'iron', [0, 5.15, 0], [-0.75, 5.38, 0], 0.03, 0.03, { n: 6, sh: 2.4 }); m.pad('iron', -0.95, 5.38, 0, 0.55, 0.09, 0.24, { r: 0.03, sh: 2.6 }); m.box('glow', -0.97, 5.33, 0, 0.44, 0.03, 0.18, { faces: 'nsewb' }); return G.mesh(m);
}
// What's at her place. x is how far outside the edge of the grass it is, and the rail's top is at 1.07.
const HER = {
  post(m) { m.box('white', 0.085, 0.58, 0, 0.12, 1.16, 0.12, { sh: 0.95, foot: 0.5 }); m.box('dark', 0.085, 0.86, 0, 0.126, 0.13, 0.126, { faces: 'nsew', sh: 3 }); m.box('white', 0.085, 1.178, 0, 0.19, 0.036, 0.19, { faces: 'nsewtb', sh: 1.1 }); },
  bottle(m) { const o = (list) => list.map(([y, r]) => ring(14, (t) => [r * Math.cos(t), y, r * Math.sin(t)])); m.loft('white', o([[0, 0.034], [0.01, 0.041], [0.07, 0.041], [0.1, 0.037], [0.13, 0.041], [0.185, 0.04], [0.21, 0.028], [0.222, 0.02]]), { sh: 1.05, ends: '0' }); m.loft('dark', o([[0.022, 0.0415], [0.024, 0.0425], [0.064, 0.0425], [0.066, 0.0415]]), { sh: 5 }); m.loft('dark', o([[0.216, 0.02], [0.218, 0.026], [0.248, 0.026], [0.252, 0.018]]), { sh: 6, ends: '1' }); },
  // Over the rail by its shoulders. The sleeves hang down on either side of it.
  over(m) {
    const R = 17; const path = [[0.185, 0.72], [0.172, 0.92], [0.152, 1.07], [0.118, 1.11], [0.085, 1.117], [0.048, 1.108], [0.014, 1.06], [-0.012, 0.9], [-0.022, 0.72], [-0.026, 0.54], [-0.032, 0.36]]; const T = 0.022; const wide = [0.17, 0.18, 0.19, 0.2, 0.2, 0.2, 0.195, 0.18, 0.172, 0.176, 0.19];
    const at = (i, u) => { const [x, y] = path[i]; const f = Math.max(0, (i - 5) / 5); return [x + f * 0.011 * Math.sin(u * 5 + 0.6), y - (i === 10 ? 0.014 * Math.cos(u * 4) : 0), u * wide[i]]; };
    const rings = Array.from({ length: R }, (_, j) => { const u = j / (R - 1) * 2 - 1; const out = path.map((_p, i) => at(i, u)); return [...out, ...[...out].reverse().map(([x, y, z], i) => { const k = path.length - 1 - i; return [x + (k < 3 ? -T : k > 5 ? T : 0), y - (k >= 3 && k <= 5 ? T : 0), z]; })]; }); m.loft('cloth', rings, { sh: 1.5, ends: '01' });
    // The zipper, and what's around the bottom of it.
    cord(m, 'dark', [5, 6, 7, 8, 9, 10].map((i) => { const [x, y, z] = at(i, 0); return [x - 0.004, y, z]; }), 0.007, { sh: 3 }); for (let j = 0; j < R - 1; j++) { const [p, q] = [j, j + 1].map((i) => at(10, i / (R - 1) * 2 - 1)); const d = 0.004; m.quad('dark', [p[0] - d, p[1] - 0.004, p[2]], [q[0] - d, q[1] - 0.004, q[2]], [q[0] - d, q[1] + 0.05, q[2]], [p[0] - d, p[1] + 0.05, p[2]], { sh: 2.6 }); }
    m.loft('cloth', [[1.085, 0.6], [1.12, 1], [1.165, 1.06], [1.172, 0.95], [1.12, 0.8]].map(([y, k]) => ring(18, (t) => [0.075 + 0.055 * k * Math.cos(t), y - 0.01 * Math.cos(t), 0.095 * k * Math.sin(t)])), { sh: [1.2, 1.35, 1.6, 0.7, 0.3] });
    for (const [s, l] of [[-1, 0], [1, 0.05]]) { const a = [0.05, 1.075, s * 0.19]; const b = [-0.03, 0.82, s * 0.31]; const c = [-0.035, 0.53 + l, s * 0.325]; limb(m, 'cloth', a, b, 0.05, 0.05, { n: 12, sh: 1.5 }); limb(m, 'cloth', b, c, 0.05, 0.041, { n: 12, sh: 1.5 }); limb(m, 'dark', [c[0], c[1] - 0.025, c[2]], [c[0], c[1] - 0.085, c[2]], 0.04, 0.037, { n: 12, sh: 2.6 }); }
  },
  // It's slid down, and all that's still up there is one sleeve.
  slid(m) {
    limb(m, 'dark', [0.165, 0.78, 0.03], [0.165, 0.84, 0.03], 0.038, 0.04, { n: 10, sh: 2.8 }); limb(m, 'cloth', [0.165, 0.85, 0.03], [0.14, 1.09, 0.02], 0.042, 0.046, { n: 10, sh: 1.3 }); limb(m, 'cloth', [0.14, 1.09, 0.02], [0.02, 1.08, 0], 0.046, 0.047, { n: 10, sh: 1.45 }); limb(m, 'cloth', [0.02, 1.08, 0], [-0.03, 0.74, -0.03], 0.047, 0.06, { n: 10, sh: 1.4 });
    const cut = [[0.8, 0.05, 0.06, -0.02, -0.02], [0.72, 0.07, 0.1, -0.03, -0.03], [0.58, 0.075, 0.15, -0.05, -0.06], [0.4, 0.08, 0.19, -0.07, -0.1], [0.22, 0.11, 0.23, -0.1, -0.13], [0.1, 0.16, 0.28, -0.14, -0.15], [0.03, 0.21, 0.32, -0.17, -0.16], [0.004, 0.2, 0.31, -0.17, -0.16]]; m.loft('cloth', cut.map(([y, a, b, x, z]) => ring(26, (t) => { const f = 1 + 0.13 * Math.sin(t * 6 + y * 5) * (1 - y); return [x + a * f * Math.cos(t), y, z + b * f * Math.sin(t)]; })), { sh: [1.45, 1.45, 1.5, 1.45, 1.4, 1.5, 1.4, 1.2], ends: '0' });
    limb(m, 'cloth', [-0.24, 0.07, -0.32], [-0.42, 0.045, -0.5], 0.05, 0.045, { n: 10, sh: 1.35 }); limb(m, 'cloth', [-0.42, 0.045, -0.5], [-0.36, 0.04, -0.72], 0.045, 0.04, { n: 10, sh: 1.3 }); limb(m, 'dark', [-0.36, 0.04, -0.73], [-0.345, 0.04, -0.79], 0.039, 0.037, { n: 10, sh: 2.8 }); cord(m, 'dark', [[-0.095, 0.7, -0.06], [-0.13, 0.5, -0.09], [-0.16, 0.3, -0.12], [-0.25, 0.12, -0.16], [-0.39, 0.03, -0.18]], 0.006, { sh: 3 });
  },
  // On the grass, with its arms out.
  heap(m) {
    const cut = [[0.0, 1, 1], [0.035, 1.02, 1.02], [0.07, 0.9, 0.86], [0.095, 0.62, 0.55], [0.1, 0.2, 0.2]]; m.loft('cloth', cut.map(([y, a, b]) => ring(30, (t) => { const f = 1 + 0.07 * Math.sin(t * 5 + 1) + 0.05 * Math.sin(t * 9); return [0.24 * a * f * Math.cos(t) * (1 + 0.2 * Math.sin(t)), y * (1 + 0.25 * Math.sin(t * 3)), 0.3 * b * f * Math.sin(t)]; })), { sh: [1.1, 1.4, 1.6, 1.6, 1.6], ends: '1' });
    m.loft('cloth', [[0.05, 0.12, 0.05], [0.1, 0.13, 0.055], [0.125, 0.1, 0.04], [0.12, 0.05, 0.02]].map(([y, a, b]) => ring(16, (t) => [0.02 + a * Math.cos(t), y, 0.26 + b * Math.sin(t)])), { sh: 1.2, ends: '1' }); for (const pts of [[[-0.2, 0.05, 0.14], [-0.44, 0.045, 0.2], [-0.55, 0.04, -0.02]], [[0.2, 0.05, 0.12], [0.36, 0.045, -0.1], [0.3, 0.04, -0.36]]]) { limb(m, 'cloth', pts[0], pts[1], 0.052, 0.047, { n: 10, sh: 1.4 }); limb(m, 'cloth', pts[1], pts[2], 0.047, 0.041, { n: 10, sh: 1.35 }); const d = pts[2].map((v, i) => v + (v - pts[1][i]) * 0.22); limb(m, 'dark', pts[2], d, 0.04, 0.037, { n: 10, sh: 2.8 }); }
    cord(m, 'dark', [[0.03, 0.13, 0.2], [0.02, 0.125, 0.05], [0.045, 0.12, -0.1], [0.03, 0.09, -0.22], [0.035, 0.03, -0.31]], 0.006, { sh: 3 });
  },
  // Two meters of the rail are down. One end of it's still on.
  bits(m) { m.box('white', -0.1, 0.545, -1.11, 0.07, 0.085, 1.66, { ry: 0.23, rx: -0.66, sh: 0.95, faces: 'nsewtb' }); for (const [z, d] of [[-0.45, -1], [-2.55, 1]]) for (const [y, l] of [[0.99, 0.05], [1.018, 0.12], [1.05, 0.08]]) m.box('white', 0.085, y, z + d * l / 2, 0.06, 0.022, l, { sh: 1 }); m.box('white', 0.085, 0.4, -0.75, 0.025, 0.09, 0.03, { rz: 0.2, sh: 0.9 }); for (const [x, z, l, a] of [[-0.45, -0.9, 0.22, 0.9], [-0.3, -2.3, 0.3, 2.2], [0.2, -1.6, 0.16, 0.3]]) m.box('white', x, 0.02, z, 0.05, 0.03, l, { ry: a, sh: 0.9 }); },
  // Something that somebody was wearing.
  cloth(m) { m.loft('cloth', [[1.09, 0.035, 0.05], [1.06, 0.05, 0.055], [0.98, 0.036, 0.06], [0.86, 0.02, 0.055], [0.74, 0.014, 0.075], [0.66, 0.008, 0.05]].map(([y, a, b], j) => ring(14, (t) => [0.07 + a * Math.cos(t) - (j > 1 ? 0.02 * j - 0.02 : 0), y + (j === 5 ? 0.03 * Math.sin(t * 3) : 0), -2.6 + b * Math.sin(t) + 0.01 * Math.sin(j * 2)])), { sh: 1.35, ends: '01' }); limb(m, 'cloth', [0.03, 0.96, -2.67], [-0.015, 0.62, -2.72], 0.016, 0.01, { n: 6, sh: 1.2 }); },
  // How far it is to the finish. There's a bar for every furlong that's left.
  ...Object.fromEntries([0, 1, 2, 3, 4].map((n) => [`pole${n}`, (m) => { m.tube('white', 0, 1.15, 0, 0.055, 2.3, { seg: 12, sh: 1, foot: 0.6 }); m.tube('white', 0, 2.34, 0, 0.085, 0.1, { r2: 0.07, seg: 12, sh: 1.1 }); for (let i = 0; i < n; i++) m.tube('dark', 0, 2.08 - i * 0.36, 0, 0.0565, 0.19, { seg: 12, sh: 2.2, cap: false }); }])),
};
// Her marks in the grass, three meters of them, with so many times that she's been by. The grass is torn where her spikes went in,
// and after enough times there's a line of dirt. x is how far from the middle they are.
function marks(G, times, r) {
  const m = mesh(); const mark = (mat, x, z, w, l, a, sh, uv) => { const s = Math.sign(x) || 1; const P = (i, j) => { const [p, q] = [i * w, j * l]; return [s * (10 + Math.max(0, s * (x + p * Math.cos(a) - q * Math.sin(a)))), 0, -z - q * Math.cos(a) - p * Math.sin(a)]; }; m.quad(mat, P(-1, -1), P(1, -1), P(1, 1), P(-1, 1), { uv, sh }); };
  for (let k = 0; k < times; k++) { const way = (r() - 0.5) * 0.62 * Math.min(1, k * 0.5); let foot = k % 2; for (let z = 0.3 + r() * 1.1; z < 2.75; z += 1 + r() * 0.35) { foot ^= 1; let x = way + (foot ? 0.15 : -0.15) + (r() - 0.5) * 0.06; if (Math.abs(x) < 0.12) x = 0.12 * Math.sign(x || 1); const a = (r() - 0.5) * 0.3; mark('shade', x, z, 0.15, 0.3, a, 1.05, [0, 0, 1, 1]); mark('boot', x, z, 0.062, 0.16, a, 0.95, foot ? [0, 0, 1, 1] : [1, 0, 0, 1]); } }
  return G.mesh(m, { decal: true });
}
const rot = (x, z, a) => { const [c, s] = [Math.cos(a), Math.sin(a)]; return [x * c - z * s, x * s + z * c]; };

// ───────── what's different ─────────
// What's at her place each time that she goes by it: [what, which side (1 is the outside, 0 is the middle), how far outside the
// edge, how far along, how high, how it's turned]. The first one's how she left it. After that it's one of each row.
const ON = ['bottle', 1, 0.085, 0, 1.196]; const OVER = ['over', 1, 0, 0.62]; const SLID = ['slid', 1, 0, 0.62];
const LEFT = [
  [[OVER, ON]],
  [[SLID, ON], [OVER, ['bottle', 1, -0.34, 0.12, 0.041, 0.7, 1]]],
  [[SLID, ['bottle', 1, -0.4, -0.25, 0.041, 0.5, 1]], [['heap', 1, -0.42, 0.7, 0, 0.4], ['bottle', 1, -0.3, -0.2, 0.041, -0.5, 1]]],
  [[['heap', -1, -0.44, 0.3, 0, 2.2], ['bottle', 1, -0.3, 0.1, 0.041, 0.9, 1]], [['over', -1, 0, 0.3, 0, Math.PI], ON]],
  [[ON], [['bottle', 0, 0.3, 0.2, 0]]],
  [[ON], [['bottle', 1, -0.2, 0.1, 0.041, 0.6, 1]]],
  [[]],
];
const PLACES = ['rail', 'gap', 'pole']; const REST = ['marks', 'lamp', 'crickets'];
const pick = (l) => l[Math.floor(Math.random() * l.length)];

export function bendWidget(io, spec) {
  const instead = () => (spec.fallback ? spec.fallback(io, spec) : Promise.resolve(null));
  if (!supported3d()) return instead();
  return new Promise((resolve) => {
    const root = stage(io, 'k3w'); const V = open3d('A track before it gets light, with a white rail down each side of it. There’s a jacket over the rail and a bottle on the post next to it.'); if (!V) { resolve(instead()); return; }
    const { G } = V; const cam = { x: 0, y: 1.52, z: 0, yaw: 0, pitch: -0.05, roll: 0, fov: 1.16 }; const S = sayer(); const W = whispers(io, V, S); const C = controls(V, cam);
    const env = { amb: 0.04, fogK: 0.05, fogC: 0, fogS: 0.0035, snow: 0, sky: true }; const scene = { items: [], lights: [], env, cam, hand: null };
    const stripe = (v) => (v % 6 < 3 ? 1.1 : 0.84); const big = piece(G, 6, 16, stripe); const small = [1.1, 0.84].map((k) => piece(G, 1.5, 10, () => k)); const post = gate(G); const post2 = { ...post }; const lamp = lampPost(G);
    // This time. One of the three isn't there.
    const none = pick(REST);
    const what = { place: spec.place || pick(PLACES), rest: spec.rest || REST.filter((x) => x !== none), left: LEFT.map(pick) };
    const thing = {}; const make = (n) => { const m = mesh(); HER[n](m); return G.mesh(m); }; const use = (n) => (thing[n] ||= make(n)); const cut = {}; const three = (k, o) => (cut[k] ||= [0, 3].map((v0) => piece(G, 3, 20, () => stripe(v0), o)));
    for (const n of ['post', 'bottle', 'over', 'slid', 'heap']) use(n); if (what.place === 'rail') { use('bits'); use('cloth'); three('rail', { rail: [1, 0.45, 2.55] }); } else if (what.place === 'gap') { three('gap', { hedge: [1, 0.5, 2.5] }); three('bare', { bare: -1 }); thing.over2 = { ...thing.over }; thing.bottle2 = { ...thing.bottle }; thing.post2 = { ...thing.post }; } else for (const n of [0, 1, 2, 3, 4]) use(`pole${n}`);
    const trod = what.rest.includes('marks') ? [1, 2, 4, 8, 14].map((n, i) => [0, 1, 2].map((j) => marks(G, n, seeded(i * 7 + j * 31 + 3)))) : null; const cells = new Map();
    // u: how far along it she is, and u0 is where the bend starts. dir: which way it's going where she is. run: every meter
    // she's done in the bend, either way, and that's what makes it smaller. round: how far around she is, all together.
    let u = 2.5; let u0 = FIRST; let lat = 0; let dir = 0; let run = FIRST; let round = 0; let at = 'in'; let v = 0; let vs = 0; let gone = 0; let foot = 0; let tight = 0; let beep = 2; let over = false; let F = shape(0); let small1 = false; let way = 1; const pose = [0, 0, 0]; const calm = still(); let song = null; const log = [];
    const keys = keysLine(coarse() ? [['', 'Drag to look around']] : [['W A S D', 'run'], ['mouse', 'look']]); root.append(V.box, S.el, keys, h('div.k3-btns', fullscreen(V)), C.pad); setTimeout(() => keys.classList.add('gone'), 9000);
    const end = async () => { if (over) return; over = true; C.walk = C.look = false; C.release(); snd.play('key', { v: 0.8, rate: 1.7 }); W.say(OUT); await sleep(2600); root.classList.add('k3-black'); await sleep(1200); W.stop(); V.close(); clear(io.stage); loud(0.6); resolve(null); };
    const half = (s) => WIDE[0] + (F.wide - WIDE[0]) * (s > 0 ? 1 : ease(1 + s / FLARE));
    const move = (dt) => {
      const c = C.read(); cam.yaw = wrap(cam.yaw + c.turn * dt * 1.9); const s = u - u0; const k = s > 0 ? 1 / F.r : 0; const rel = wrap(cam.yaw - dir); const q = Math.hypot(c.f, c.s) || 1;
      // She's as fast as ever until there's hardly any room left. With less motion she doesn't go around faster than that.
      const max = over ? 0 : Math.min(1.7 + 4.9 * (1 - Math.exp(-(half(s) - WIDE[1]) * 1.8)), calm && s > 0 ? 1.2 * F.r : 9); const want = max * (c.run ? 1.08 : 1); v += (c.f / q * want - v) * (1 - Math.exp(-dt * 3.2)); vs += (c.s / q * want * 0.6 - vs) * (1 - Math.exp(-dt * 6));
      const ahead = Math.cos(rel) * v - Math.sin(rel) * vs; const across = Math.sin(rel) * v + Math.cos(rel) * vs; const m = Math.max(0.35, 1 + lat * k); let ds = ahead * dt / m; if (at === 'in' && u + ds < 1.5) ds = 0; const room = Math.max(0.06, half(s + ds) - 0.3); const l2 = clamp(lat + across * dt, -room, room);
      // She goes along the arc of it, and a step that's half in the bend and half on the straight is two steps.
      let turn = 0; const step = (e, across2) => { const a = u - u0 + e / 2 > 0 ? e / F.r : 0; const m2 = a ? Math.max(0.35, 1 + lat / F.r) : 1; const mid = dir - a / 2; cam.x += Math.sin(mid) * e * m2 + Math.cos(mid) * across2; cam.z += -Math.cos(mid) * e * m2 + Math.sin(mid) * across2; u += e; dir = wrap(dir - a); turn += a; if (a && (at === 'in' || at === 'around')) run += Math.abs(e); };
      if (s * (s + ds) < 0) { step(-s, 0); step(s + ds, l2 - lat); } else step(ds, l2 - lat); lat = l2; if (ds) way = Math.sign(ds); round = at === 'in' && u < u0 ? 0 : round + turn;
      // Her legs know the way. The bend turns her, too, whichever way she's going.
      if (Math.abs(Math.cos(rel)) > 0.2) cam.yaw = wrap(cam.yaw - turn);
      const w = Math.hypot(ahead, across) * dt; gone += w; const reach = 1.15 + Math.abs(v) * 0.06; const hard = clamp((Math.abs(v) - 1.8) / 2.4, 0, 1); V.body.gait({ phase: Math.min(1, gone / reach), foot, speed: w / Math.max(dt, 1e-3), side: vs, run: hard }); if (gone > reach) { gone = 0; foot ^= 1; V.body.fall({ foot, run: hard }); snd.play('snow', { v: 0.2, rate: 1.25, pan: foot ? 0.12 : -0.12 }); other(rel); }
      cam.y = 1.52; return wrap(cam.yaw - dir);
    };
    // Somebody's running on the other side of the hedge. It's her own steps, a little late, and they get louder as it gets smaller.
    const other = (rel) => { const s = u - u0; if (round < 4 || s < -1 || at === 'over') return; const k = clamp((9.6 - F.r) / 7.5, 0, 1); snd.play('snow', { v: 0.035 + 0.1 * k, rate: 1.25, pan: -0.72 * Math.cos(rel), far: 1100 + 1700 * k, at: 0.42 }); };
    // Where something is that's so far along it. pose: the place where the bend starts, worked out from where she is.
    const where = (s, x = 0) => { const k = 1 / F.r; const a = s > 0 ? s * k : 0; const g = s > 0 ? [-F.r + (F.r + x) * Math.cos(a), -(F.r + x) * Math.sin(a)] : [x, -s]; const [X, Z] = rot(g[0], g[1], pose[2]); return { x: pose[0] + X, z: pose[1] + Z, yaw: pose[2] - a }; };
    const edge = () => Math.atan(Math.tan(cam.fov / 2) * V.cv.width / Math.max(1, V.cv.height)) + 0.14 + V.body.spill; const sees = (p) => Math.abs(wrap(Math.atan2(p.x - cam.x, -(p.z - cam.z)) - cam.yaw)) < edge();

    // The places that she goes by. on: how far around it is, once in every circle. u: where that is on the grass this time. n: how
    // many times it's been different. How far it is to there is worked out ahead, since the circle's smaller by then.
    const ahead = (a, q = run) => { let x = 0; while (a > 0 && x < 260) { a -= 0.2 / radius(q + x); x += 0.2; } return x; };
    const spot = (on, from, x) => ({ on, x, u: from, n: 0, by: false, was: 1 }); const hers = spot(0, FIRST - HERS, 3); const its = spot(Math.PI, FIRST + ahead(Math.PI, FIRST), 3); const post0 = -FIRST + 5; const light = spot(-0.75, FIRST + post0 - 1.5, 6);
    const spots = { hers, its, light };
    const pass = () => { for (const k in spots) { const p = spots[k]; const d = Math.sign(p.u - u) || p.was; if (d !== p.was) { p.was = d; p.by = true; if (window.WFS?.test) log.push({ k, n: p.n, t: Math.round((performance.now() - V.t0) / 100) / 10, r: +F.r.toFixed(2), wide: +F.wide.toFixed(2), v: +v.toFixed(1), run: Math.round(run) }); } } };
    const settle = () => { for (const k in spots) { const p = spots[k]; const d = p.u - u; const a = Math.abs(d) / F.r; if (a < Math.PI || d * way > 0) continue; const rest = (((d < 0 ? p.on - round : round - p.on) % TAU) + TAU) % TAU; const to = u + (d < 0 ? 1 : -1) * ahead(rest); if (Math.abs(to - u) >= Math.abs(d)) continue;
      // The hedges are low at first, and there's a lamp.
      if ((F.tall < 1.9 || k === 'light') && a < 4.4 && (sees(where(p.u - u0, p.x)) || sees(where(to - u0, p.x)))) continue; p.u = to; p.was = Math.sign(to - u); if (p.by) { p.n += 1; p.by = false; } } };
    // Which piece the other place is in. It's three meters long, and it's gone before the circle's too small for it.
    const spare = () => { const n = its.n; const at0 = Math.floor(its.u / 3); if (F.r < 2.7 || at === 'out' || at === 'over') return null; if (what.place === 'rail' && n < 3) return { at: at0, mesh: 'rail' }; if (what.place === 'gap' && (n === 1 || n === 2)) return { at: at0, mesh: 'gap' }; return null; };

    const lay = () => {
      const s = u - u0; const k = 1 / F.r; pose[0] = pose[1] = 0; pose[2] = dir + (s > 0 ? s * k : 0); const me = where(s, lat); pose[0] = cam.x - me.x; pose[1] = cam.z - me.z;
      const items = []; const far = 62; const turn = Math.min(far, Math.PI * F.r); small1 ||= F.r < 9; const len = small1 ? 1.5 : 6; const seen = (Math.max(0, s) / F.r + SIGHT) * F.r; const tail = at === 'out' && s < 1.3 ? TAIL : 0;
      const T = { pose, curve: k, wide: F.wide, tall: F.tall, close: F.close, flare: FLARE, upto: at === 'out' ? seen : 1e9, tail };
      const lo = s > turn ? u - turn : u0 - Math.max(0, far - Math.max(0, s)) + Math.min(0, s); const hi = at === 'around' ? u + turn : at === 'out' ? u0 + seen + (tail ? 34 : 0) : Math.min(u + (s > 0 ? turn : far), u0 + Math.min(far + 40, 4.7 * F.r));
      const odd = spare(); const bent = (base, w) => items.push({ ...base, track: { ...T, at: w - u0, slide: (w / 2.4) % 1 } }); const bit = (i) => small[((Math.floor(i / 2) % 2) + 2) % 2];
      for (let i = Math.floor(lo / len); i * len < hi; i++) { const w = i * len; if (odd && w < odd.at * 3 + 3 && w + len > odd.at * 3) { if (len > 3) for (let j = 0; j < 4; j++) { const w2 = w + j * 1.5; if (w2 < odd.at * 3 || w2 >= odd.at * 3 + 3) bent(bit(i * 4 + j), w2); } continue; } bent(len > 3 ? big : bit(i), w); }
      if (odd) bent(cut[odd.mesh][((odd.at % 2) + 2) % 2], odd.at * 3);
      const lights = [{ x: cam.x, y: 3, z: cam.z, i: 1.05, k: 0.062 }]; const put = (it, p, { y = 0, ry = 0, rx = 0, rz = 0 } = {}) => { it.m = mat4.at(p.x, y, p.z, ry - p.yaw, rx, rz); items.push(it); return p; }; const near = (p) => Math.hypot(p.x - cam.x, p.z - cam.z); put.items = items;
      const stand = (it, d) => { const p = put(it, where(d)); if (near(p) < 40) lights.push({ x: p.x, y: 1.4, z: p.z, i: 0.85, k: 0.5 }); };
      // Her place, and the other one.
      const side = (d, e, off) => (e ? e * (half(d) + off) : off); const show = (list, d) => { for (const [n, e, off, along, y = 0, ry = 0, flat = 0] of list) put(thing[n], where(d + along, side(d + along, e, off)), flat ? { y, ry, rx: Math.PI / 2 } : { y, ry }); };
      const home = at === 'out' || at === 'over'; const d1 = home ? -HERS : hers.u - u0; if (home || hers.n < LEFT.length) show([['post', 1, 0, 0], ...what.left[home ? 0 : hers.n]], d1);
      const d2 = its.u - u0; if (what.place === 'pole' && !home && its.n < 5) show([[`pole${4 - its.n}`, 1, -0.13, 0]], d2);
      if (odd) { const d = odd.at * 3 - u0; if (odd.mesh === 'rail') { show([['bits', 1, 0, 0]], d); if (its.n) show([['cloth', 1, 0, 0]], d); } else lights.push(beyond(d + 1.5, put)); }
      if (trod && at !== 'over') { for (let i = Math.floor((u - Math.min(20, turn)) / 3); i * 3 < u + Math.min(20, turn); i++) { if (!cells.has(i)) cells.set(i, (round < 4.4 ? -1 : round < 9.5 ? 0 : round < 15 ? 1 : round < 21.5 ? 2 : round < 29 ? 3 : 4)); const n = cells.get(i); if (n >= 0 && i * 3 > u0) items.push({ ...trod[n][((i * 7) % 3 + 3) % 3], track: { ...T, wide: 0, close: 0, at: i * 3 - u0, slide: 0 } }); } for (const i of cells.keys()) if (Math.abs(i * 3 + 1.5 - u) > Math.max(24, turn + 6)) cells.delete(i); }
      // The lamp's next to the gate. Going around, it's only the lamp.
      const hang = (d) => { const p = put(lamp, where(d, side(d, 1, 2.6))); if (near(p) < 45) { const q = where(d, side(d, 1, 1.65)); lights.push({ x: q.x, y: 5.1, z: q.z, i: 0.95, k: 0.055 }); } };
      if (at === 'in') { stand(post, post0); hang(light.u - u0); } else if (home) { stand(post, -GATE); hang(-GATE - 1.5); if (at === 'over') stand(post2, 70); } else if (!light.n || (light.n < 4 && what.rest.includes('lamp'))) hang(light.u - u0);
      scene.items = items; scene.lights = lights;
    };
    // Through the gap there's a track, and it's the same one. d: where the gap is. The last time, her things are over there and nobody's touched them.
    const beyond = (d, put) => {
      const D = 2 * (F.wide + 0.84 - F.close); const r2 = F.r + D; const from = where(d, D); const back = 2.2; const g = rot(-r2 + r2 * Math.cos(-back), -r2 * Math.sin(-back), from.yaw); const p2 = [from.x + g[0], from.z + g[1], from.yaw + back]; const T = { pose: p2, curve: 1 / r2, wide: F.wide, tall: F.tall, close: F.close, flare: FLARE };
      for (let i = -3; i < 3; i++) put.items.push({ ...cut.bare[((i % 2) + 2) % 2], track: { ...T, at: back * r2 + i * 3, slide: ((i * 3 + 99) / 2.4) % 1 } });
      if (its.n > 1) for (const [n, off, along, y = 0] of [['post2', 0, 0.3], ['bottle2', 0.085, 0.3, 1.196], ['over2', 0, 0.92]]) { const a = along / r2; const x = r2 + F.wide + off; const q = rot(-r2 + x * Math.cos(a), -x * Math.sin(a), from.yaw); put(thing[n], { x: from.x + q[0], z: from.z + q[1], yaw: from.yaw - a }, { y }); }
      return { x: from.x, y: 2.3, z: from.z, i: 1.1, k: 0.28 };
    };
    // None of the bend, or the way into it, is in the picture.
    const unseen = () => { const a = edge(); return [[-RISE - 0.2, -5], [-RISE - 0.2, 5], [0, 0], [-RISE - 0.2, 0], ...[4, 9, 14, 20].map((x) => [-1.5, -x])].every(([d, x]) => { const p = where(d, x); return Math.abs(wrap(Math.atan2(p.x - cam.x, -(p.z - cam.z)) - cam.yaw)) > a; }); };
    V.lost = () => { if (!over) { over = true; W.stop(); resolve(instead()); } }; snd.ready('snow', 'key', 'breath'); drone.set('empty', 2); lay(); G.warm({ items: [big, ...small, post, lamp, ...Object.values(thing), ...(trod ? trod[0] : [])] }); V.t0 = performance.now();
    if (what.rest.includes('crickets')) { song = snd.loop('night', { v: 0.5 }); V.onEnd(() => song?.stop(0.4)); }
    V.loop((dt, now) => {
      const rel = move(dt); const s = u - u0; const facing = Math.abs(rel) < 1; if (at === 'in' || at === 'around') { F = shape(run); pass(); }
      if (!over && at !== 'over') for (const [d, l] of SAYS) if (run >= d) W.say(l); env.fogK += ((at !== 'over' && F.r < 6 ? 0.075 : 0.05) - env.fogK) * dt * 0.4;
      // They stop all at once.
      if (song && round > 11) { song.stop(0.15); song = null; }
      // The straight that she came from is out of the picture, and so is the lamp, and then the straight isn't there, and the lamp's in front of her.
      if (at === 'in' && facing && s > 0 && s / F.r > 2) { const to = u + ahead(TAU + light.on - round); if (![[light.u - u0, light.x], [post0, -3], [post0, 3], [to - u0, light.x]].some(([d, x]) => sees(where(d, x))) || s / F.r > 4.2) { at = 'around'; light.u = to; light.was = 1; light.n = 1; light.by = false; } }
      // She's gone all the way back out of it, and it's how it was.
      if (at === 'in' && run > FIRST && s < -RISE - 0.4) { lay(); if (unseen()) { run = FIRST; round = 0; F = shape(0); cells.clear(); its.u = u0 + ahead(Math.PI, FIRST); } }
      // It's always been a circle, so it can start anywhere.
      if (at === 'around') { u0 = u - 300; settle(); }
      const alone = () => Object.values(spots).every((p) => { const a = Math.abs(p.u - u) / F.r; return p === light || a > SIGHT + 0.1; }); if ((at === 'around' && run >= LONG && (alone() || run > LONG + 8)) || (at === 'out' && facing && s > 1.9)) { if (at === 'around') { tight = 0; if (window.WFS?.test) log.push({ k: 'tight', t: Math.round((performance.now() - V.t0) / 100) / 10, r: +F.r.toFixed(2), run: Math.round(run) }); } at = 'out'; u0 = facing ? u - 1.9 : u - 2.7 * F.r; }
      if (at === 'out') { tight += dt; if (tight > 9 && !over) { beep -= dt; if (beep <= 0) { beep = 4.2; snd.play('key', { v: 0.45, rate: 1.7, pan: clamp(Math.sin(Math.PI - rel) * 0.7, -1, 1) }); if (tight > 50) W.say(HELP); } } }
      const d = u - u0; if (at === 'out' && d < -RISE - 0.4) { lay(); if (unseen()) { at = 'over'; F = shape(0); } }
      if ((at === 'out' || at === 'over') && !over && (d < -GATE || d > 70)) end();
      W.step(now); lay(); G.frame(scene, now);
    });
    if (window.WFS?.test) window.WFS.walk = { cam, C, V, G, scene, W, bend: true, what, spots, log, jump(m) { for (; run < m; run += 0.2) { u += 0.2; round += 0.2 / radius(run); } F = shape(run); at = 'around'; u0 = u - 300; for (const k in spots) { const p = spots[k]; const laps = Math.ceil((round - p.on) / TAU); Object.assign(p, { n: Math.max(0, laps), u: u + ahead(p.on + laps * TAU - round), was: 1, by: false }); } }, get run() { return run; }, get round() { return round; }, get u() { return u; }, get s() { return u - u0; }, get at() { return at; }, get F() { return F; }, get rel() { return wrap(cam.yaw - dir); }, get lat() { return lat; }, end };
  });
}

export function bendText(io) {
  return new Promise((resolve) => {
    const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); let n = 0; root.append(win('THE TRACK', [say, acts]));
    const at = [
      'It’s the clubhouse turn, and it goes left. You run past your jacket.',
      'It’s still going left. You go past your jacket again, and it’s slid halfway down the rail.',
      'It’s getting tighter. The bottle’s lying in the grass now. There’s nobody else out here.',
      'The rails have come in, and you could touch both of them. Your jacket’s on the ground on the other side of the track. Somebody’s running behind the hedge, and when you stop, they stop a moment later.',
      'The bottle’s back on the post, and your jacket’s gone.',
      'You’re going sideways. The hedges are over your head, and it goes left. There’s nothing on the post.',
      'It goes left.',
    ];
    const show = () => { const k = Math.min(n, at.length - 1); clear(say); clear(acts); say.append(h('p', at[k]), ...(SAYS[k] ? [flatWhisper(SAYS[k][1])] : []), ...(n > 6 ? [h('p', 'Something’s beeping behind you.'), flatWhisper(HELP)] : [])); acts.append(btn('KEEP RUNNING', () => { n += 1; snd.play('snow', { rate: 1.25 }); show(); }, { cls: 'pixel' })); if (n >= 2) acts.append(btn('TURN AROUND', () => { clear(say); clear(acts); say.append(h('p', 'It’s the straight. Your jacket’s over the rail, and the bottle’s on the post. The timing gate’s right behind them, and you’re about ten steps away from it.'), flatWhisper(OUT)); acts.append(btn('CONTINUE', () => { clear(io.stage); resolve(null); }, { cls: 'pixel' })); }, { cls: 'pixel' })); };
    show();
  });
}
