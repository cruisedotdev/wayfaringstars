// What can go off behind her under the stands (docs/khan/HORROR14.md §2, fright.js). Each of these goes into a room that's been made already, and late.js says which one.
//
//   loose[what](G, S, n) → { fresh, step, live, … } for more() (late.js), or null if there isn't any room for it in there. n.goes: whether it goes off
//     shutter    a steel shutter across a tunnel, and it's stuck halfway down. The chain's still swinging. She has to duck, and a few steps later it comes down
//     speaker    a loudspeaker that's hanging from its own cable. The closer she gets the louder it hums, and right under it it's quiet. Then there's a second of the fanfare
//     chairs     far too many folding chairs in one stack, with an open one on top of it, and that one keeps slipping. It goes over when she's past it
//   HOSTS        which rooms they can be in
//
// What doesn't go off looks and sounds the same, up to where it would.
import { mat4 } from './gl.js';
import { cord, ring } from './models.js';
import { make, bake, across, shutter, put, shadow, from, once, EVEN, block, TW, TH } from './stands.js';
import { snd } from './snd.js';
import { ready, bang } from './fright.js';
import { clamp, ease, bearing, dist, panOf } from './view.js';

export const HOSTS = { shutter: [], speaker: ['tunnel', 'concourse', 'kitchenway', 'oval'], chairs: ['tunnel'] };
const TOP = { tunnel: TH, concourse: 3.05, kitchenway: 2.65, oval: 2.6 };
const PI = Math.PI; const TAU = PI * 2;
const lampsIn = (S) => Object.assign(S.lights.map((l) => ({ ...l })), { amb: S.env.amb });
// The way through it, as points that are 0.1 m apart: [x, z, how far, dx, dz].
function path(S) { const l = [[0, 0], ...S.way({ cam: { x: 0, z: 0 } })]; const out = []; let sum = 0; for (let i = 1; i < l.length; i++) { const [dx, dz] = [l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]]; const d = Math.hypot(dx, dz); if (d < 1e-3) continue; for (let t = 0; t < d; t += 0.1) out.push([l[i - 1][0] + dx * t / d, l[i - 1][1] + dz * t / d, sum + t, dx / d, dz / d]); sum += d; } return Object.assign(out, { long: sum }); }
const inBox = (w, x, z, k = 0) => { const [dx, dz] = [x - w.x, z - w.z]; const [c, s] = [Math.cos(w.ry || 0), Math.sin(w.ry || 0)]; return Math.abs(dx * c - dz * s) < w.hw + k && Math.abs(dx * s + dz * c) < w.hd + k; };
const taken = (S, x, z, k = 0) => S.walls.some((w) => inBox(w, x, z, k));
// How far it is to the first thing that way, up to 5 m, and what that is.
const reach = (S, x, z, dx, dz) => { for (let d = 0.05; d < 5; d += 0.05) { const w = S.walls.find((q) => inBox(q, x + dx * d, z + dz * d)); if (w) return [d, w]; } return [9, null]; };
// The middle of it comes first, and then what's further and further away from there. Not in the first 4 m, and there are at least 3.5 m left after it.
const middle = (p, k = 0.5) => p.filter((q) => q[2] > 4 && q[2] < p.long - 3.5).sort((a, b) => Math.abs(a[2] - p.long * k) - Math.abs(b[2] - p.long * k));
// How far past it she is, along the way that she was going when she got to it. Less than nothing: she isn't there yet.
const past = (cam, x, z, dx, dz) => (cam.x - x) * dx + (cam.z - z) * dz;
const looking = (E, x, z) => Math.abs(bearing(E.cam, x, z)) < 1.15;

export const loose = {
  shutter(G, S, n) {
    const L = lampsIn(S); const p = path(S); const [W, OPEN, HOLE] = [TW - 0.2, 1.36, 2.18]; const near = (z, k) => S.lights.some((l) => Math.abs(l.z - z) < k + (l.long ? l.long / 2 - 0.4 : 0)) || S.clocks.some((c) => Math.abs(c.z - z) < 0.7); const q = middle(p, 0.46).find(([, z]) => !near(z, 0.65) && ![-1, 1].some((e) => [0, 0.45, 0.9].some((a) => [-0.3, 0, 0.3].some((c) => taken(S, e * (TW - 0.12 - a), z + c))))); if (!q) return null; const Z = q[1];
    // The wall that it's in, on both sides, and the rails.
    const m = make(); for (const f of [-1, 1]) { across(m, Z + f * 0.13, -TW, TW, TH, f, { skin: n.o.skin || 'raw', holes: [[-W, W, 0, HOLE]] }); m.box('enamel', 0, HOLE + 0.16, Z + f * 0.24, 2 * W + 0.3, 0.32, 0.22, { sh: 0.9 }); } for (const e of [-1, 1]) { m.box('concrete', e * W, HOLE / 2, Z, 0.012, HOLE, 0.26, { sh: 0.9, faces: 'ew' }); for (const f of [-1, 1]) m.box('steel', e * (W - 0.035), HOLE / 2, Z + f * 0.045, 0.07, HOLE, 0.02, { sh: 0.75 }); } m.box('concrete', 0, HOLE, Z, 2 * W, 0.012, 0.26, { sh: 0.8, faces: 'b' }); m.box('steel', 0, 0.004, Z, 2 * W, 0.008, 0.12, { sh: 1.2, faces: 'nsewt' }); S.items.push(G.mesh(bake(m, L))); for (const e of [-1, 1]) S.walls.push(block(e * W, e * (TW + 0.02), Z - 0.14, Z + 0.14));
    const slats = once(G, 'fallen', () => { const k = make(); for (const f of [0, PI]) shutter(k, (a, y, c) => [f ? -a : a, y, f ? -c : c], f, 2 * W - 0.06, 0, HOLE, { box: false }); k.box('dark', 0, 0.012, 0, 2 * W - 0.08, 0.03, 0.05, { sh: 3 }); return G.mesh(bake(k, EVEN())); }); const it = put(slats, L, 0, Z, 0, { h: 0.9 }); S.items.push(it);
    // The chain that it's pulled up by, in a loop, and it hangs from the box.
    const cx = (n.o.seed % 2 ? 1 : -1) * (W - 0.24); const links = once(G, 'links', () => { const k = make(); const l = 1.42; for (const e of [-1, 1]) for (let i = 0; i < 47; i++) k.box('iron', e * 0.045 + (i > 43 ? -e * (i - 43) * 0.008 : 0), -i * l / 47 - 0.015, 0, i % 2 ? 0.006 : 0.017, 0.034, i % 2 ? 0.017 : 0.006, { sh: 2.8 }); for (let i = 0; i < 4; i++) k.box('iron', -0.02 + i * 0.013, -l - 0.004, 0, 0.016, 0.017, 0.008, { sh: 2.8 }); return G.mesh(bake(k, EVEN())); }); const chain = put(links, L, cx, Z + 0.37, 0, { y: HOLE, h: 1.2 }); S.items.push(chain); const clink = from('chains', cx, Z + 0.4, 0.9);
    const gate = block(-W, W, Z - 0.07, Z + 0.07); let y = OPEN; let t = 0; let state = 0; let sway = 0; const set = () => { it.m = mat4.at(0, y, Z); const a = sway * Math.sin(S.t * 3.1); chain.m = mat4.at(cx, HOLE, Z + 0.37, 0.4 * a, a * 0.35, a); };
    const eye = S.eye; S.eye = (x, z) => { const e = eye?.call(S, x, z) ?? 1.5; return state ? e : Math.min(e, 1.5 - 0.44 * (1 - ease((Math.abs(z - Z) - 0.3) / 0.75))); };
    return { shutter: { z: Z, x: cx }, fresh() { const i = S.walls.indexOf(gate); if (i >= 0) S.walls.splice(i, 1); y = OPEN; state = 0; t = 0; sway = 0.13; set(); }, leave() { clink.stop(0.5); },
      live(E, dt) { sway = E.calm ? 0 : state ? sway * Math.exp(-dt / 2.6) : 0.055 + (sway - 0.055) * Math.exp(-dt / 14);
        if (state === 1) { t += dt; const u = clamp(t / 0.44, 0, 1); y = OPEN * (1 - u ** 1.7); if (u >= 1) { state = 2; t = 0; sway = 0.42; } } else if (state === 2 && t < 1) { t += dt; y = E.calm ? 0 : 0.035 * Math.abs(Math.sin(t * 15)) * Math.exp(-t * 7); } set(); },
      step(E) { clink.set(E, clamp(sway / 0.13, 0.3, 1.6)); if (!n.goes || state) return; const d = Z - E.cam.z; if (d < 2.4 || d > 9 || (looking(E, 0, Z) && d < 5) || !ready(E)) return; state = 1; t = 0; S.walls.push(gate); E.rewall(); bang(E, 'shutter', 'shutfall', 0, Z, { v: 2.3, at: 0.44, kick: { y: 0.18, f: -0.15, pitch: 0.36, roll: 0.14 } }); } };
  },

  speaker(G, S, n) {
    const L = lampsIn(S); const H = TOP[n.kind]; const p = path(S); const spot = middle(p, n.kind === 'kitchenway' ? 0.75 : 0.52).map(([x, z, , dx, dz], i) => { const e = (i + n.o.seed) % 2 ? 1 : -1; return [x - dz * e * 0.42, z + dx * e * 0.42, dx, dz]; }).find(([x, z]) => !taken(S, x, z, 0.35) && !S.lights.some((l) => l.y > 1.5 && dist(l, x, z) < 1.1) && !S.clocks.some((c) => dist(c, x, z) < 0.9)); if (!spot) return null; const [X, Z, dx, dz] = spot; const drop = H - 2.02; const ry = Math.atan2(-dx, -dz) + PI;
    // What's still screwed to the ceiling, and the horn. It hangs crooked, because it's hanging from its cable.
    const m = make(); m.box('iron', X, H - 0.008, Z, 0.16, 0.016, 0.1, { sh: 2, faces: 'nsewb' }); m.box('iron', X + 0.05, H - 0.07, Z, 0.012, 0.12, 0.05, { sh: 2, rz: 0.35 }); m.tube('dark', X, H - 0.02, Z, 0.022, 0.03, { seg: 8, sh: 4 }); S.items.push(G.mesh(bake(m, L)));
    const horn = once(G, `horn${Math.round(drop * 100)}`, () => { const k = make(); const l = drop; cord(k, 'dark', [[0, 0, 0], [0.012, -l * 0.3, 0.008], [-0.01, -l * 0.65, -0.006], [0, -l + 0.06, 0], [0.01, -l + 0.02, -0.03]], 0.009, { sh: 5, n: 6 }); cord(k, 'dark', [[0.004, -0.02, 0.01], [0.05, -0.12, 0.03], [0.045, -0.2, 0.05]], 0.006, { sh: 5, n: 5 });
      const T = (r, c) => ring(20, (t) => { const a = 0.55; const y = r * Math.sin(t); return [r * Math.cos(t), -l + y * Math.cos(a) - c * Math.sin(a), y * Math.sin(a) + c * Math.cos(a)]; }); k.loft('enamel', [[0.03, -0.2], [0.06, -0.19], [0.066, -0.06], [0.05, -0.05], [0.055, 0], [0.08, 0.08], [0.125, 0.15], [0.185, 0.2], [0.192, 0.205]].map(([r, c]) => T(r, c)), { sh: 1.25, ends: '0' }); k.loft('dark', [[0.186, 0.203], [0.12, 0.14], [0.075, 0.07], [0.045, 0.0]].map(([r, c]) => T(r, c)), { sh: [5, 3.4, 2, 1], ends: '1' }); k.loft('enamel', [[0.044, 0.02], [0.05, 0.07], [0.03, 0.1]].map(([r, c]) => T(r, c)), { sh: 1, ends: '1' }); return G.mesh(bake(k, EVEN())); }); const it = put(horn, L, X, Z, ry, { y: H, h: -0.9, k: 1.2 }); S.items.push(it);
    let state = 0; let t = 0; let k = 0; let sway = 0.05; let lean = 0; const hiss = from('crackling', X, Z, 1.7); const set = () => { const a = sway * Math.sin(S.t * 2.7); it.m = mat4.at(X, H, Z, ry + 0.5 * sway * Math.sin(S.t * 1.13), lean + a * 0.5, a); };
    return { speaker: { x: X, z: Z }, fresh() { state = 0; t = 0; k = 0; sway = 0.05; lean = 0; set(); }, leave() { hiss.stop(0.3); }, live(E, dt) { if (E.calm) { sway = 0; } else sway = 0.045 + (sway - 0.045) * Math.exp(-dt / 2.2); lean *= Math.exp(-dt * 3); set(); },
      step(E, dt) {
        // Louder and louder, and when she's right under it there's nothing. After that it either stays quiet, or it isn't.
        const d = dist(E.cam, X, Z); const on = past(E.cam, X, Z, dx, dz); if (state === 0 && d < 1.35) state = 1; const to = state === 0 ? clamp(1.35 - d * 0.12, 0.12, 1) ** 1.5 : state === 1 || state === 3 ? 0 : 0.5; k += (to - k) * (1 - Math.exp(-dt * (to < k ? 26 : 2.2))); hiss.set(E, k); t += dt;
        if (state === 1 && !n.goes && on > 4.2) state = 2; if (state !== 1 || !n.goes || on < 2.3 || on > 9 || (looking(E, X, Z) && on < 4.6) || !ready(E)) return;
        state = 3; sway = E.calm ? 0 : 0.5; lean = E.calm ? 0 : -0.35; bang(E, 'speaker', 'blast', X, Z, { v: 2.15, kick: { y: 0.15, f: -0.14, pitch: 0.4, roll: 0.16 } });
      } };
  },

  chairs(G, S, n) {
    // Next to a wall that's straight for long enough, with nothing else there, and she can still get past when they're all on the floor.
    const L = lampsIn(S); const [LOW, DEEP, GO] = [0.5, 1.02, 2.3]; let at = null; for (const [x, z, , dx, dz] of middle(path(S), 0.52)) { for (const e of n.o.seed % 2 ? [1, -1] : [-1, 1]) { const [ox, oz] = [-dz * e, dx * e]; const [d, w] = reach(S, x, z, ox, oz); if (!w || Math.max(w.hw, w.hd) < 1.5 || d < 1) continue; const [bx, bz] = [x + ox * d, z + oz * d]; let ok = true; for (let a = -0.6; a <= GO && ok; a += 0.2) { const [qx, qz] = [bx - dx * a, bz - dz * a]; if (!taken(S, qx + ox * 0.08, qz + oz * 0.08)) ok = false; for (let c = 0.1; c < DEEP + 1.15 && ok; c += 0.15) if (taken(S, qx - ox * c, qz - oz * c)) ok = false; } if (ok) { at = { x: bx, z: bz, dx, dz, ox, oz }; break; } } if (at) break; } if (!at) return null;
    // a: back along the way that she came, b: out from the wall. P gives where that is.
    const { dx, dz, ox, oz } = at; const P = (a, b) => [at.x - dx * a - ox * b, at.z - dz * a - oz * b]; const face = Math.atan2(-ox, -oz); const [sx, sz] = P(0, 0.27); const one = once(G, 'flatchair', () => { const k = make(); for (const s of [-1, 1]) cord(k, 'iron', [[-0.43, 0.012, s * 0.2], [0.38, 0.012, s * 0.2], [0.43, 0.012, s * 0.165]], 0.013, { sh: 3.2, n: 7 }); for (const s of [-1, 1]) cord(k, 'iron', [[-0.4, 0.028, s * 0.18], [0.12, 0.028, s * 0.18]], 0.009, { sh: 2.4, n: 6 }); k.pad('leather', 0.32, 0.018, 0, 0.17, 0.022, 0.38, { r: 0.008, sh: 2.4 }); k.pad('leather', -0.03, 0.024, 0, 0.36, 0.024, 0.37, { r: 0.008, sh: 2.1 }); k.box('iron', -0.33, 0.014, 0, 0.014, 0.014, 0.4, { sh: 2.4 }); return G.mesh(bake(k, EVEN())); });
    // And one that's open, on top of all of them.
    const open = once(G, 'openchair', () => { const k = make(); for (const s of [-1, 1]) { cord(k, 'iron', [[-0.2, 0.012, s * 0.2], [0.13, 0.62, s * 0.2], [0.21, 0.84, s * 0.2], [0.215, 0.87, s * 0.16]], 0.013, { sh: 3.2, n: 7 }); cord(k, 'iron', [[0.24, 0.012, s * 0.18], [-0.16, 0.44, s * 0.18]], 0.012, { sh: 3, n: 7 }); } for (const [x, y, w] of [[-0.18, 0.05, 0.4], [0.21, 0.05, 0.36], [0.215, 0.87, 0.32]]) k.box('iron', x, y, 0, 0.018, 0.018, w, { sh: 3 }); k.pad('leather', -0.02, 0.45, 0, 0.38, 0.03, 0.38, { r: 0.01, sh: 2.3 }); k.pad('leather', 0.185, 0.76, 0, 0.03, 0.18, 0.4, { rz: -0.24, r: 0.01, sh: 2.4 }); return G.mesh(bake(k, EVEN())); });
    let seed = n.o.seed * 7 + 3; const r = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return (seed >>> 8) % 10000 / 10000; }; const STEP = 0.052; const all = []; const N = 30; const [cr, sr] = [Math.cos(face), Math.sin(face)];
    // Each one's put down a little further off than the one under it.
    let lean = 0; for (let i = 0; i < N; i++) { const h = i / N; lean += (r() - 0.42) * 0.011; const it = put(one, L, sx, sz, face, { h: Math.min(1.7, i * STEP) }); S.items.push(it); const s = { it, i, a: lean + (r() - 0.5) * 0.03 * h, b: (r() - 0.5) * 0.05 * (0.3 + h), y: i * STEP, turn: (r() - 0.5) * (0.05 + 0.2 * h) + (i % 2 ? PI : 0), va: 0.5 + 1.75 * h + r() * 0.5, vb: (r() - 0.35) * 1.1 * (0.3 + h), spin: (r() - 0.5) * 7, roll: 1.5 + r() * 4.5, late: (1 - h) * 0.2 + r() * 0.05, down: r() * 0.13 }; s.loose = i * STEP > LOW; all.push(s); }
    const top = { it: put(open, L, sx, sz, face, { h: 1.7 }), a: lean + 0.03, b: 0.02, y: N * STEP - 0.012, turn: 0.55 * (r() < 0.5 ? 1 : -1), loose: true }; S.items.push(top.it);
    const over = all[N - 1]; const place = (s, a, b, y, ry, rz = 0, rx = 0) => { const [x, z] = P(a, 0.27 + b); s.it.m = mat4.at(x, y, z, face + ry, rx, rz); }; const dim = make(); shadow(dim, sx, sz, 1.1, 0.75, { ry: face }); S.items.push(G.mesh(dim, { decal: true })); { const [x, z] = P(0, 0.25); S.walls.push({ x, z, hw: 0.46, hd: 0.26, ry: face }); } const pile = (() => { const [x, z] = P(GO / 2 + 0.25, DEEP / 2 - 0.02); return { x, z, hw: GO / 2, hd: DEEP / 2, ry: face }; })();
    let state = 0; let t = 0; let slid = 0; let to = 0; let next = 1.5; const G0 = 9.8; const sits = () => place(top, top.a + slid, top.b, top.y, top.turn, 0.05, -0.04); const lie = () => { sits(); for (const s of all) place(s, s.a + (s === over ? slid : 0), s.b, s.y, s.turn); };
    // Where one of them is, some time after they've started to go: it slides off, it falls, and then it lies there.
    const fall = (s, u) => { const v = u - s.late; if (v <= 0) { place(s, s.a, s.b, s.y, s.turn); return; } const T = Math.sqrt(2 * Math.max(0.02, s.y - s.down) / G0); const f = Math.min(v, T); const w = clamp((v - T) / 0.32, 0, 1); const a = s.a + s.va * (f + 0.32 * T * (1 - (1 - w) ** 2)); const b = clamp(s.b + s.vb * (f + 0.2 * T * (1 - (1 - w) ** 2)), -0.03, DEEP - 0.5); const y = v < T ? s.y - G0 * f * f / 2 : s.down + 0.09 * Math.abs(Math.sin(w * PI)) * (1 - w); const flat = v < T ? 1 : 1 - w; place(s, Math.min(a, GO - 0.1), b, y, s.turn + s.spin * 0.27 * (f + 0.3 * w), 0.5 * s.roll * f * flat * (s.turn > 1 ? 1 : -1), 0.12 * s.spin * f * flat); };
    // The open one goes over backwards, and it ends up on its side.
    const tip = (u) => { const T = Math.sqrt(2 * (top.y - 0.12) / G0) + 0.12; const v = Math.min(u, T); const w = clamp((u - T) / 0.4, 0, 1); const y = u < T ? top.y - G0 * Math.max(0, v - 0.12) ** 2 / 2 : 0.2 + 0.12 * Math.sin(w * PI) * (1 - w); const q = ease(u / (T + 0.3)); place(top, Math.min(GO - 0.25, top.a + slid + 2.5 * v + 0.35 * w), clamp(0.02 + 0.5 * v, 0, DEEP - 0.55), Math.max(0.2 * q, y), top.turn + 1.1 * q, 0.05 + 1.0 * v * (1 - q), -1.5 * q); };
    return { chairs: { x: sx, z: sz }, fresh() { const i = S.walls.indexOf(pile); if (i >= 0) S.walls.splice(i, 1); state = 0; t = 0; slid = to = 0; next = 1.5; lie(); },
      live(E, dt) { if (state === 1 && t < 2.4) { t += E.calm ? 9 : dt; tip(t); for (const s of all) if (s.loose) fall(s, t); } },
      step(E, dt) {
        const d = dist(E.cam, sx, sz); if (state) return; if (d < 9 && (next -= dt) < 0 && slid < 0.15) { next = 1.7 + Math.random() * 2.1; to = slid + 0.012 + Math.random() * 0.016; snd.play('slipping', { v: 1.5 * clamp(1.5 / (1 + d * 0.4), 0.2, 1), pan: panOf(bearing(E.cam, sx, sz)) }); } if (slid < to) { slid = Math.min(to, slid + dt * 0.045); place(over, over.a + slid, over.b, over.y, over.turn); sits(); }
        const on = past(E.cam, sx, sz, dx, dz); if (!n.goes || on < 1.9 || on > 9 || (looking(E, sx, sz) && on < 4.4) || !ready(E)) return; state = 1; t = 0; S.walls.push(pile); E.rewall(); bang(E, 'chairs', 'topple', sx, sz, { v: 1.45, kick: { y: 0.1, f: -0.1, pitch: 0.24, roll: 0.1 }, scare: 0.75 });
      } };
  },
};
