// What there is along a street, one lot after the other (town.js puts them there). Each lot's got its own ground, and nothing of it ever goes past
// the edge of that, so two of them can't be in the same place.
//
//   LOTS[kind]           { w: [least, most], d: [least, most], k: how often, hide: she can get out of the street there, build(F, w, d, r, X) }
//   F                    on() of street.js: a goes along the street, y is up, and c is out toward the street. The street's edge is c = 0, and the lot goes back to -d
//   X                    what it's for: { m, part(name), run(a0, a1, kind), solid(a0, a1, c0, c1, h), wall(a0, a1, c0, c1), wins, post(a, y, c), look: { open, ajar }, gap(a0, a1) }
//   poster(F, a, y, c)   the one that's on everything. It's a sheet of paper with a black rectangle on it
import { house, run, gateway, garage, GAR, shrine, leafy, bush, pot, covered, truck, bicycle, pane, cooler, roofOn, pillar } from './street.js';
import { clamp } from './view.js';

const pick = (r, l) => l[Math.floor(r() * l.length)];
const WALLS = ['block', 'block', 'plaster', 'hedge', 'rails'];

// Around the back and the sides, so that there's always something behind the gate. It goes from the front to the back.
function around(F, w, d, X, { from = 0, h = 1.7, mat = 'block' } = {}) {
  for (const e of [-1, 1]) { F.box(mat, e * (w / 2 - 0.05), h / 2, -(from + d) / 2, 0.1, h, d - from, { foot: 0.7, sh: 0.9 }); X.wall(e * (w / 2 - 0.05) - 0.06, e * (w / 2 - 0.05) + 0.06, -d, -from); X.solid(e * (w / 2 - 0.05) - 0.05, e * (w / 2 - 0.05) + 0.05, -d, -from, h); }
  F.box(mat, 0, h / 2 + 0.1, -d + 0.05, w, h + 0.2, 0.1, { foot: 0.7, sh: 0.9 }); X.solid(-w / 2, w / 2, -d, -d + 0.1, h + 0.2);
}
const floor = (F, a0, a1, c0, c1, mat = 'sand', sh = 0.7, y = 0.004) => F.quad(mat, [a0, y, c1], [a1, y, c1], [a1, y, c0], [a0, y, c0], { sh });

export const LOTS = {
  // A wall, a gate in it, somewhere to put your bicycle, and the house at the back.
  walled: { w: [7, 10.4], d: [8.6, 10.4], k: 6, hide: true, build(F, w, d, r, X) {
    const h = w / 2; const kind = pick(r, WALLS); const g = (r() < 0.5 ? -1 : 1) * r() * Math.max(0, h - 2.5); const yard = 3.15; const old = r() < 0.35; floor(F, -h, h, -d, 0); X.run(-h, g - 1.3, kind); X.run(g + 1.3, h, kind); around(F, w, d, X, { from: 0.16 });
    const open = X.look.open > r() || X.look.hide; const Q = F.sub(g, 0, 0); gateway(Q, Q.to(open ? X.none : F.m), Q.to(open ? F.m : X.none), Q.to(X.part('porch', { on: r() < X.look.porch })), r); X.lampAt(g - 1.1, 1.75, 0.1, 1.5, 0.62, 'porch'); for (const e of [-1, 1]) X.wall(g + e * 1.1 - 0.2, g + e * 1.1 + 0.2, -0.75, 0); if (!open) X.wall(g - 0.95, g + 0.95, -0.38, -0.2); else X.gap(g - 0.9, g + 0.9, 1.9);
    house(F.sub(0, 0, -yard), w - 1.3, d - yard - 0.6, r, { kind: old ? 'old' : 'new', wins: X.wins, sides: false, open: X.look.open > r() ? 0.4 + r() * 0.6 : 0 }); X.solid(-h + 0.65, h - 0.65, -d + 0.6, -yard, 5.4); X.wall(-h, h, -yard - 0.4, -yard + 0.5); for (const e of [-1, 1]) if (Math.abs(g + e * 2.1) < h - 0.4) X.post(g + e * 1.75, 1.18, 0.02);
  } },
  // A new one with hardly anything in front of it.
  narrow: { w: [4.7, 6.8], d: [6.6, 9.2], k: 4, build(F, w, d, r, X) {
    const h = w / 2; const c = -1.15; floor(F, -h, h, -d, 0, 'plaster', 0.62); around(F, w, d, X, { from: 0.5 }); house(F.sub(0, 0, c), w - 1.25, d + c - 0.6, r, { kind: 'new', wins: X.wins, sides: false, open: X.look.open > r() ? 0.4 + r() * 0.6 : 0 }); X.solid(-h + 0.62, h - 0.62, -d + 0.6, c, 5.4); X.wall(-h, h, c - 0.3, c + 0.35);
    for (const e of [-1, 1]) for (let i = 0; i < 2; i++) if (r() < 0.7) pot(F, e * (h - 0.35 - i * 0.34), -0.3 - r() * 0.2, 0.1 + r() * 0.06, r, { tall: 0.3 + r() * 0.5 });
  } },
  // Wood, and it's right on the street. They've got pots in front of them.
  old: { w: [5, 7.8], d: [6.6, 9], k: 4, build(F, w, d, r, X) {
    const h = w / 2; const c = -0.5; floor(F, -h, h, -d, 0, 'plaster', 0.62); around(F, w, d, X, { from: 0.6, mat: 'shed' }); house(F.sub(0, 0, c), w - 1.25, d + c - 0.6, r, { kind: 'old', wins: X.wins, sides: false, open: X.look.open > r() ? 0.5 + r() * 0.5 : 0 }); X.solid(-h + 0.62, h - 0.62, -d + 0.6, c, 5.3); X.wall(-h, h, c - 0.3, c + 0.12);
    for (let i = 0; i < 3; i++) if (r() < 0.6) pot(F, (r() < 0.5 ? -1 : 1) * (h - 0.4 - i * 0.3), -0.2, 0.09 + r() * 0.06, r, { tall: 0.3 + r() * 0.5 });
  } },
  // A garage at one end of it, and the house at the other.
  garage: { w: [8.4, 10.4], d: [7.4, 9.6], k: 2.4, build(F, w, d, r, X) {
    const h = w / 2; const e = r() < 0.5 ? -1 : 1; const gw = GAR.w + 0.62; const a = e * (h - gw / 2 - 0.17); const up = X.look.open > 0 ? r() < 0.5 : r() < 0.3; floor(F, -h, h, -d, 0, 'plaster', 0.62); around(F, w, d, X, { from: 0.3 }); { const Q = F.sub(a, 0, -0.12); garage(Q, Q.to(up ? F.m : X.none), Q.to(up ? X.none : F.m), r); } X.solid(a - gw / 2, a + gw / 2, -5.3, -0.2, 3); if (!up) X.post(a, 1.25, -0.16);
    const rw = w - gw - 0.42; const b = -e * (h - 0.55 - (rw - 0.7) / 2); house(F.sub(b, 0, -1.15), rw - 0.7, d - 1.75, r, { kind: 'new', wins: X.wins, sides: false, open: X.look.open > r() ? 0.4 + r() * 0.6 : 0 }); X.solid(b - rw / 2 + 0.35, b + rw / 2 - 0.35, -d + 0.6, -1.15, 5.4); X.wall(-h, h, -1.4, -0.8); X.wall(a - gw / 2, a + gw / 2, -1.4, -0.1); pot(F, -e * (h - 0.35), -0.35, 0.14, r, { tall: 0.7 });
  } },
  // Three floors of it, with everybody's washing machine outside.
  flats: { w: [8, 10.4], d: [8.4, 10.4], k: 1.4, build(F, w, d, r, X) {
    const h = w / 2; const c = -2; floor(F, -h, h, -d, 0, 'asphalt', 1.1); X.run(-h, h - 2.4, pick(r, ['block', 'rails'])); around(F, w, d, X, { from: 0.16 }); house(F.sub(0, 0, c), w - 1.2, d + c - 0.6, r, { kind: 'flats', wins: X.wins, sides: false }); X.solid(-h + 0.6, h - 0.6, -d + 0.6, c, 8.1); X.wall(-h, h, c - 0.3, c + 0.1); for (let i = 0; i < 3; i++) bicycle(F.sub(-h + 1.2 + i * 0.6, 0, -1.05, Math.PI / 2 + (r() - 0.5) * 0.1)); X.post(0, 1.2, 0.02);
  } },
  // Somewhere to leave one car. She can get in beside it.
  yard: { w: [3.7, 5], d: [5.4, 6.6], k: 2, hide: true, build(F, w, d, r, X) {
    const h = w / 2; floor(F, -h, h, -d, 0, 'asphalt', 1.25); around(F, w, d, X, { from: 0, h: 1.75, mat: pick(r, ['block', 'slats', 'shed']) }); const e = r() < 0.5 ? -1 : 1; const a = e * (h - 1.0); const c = -d + 2.15; if (r() < 0.7) covered(F.sub(a, 0, c, Math.PI / 2)); else truck(F.sub(a, 0, c, -Math.PI / 2)); X.wall(a - 0.8, a + 0.8, c - 1.85, c + 1.85); X.solid(a - 0.7, a + 0.7, c - 1.7, c + 1.7, 1.2); X.wall(-h, h, -d, -d + 0.15); X.gap(-h, h, d - 0.4);
    F.box('gray', 0, 0.03, -d + 0.5, w - 0.4, 0.06, 0.14, { sh: 1.3 }); F.quad('plaster', [-e * 0.06 - 0.05, 0.008, -0.2], [-e * 0.06 + 0.05, 0.008, -0.2], [-e * 0.06 + 0.05, 0.008, -d + 0.7], [-e * 0.06 - 0.05, 0.008, -d + 0.7], { sh: 1.5 });
  } },
  // A shop that's been shut for years. There's nothing on the sign.
  store: { w: [4.6, 6.6], d: [6, 8.4], k: 2, build(F, w, d, r, X) {
    const h = w / 2; const H = 5.1; const b = w - 0.5; floor(F, -h, h, -d, 0, 'plaster', 0.62); around(F, w, d, X, { from: 0.4 }); F.box('plaster', 0, H / 2, (-0.35 - d + 0.6) / 2, b, H, d - 0.95, { sh: 0.8, faces: 'nsew' }); roofOn(F.sub(0, 0, -0.35), b, d - 0.95, H, 1.1, { kind: 'gable', o: 0.12 }); X.solid(-b / 2, b / 2, -d + 0.6, -0.35, H); X.wall(-h, h, -0.7, -0.22);
    F.quad('slats', [-b / 2 + 0.3, 0.05, -0.32], [b / 2 - 0.3, 0.05, -0.32], [b / 2 - 0.3, 2.3, -0.32], [-b / 2 + 0.3, 2.3, -0.32], { sh: 0.95 }); for (const a of [-b / 2 + 0.28, 0, b / 2 - 0.28]) F.box('gray', a, 1.18, -0.31, 0.07, 2.3, 0.06, { sh: 1.1 }); F.box('gray', 0, 0.03, -0.3, b - 0.5, 0.06, 0.1, { sh: 1.2 }); F.box('gray', 0, 2.42, -0.22, b - 0.3, 0.24, 0.3, { sh: 0.9, faces: 'nsewtb' });
    // An awning with its cloth gone, and a sign that's been painted over.
    for (let i = 0; i <= 4; i++) { const a = -b / 2 + 0.3 + i * (b - 0.6) / 4; F.limb('iron', [a, 2.62, -0.32], [a, 2.3, 0.35], 0.014, 0.014, { n: 5, sh: 2.2 }); } F.box('iron', 0, 2.3, 0.35, b - 0.55, 0.03, 0.03, { sh: 2.2 }); F.box('white', 0, 3.12, -0.27, b - 0.5, 0.72, 0.12, { sh: 0.55 }); for (const e of [-1, 1]) F.box('gray', e * (b / 2 - 0.27), 3.12, -0.26, 0.05, 0.76, 0.15, { sh: 1 }); pane(F.sub(0, 0, -0.35), 0, 3.75, 1.7, 0.95, r, { wins: X.wins }); cooler(F.sub(0, 0, -0.35), b / 2 - 0.6, 2.62, 0.02, r, { up: 0.8 }); X.post(-0.6, 1.3, -0.3); X.post(0.75, 1.36, -0.3);
  } },
  // A shrine no bigger than a cupboard, with trees behind it.
  shrine: { w: [2.3, 3], d: [3, 3.8], k: 1, one: true, build(F, w, d, r, X) {
    const h = w / 2; floor(F, -h, h, -d, 0, 'sand', 0.6, 0.01); for (const e of [-1, 1]) pillar(F, e * (h - 0.14), -0.14, 0.26, 1.7, 'plaster'); around(F, w, d, X, { from: 0.1, h: 1.55 }); shrine(F, r); F.tube('glow', 0.3, 0.56, -0.38, 0.035, 0.12, { seg: 8 }); F.tube('dark', 0.3, 0.63, -0.38, 0.05, 0.02, { seg: 8, sh: 4 }); X.lampAt(0.3, 0.75, -0.2, 0.5, 1.2); leafy(F, -0.3, -d + 0.8, 4.2, r, { k: 0.9 }); X.wall(-h, h, -0.7, -0.3);
  } },
  // Only a wall, with trees behind it.
  grove: { w: [2.6, 7], d: [1.7, 4], k: 1.6, build(F, w, d, r, X) {
    const h = w / 2; floor(F, -h, h, -d, 0, 'sand', 0.45); X.run(-h, h, pick(r, ['block', 'plaster', 'hedge'])); around(F, w, d, X, { from: 0.16, h: 1.4 }); for (let i = 0; i < w / 1.9; i++) { const a = -h + 0.95 + i * 1.8; if (Math.abs(a) > h - 0.7) continue; if (d > 2.6 && r() < 0.6) leafy(F, a, -d / 2 - 0.1, 3.4 + r() * 1.4, r, { k: Math.min(1, d / 3.4) }); else bush(F, a, 0.7, -d / 2 - 0.1, Math.min(1.7, d - 0.6), 1.5, r, { n: 5 }); } X.post(0, 1.2, 0.02);
  } },
};
// Where there's no room for anything: only a wall along the street, and nothing's behind it but the side of whatever's on the other street.
export function blank(F, w, r, X, kind = null) { X.run(-w / 2, w / 2, kind || pick(r, ['block', 'block', 'plaster']), 0.05); if (w > 2.4) X.post(0, 1.2, 0.07); }

// A sheet of paper with a black rectangle on it, and some lines under that. It's got tape on its corners.
export function poster(F, a, y, c, { rz = 0, k = 1, sh = 1, ry = 0 } = {}) {
  const Q = F.sub(a, 0, c, ry); const [w, h] = [0.42 * k, 0.594 * k]; const [cs, sn] = [Math.cos(rz), Math.sin(rz)]; const q = (mat, x0, x1, y0, y1, z, s) => { const p = (u, v) => [u * cs - v * sn, y + u * sn + v * cs, z]; Q.quad(mat, p(x0 * w, y0 * h), p(x1 * w, y0 * h), p(x1 * w, y1 * h), p(x0 * w, y1 * h), { sh: s }); };
  q('white', -0.5, 0.5, -0.5, 0.5, 0.004, 1.05 * sh); q('black', -0.4, 0.4, 0.36, 0.45, 0.007, 1); q('black', -0.27, 0.27, -0.14, 0.3, 0.007, 1); for (const [x, b] of [[0.38, -0.2], [0.3, -0.265], [0.36, -0.33], [0.2, -0.395]]) q('dark', -0.38, x, b - 0.018, b + 0.012, 0.007, 1.6); for (const [x, b] of [[-0.47, 0.48], [0.47, 0.48], [-0.47, -0.48], [0.47, -0.48]]) q('gray', x - 0.06, x + 0.06, b - 0.025, b + 0.025, 0.009, 1.7);
}
export const most = (l) => clamp(l, 0, 1);
