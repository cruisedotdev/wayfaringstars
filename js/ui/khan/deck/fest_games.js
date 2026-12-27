// The three games at the festival (Agnes Khan's horror; docs/khan/HORROR18.md). There's one thing of hers at each of them, and nobody's running it.
//
//   game(E, s, id, add) → g        what's there, for stall s. id: what of hers can be won. add(it): it's in the place from now on
//   PLAY[kind]                     { name, go, stand, pitch, free, start(E, g), stop(E, g), act(E, g), step(E, g, dt) → true once it's hers, idle(E, g, dt), near(g) }     name: what it says on the button
//   local(s)                       { at(a, y, c) → [x, y, z], in(x, z) → [a, c] }: from a stall's own meters to the place's, and back
//
// After three misses she looks away for a moment, to get another one, and when she looks back somebody's put it closer. After that nobody can miss.
import { snd } from '../snd.js';
import { mat4 } from '../gl.js';
import { mesh } from '../places.js';
import { kit } from '../curb.js';
import { gentle, wrap } from '../view.js';
import { dice } from '../shape.js';
import { mix, clamp, ease } from './fest_kit.js';
import { thing, ring, gun, corkOf, scoop, ball, TUB } from './fest_stalls.js';

const PI = Math.PI; const TAU = PI * 2;
export const local = (s) => { const [c, n] = [Math.cos(s.ry), Math.sin(s.ry)]; return { at: (a, y, z) => [s.a + a * c + z * n, y, s.c - a * n + z * c], in: (x, z) => { const [dx, dz] = [x - s.a, z - s.c]; return [dx * c - dz * n, dx * n + dz * c]; } }; };
const one = (G, f) => { const m = mesh(); f(kit(m)); return G.mesh(m); };
// Something that nobody'd miss, to have next to hers: a tin, a box of caramels, a bottle, a top.
const TOYS = [(k) => { k.lathe('chrome', [[0, 0.036], [0.004, 0.039], [0.1, 0.039], [0.104, 0.036], [0.1035, 0.0004]], { seg: 14, sh: 1.1 }); k.lathe('white', [[0.025, 0.0394], [0.08, 0.0394]], { seg: 14, sh: 0.8 }); }, (k) => { k.block('card', 0, 0.06, 0, 0.09, 0.12, 0.045, { r: 0.004, sh: 1.5 }); k.box('dark', 0, 0.065, 0.0232, 0.06, 0.05, 0.001, { sh: 3, skip: 'newtb' }); }, (k) => { k.block('white', 0, 0.06, 0, 0.09, 0.12, 0.045, { r: 0.004, sh: 1 }); k.box('dark', 0, 0.085, 0.0232, 0.07, 0.018, 0.001, { sh: 3, skip: 'newtb' }); k.box('dark', 0, 0.04, 0.0232, 0.04, 0.03, 0.001, { sh: 3, skip: 'newtb' }); }, (k) => { k.lathe('glaze', [[0, 0.03, 0.5], [0.08, 0.03, 0.7], [0.1, 0.014, 0.8], [0.14, 0.013, 1]], { seg: 9, sh: 0.8 }); k.lathe('dark', [[0.138, 0.015], [0.152, 0.015], [0.153, 0.0004]], { seg: 7, sh: 4 }); }];

export function game(E, s, id, add) {
  const { G } = E; const W = local(s); const g = { s, W, kind: s.kind, id, miss: 0, close: false, t: 0, fly: null, rest: [] }; const hide = (it) => { it.on = false; add(it); return it; };
  const card = (a, y, c) => { const it = one(G, (k) => k.block('paper', 0, 0.16, 0, 0.36, 0.34, 0.008, { r: 0.002, sh: 1 })); add(it); const [x, yy, z] = W.at(a, y, c); it.m = mat4.at(x, yy, z, s.ry, -0.12); }; const T = g.thing = thing(G, id); for (const it of T.items) add(it); const o = g.hers = { a: 0, y: 0, c: 0, ry: 0, rx: 0, rz: 0, th: 0, w: 0, mine: true, wide: T.wide, tall: T.tall, hits: 2, its: T.items.map((it) => ({ it, m0: it.m || mat4.at() })) };
  const body = (q) => { q.place = () => { const back = Math.sin(Math.abs(q.th)) * 0.04; const [x, y, z] = W.at(q.a, q.y + back, q.c); const M = mat4.at(x, y, z, s.ry + q.ry, q.rx + q.th, q.rz || 0); for (const e of q.its) e.it.m = mat4.mul(M, e.m0); }; q.show = (on) => { for (const e of q.its) e.it.on = on; }; q.place(); return q; }; body(o);
  if (s.kind === 'rings') {
    g.ring = hide(ring(G)); g.pile = Array.from({ length: 5 }, (_, i) => { const it = { ...g.ring, on: true }; const [x, y, z] = W.at(0.98 + 0.012 * dice(i, 1), 0.873 + i * 0.023, -0.2); it.m = mat4.at(x, y, z, i * 1.3, 0.03 * (dice(i, 3) - 0.5)); add(it); return it; }); g.left = Array.from({ length: 5 }, () => hide({ ...g.ring }));
    const peg = one(G, (k) => { k.block('plank', 0, 0.012, 0, 0.13, 0.024, 0.12, { r: 0.004, sh: 1.2 }); k.rod('straw', [[0, 0.02, 0], [0, 0.18, 0]], 0.014, { n: 7, sh: 1.8 }); k.lathe('white', [[0.165, 0.02], [0.18, 0.022], [0.196, 0.014], [0.2, 0.0004]], { seg: 9, sh: 1.6 }); }); const at = 1 + (s.seed % 3);
    g.pegs = [-0.76, -0.38, 0, 0.38, 0.76].map((a, i) => { const it = { ...peg }; add(it); const p = { a, it, y: 0.755, c: -0.93, th: 0, w: 0, place() { const [x, y, z] = W.at(a, p.y, p.c); it.m = mat4.at(x, y, z, s.ry, p.th); } }; p.place(); if (i === at) { p.has = o; Object.assign(o, { a, y: 0.757, c: -1.2, ry: id === 'pillow' ? 0 : id === 'photo' ? 0 : 0.12 }); if (id === 'photo') { o.y = 0.9; o.rx = -0.12; } else card(a, 0.757, -1.33); o.place(); } else { const toy = one(G, TOYS[i % 4]); add(toy); const [x, y, z] = W.at(a, 0.757, -1.17); toy.m = mat4.at(x, y, z, s.ry + 0.3 * (dice(i, 2) - 0.5)); } return p; });
  } else if (s.kind === 'cork') {
    g.gun = gun(G); g.lies = { ...g.gun }; add(g.lies); { const [x, y, z] = W.at(0.1, 0.885, -0.22); g.lies.m = mat4.at(x, y, z, s.ry + 1.35, 0, PI / 2); } g.cork = hide(corkOf(G)); for (let i = 0; i < 9; i++) { const it = { ...g.cork, on: true }; const [x, y, z] = W.at(-0.55 + 0.05 * (i % 3) + 0.014 * dice(i, 2), 0.878 + 0.026 * Math.floor(i / 7), -0.16 - 0.045 * (Math.floor(i / 3) % 3)); it.m = mat4.at(x, y, z, i, PI / 2 * (i % 2)); add(it); }
    const up = s.seed % 2; Object.assign(o, { a: up ? 0.4 : -0.42, y: up ? 1.42 : 1.02, c: -1.22, ry: 0 }); o.place(); if (id !== 'photo') card(o.a, o.y, -1.33); g.tins = [[-0.95, 1.02], [-0.08, 1.02], [0.3, 1.02], [0.62, 1.02], [0.95, 1.02], [-0.92, 1.42], [-0.55, 1.42], [-0.18, 1.42], [0.88, 1.42]].filter(([a, y]) => y !== o.y || Math.abs(a - o.a) > 0.2).map(([a, y], i) => { const it = one(G, TOYS[i % 4]); add(it); return body({ tin: true, a, y, c: -1.2, rx: 0, ry: 0.25 * (i % 3 - 1), th: 0, w: 0, wide: 0.09, tall: 0.13, hits: 1, its: [{ it, m0: mat4.at() }] }); });
  } else {
    g.net = [scoop(G, false), scoop(G, true)].map(hide); g.balls = Array.from({ length: 11 }, (_, i) => { const it = ball(G, i); add(it); return { it, r: [0.17, 0.33, 0.47, 0.42][i % 4], t: i * 0.71 + (i % 4) * 0.4, spin: i }; }); Object.assign(o, { r: 0.33, t: 2.4 }); // It's on a white plastic tray, or she'd never see it in there.
    { const it = one(G, (k) => k.lathe('white', [[-0.012, 0.0004], [-0.012, 0.085], [0.006, 0.1], [0.008, 0.096], [-0.004, 0.08], [-0.004, 0.0004]], { seg: 16, sh: 1 })); add(it); if (T.float) for (const e of o.its) e.m0 = mat4.mul(mat4.at(0, T.float[1], 0, 0, T.float[0]), e.m0); o.its.push({ it, m0: mat4.at() }); }
    // Rings on the water, and drops. The spare scoops are on a box at the side.
    const wave = one(G, (k) => k.lathe('ice', [[0, 0.93, 0.6], [0.02, 0.97, 1.4], [0, 1, 0.6]], { seg: 26, sh: 0.8 })); g.waves = Array.from({ length: 5 }, () => ({ it: hide({ ...wave }), t: 9 })); const drop = one(G, (k) => k.lathe('ice', [[-0.006, 0.0004], [-0.002, 0.005], [0.004, 0.0035], [0.01, 0.0004]], { seg: 5, sh: 1.3 })); g.drops = Array.from({ length: 6 }, () => ({ it: hide({ ...drop }), t: 9 }));
    g.wave = (a, c) => { const w = g.waves.reduce((p, q) => (q.t > p.t ? q : p)); Object.assign(w, { t: 0, a, c }); };
    { const [x, , z] = W.at(0.92, 0, 0.02); const box = one(G, (k) => { k.block('card', 0, 0.3, 0, 0.36, 0.6, 0.3, { r: 0.008, sh: 1.1 }); k.box('dark', 0, 0.42, 0.1505, 0.2, 0.05, 0.001, { sh: 3, skip: 'newtb' }); }); add(box); box.m = mat4.at(x, 0, z, s.ry + 0.1); } for (let i = 0; i < 4; i++) { const it = { ...g.net[0], on: true }; const [x, y, z] = W.at(0.86 + 0.04 * i, 0.612 + 0.012 * i, -0.04); it.m = mat4.at(x, y, z, s.ry - 0.3 + i * 0.28); add(it); }
    PLAY.scoop.idle(E, g, 0);
  } return g;
}
function missed(E, g, say = null) { g.miss += 1; if (say) E.S.say(say, { ms: 2400 }); if (g.miss >= 3 && !g.close) g.turn = { t: 0, yaw: E.cam.yaw, pitch: E.cam.pitch }; }
// Something that's been put down hard on a table: it rolls around on its edge, faster and faster, until it's lying flat.
const settle = (t, k = 1) => { const a = 0.3 * k * Math.exp(-t * 3.4); const p = t * (10 + 16 * t); return [a * Math.cos(p), a * Math.sin(p)]; };

export const PLAY = {
  // The ring goes from one side to the other in front of her, and it's thrown at whatever's behind it from where she's standing (line: how much smaller that is up close).
  rings: { name: 'THROW', go: 'PICK UP A RING', stand: 0.5, pitch: -0.3,
    start(E, g) { g.t = 0; g.fly = null; g.ring.on = true; g.pile[4].on = false; snd.play('rings', { v: 0.4 }); }, stop(E, g) { g.ring.on = false; g.pile[4].on = true; },
    line: (g) => (g.close ? 0.756 : 0.434), a: (g) => (g.close ? 0.55 : 0.9) * Math.sin(g.t * (g.close ? 0.6 : gentle() ? 0.72 : 0.92)),
    act(E, g) { if (g.fly) return; const a = this.a(g); const peg = g.pegs.reduce((q, p) => (Math.abs(p.a - a) < Math.abs(q.a - a) ? p : q)); const off = Math.abs(peg.a - a); const wide = g.close ? 0.17 : gentle() ? 0.135 : 0.1; g.fly = { t: 0, a, peg, how: off < wide ? 'on' : off < wide + 0.055 ? 'rim' : 'off', side: Math.sign(a - peg.a) || 1 }; },
    step(E, g, dt) {
      const at = (a, y, c, rx = 0, rz = 0, ry = 0) => { const [x, yy, z] = g.W.at(a, y, c); g.ring.m = mat4.mul(mat4.at(x, yy, z, g.s.ry, rx, rz), mat4.at(0, 0, 0, ry)); }; for (const p of g.pegs) if (p.w || p.th) { p.w += (-420 * p.th - 9 * p.w) * dt; p.th += p.w * dt; if (Math.abs(p.th) < 1e-3 && Math.abs(p.w) < 0.02) p.th = p.w = 0; p.place(); }
      const f = g.fly; if (!f) { g.t += dt; at(this.a(g) * this.line(g), 1.16 + 0.012 * Math.sin(g.t * 3.1), -0.12, 0.42 + 0.05 * Math.sin(g.t * 2.2), -0.24 * Math.cos(g.t * 0.92), g.t * 0.3); return false; }
      f.t += dt; const { peg } = f; const from = f.a * this.line(g); const WIND = 0.17; const T = 0.56; if (f.t < WIND) { const k = ease(f.t / WIND); at(from, 1.16 - 0.06 * k, 0.12 * (k - 1), 0.42 + 0.4 * k, 0, 0); return false; }
      if (!f.gone) { f.gone = true; snd.play('festthrow', { v: 0.35 }); } const u = Math.min(1, (f.t - WIND) / T); const v = f.t - WIND - T; const top = peg.y + 0.2; const turn = 11 * (f.t - WIND);
      // It wobbles while it's in the air, and it goes around.
      if (u < 1) { const to = mix(from, f.how === 'on' ? peg.a : f.how === 'rim' ? peg.a + f.side * 0.088 : f.a, u); const end = f.how === 'off' ? peg.y + 0.014 : top; at(to, mix(1.1, end, u) + 0.34 * Math.sin(PI * u), mix(0, peg.c + (f.how === 'off' ? 0.05 : 0), u), (0.82 * (1 - u)) + 0.13 * Math.sin(f.t * 21), 0.13 * Math.cos(f.t * 21), turn); return false; }
      if (!f.down) { f.down = true; snd.play('rings', { v: f.how === 'on' ? 0.75 : 0.5, rate: f.how === 'on' ? 1 : 1.25 }); if (f.how !== 'off') { peg.w = -2.6; } }
      if (f.how === 'on') {
        // Around the peg, all the way down, and then it's still got to stop.
        const k = Math.min(1, v / 0.42); const [p, q] = settle(v * 0.9, 1.1); const lean = (1 - k) * 0.02; at(peg.a + lean * Math.cos(v * 26), mix(top, peg.y + 0.036, k ** 1.7), peg.c + lean * Math.sin(v * 26), p, q, turn - 9 * Math.min(v, 0.5)); if (v > 0.42 && !f.rattle) { f.rattle = true; snd.play('rings', { v: 0.4, rate: 0.8 }); }
        if (v < 1.05) return false; if (!peg.has) { this.leave(g, peg.a, peg.y + 0.036, peg.c); this.over(E, g, 'There’s nothing of mine at that one.'); return false; }
        // It's hers. It comes off the shelf, and over to her.
        const w = (v - 1.05) / 0.75; const o = g.hers; f.o ||= { c: o.c, y: o.y }; const e = ease(w); o.c = mix(f.o.c, -0.12, e); o.y = mix(f.o.y, 1.12, e) + 0.12 * Math.sin(PI * e); o.rz = 0.12 * Math.sin(e * TAU); o.place(); return w >= 1;
      }
      if (f.how === 'rim') { // It catches on the end of the peg, tips over, and falls down next to it.
        const k = Math.min(1, v / 0.2); if (v < 0.2) { at(peg.a + f.side * (0.088 + 0.02 * k), top - 0.02 * k, peg.c, 0, -f.side * 1.1 * k * k, turn); return false; } const w = v - 0.2; const y = Math.max(peg.y + 0.014, top - 0.02 - 4.9 * w * w); const down = y <= peg.y + 0.0141; if (down && !f.hit2) { f.hit2 = v; snd.play('rings', { v: 0.35, rate: 1.35 }); } const [p, q] = f.hit2 ? settle(v - f.hit2, 1.5) : [0, -f.side * mix(1.1, 0.35, w / 0.2)]; const x = peg.a + f.side * (0.108 + 0.09 * ease(w / 0.5)); at(x, y + (f.hit2 ? 0.05 * Math.abs(p) : 0), peg.c + 0.03 * ease(w), p, q, turn - 7 * v); if (v > 1.2) { this.leave(g, x, peg.y + 0.012, peg.c + 0.03); this.over(E, g); } return false;
      }
      // Flat on the board. It jumps twice, slides up against the cloth, and lies down.
      const hop = v < 0.2 ? 0.05 * Math.sin(v / 0.2 * PI) : v < 0.33 ? 0.018 * Math.sin((v - 0.2) / 0.13 * PI) : 0; const [p, q] = settle(v, 0.9); const c = peg.c + 0.05 - 0.2 * ease(v / 0.7); at(f.a, peg.y + 0.014 + hop + 0.05 * Math.abs(p), c, p, q, turn - 6 * v); if (v > 1) { this.leave(g, f.a, peg.y + 0.012, c); this.over(E, g); } return false;
    },
    leave(g, a, y, c) { const it = g.left[g.miss % g.left.length]; const [x, yy, z] = g.W.at(a, y, c); it.m = mat4.at(x, yy, z, g.miss * 2.1); it.on = true; }, over(E, g, say) { g.fly = null; g.t += 0.4; missed(E, g, say); },
    near(g) { for (const it of g.left) it.on = false; const p = g.pegs.find((q) => q.has); p.y = 0.86; p.c = -0.32; p.place(); const o = g.hers; const up = o.y - 0.757; o.c = -0.52; o.y = 0.862 + up; o.place(); } },
  // The gun shoots where she's looking, and it moves a little, since it's heavy. Something that's heavy only rocks the first time.
  cork: { name: 'SHOOT', go: 'PICK UP THE GUN', stand: 0.45, pitch: -0.12, free: true, HOLD: { at: [0.16, -0.2, -0.42], ry: 0.05, rx: 0.03, k: 0.8 },
    start(E, g) { g.t = 0; g.fly = null; g.kick = 0; g.lies.on = false; E.carry([g.gun], this.HOLD); g.dot.hidden = false; }, stop(E, g) { g.dot.hidden = true; g.cork.on = false; g.lies.on = true; },
    aim(E, g) { const { cam } = E; const [a0, c0] = g.W.in(cam.x, cam.z); return { a0, y0: cam.y, c0, w: wrap(cam.yaw + g.s.ry), p: cam.pitch }; },
    act(E, g) {
      if (g.fly) return; const q = this.aim(E, g); snd.play('cork', { v: 0.6 }); g.kick = 1; if (!E.calm) E.V.body.kick({ pitch: 0.03, f: -0.02 }); let best = null; for (const o of [g.hers, ...g.tins]) { if (o.gone) continue; const d = q.c0 - o.c; const a = q.a0 + Math.tan(q.w) * d; const y = q.y0 + Math.tan(q.p) * d / Math.cos(q.w); const wide = o.wide / 2 + 0.035 + (g.close || gentle() ? 0.05 : 0); if (Math.abs(a - o.a) < wide && y > o.y - 0.05 && y < o.y + o.tall + 0.06) { const e = Math.abs(a - o.a); if (!best || o.c > best.o.c + 0.1 || e < best.e) best = { o, e, a, y }; } }
      const c = best ? best.o.c + 0.03 : -1.42; const d = q.c0 - c; g.fly = { t: 0, hit: best?.o || null, high: best ? clamp((best.y - best.o.y) / best.o.tall, 0, 1) : 0, from: [q.a0 + 0.05, q.y0 - 0.09, q.c0 - 0.45], to: [q.a0 + Math.tan(q.w) * d, q.y0 + Math.tan(q.p) * d / Math.cos(q.w), c + 0.03] }; g.cork.on = true;
    },
    // Whatever's been hit rocks on its edge, and it either stands still again or goes over the back.
    rock(g, dt) { const EDGE = 0.32; for (const o of [g.hers, ...g.tins]) { if (o.gone || (!o.w && !o.th && !o.off)) continue; if (o.off) { o.off += dt; o.th += o.w * dt; o.vy -= 9.8 * dt; o.y += o.vy * dt; o.c = Math.max(-1.36, o.c - 0.35 * dt); if (o.y < 0.12) { o.gone = true; o.show(false); snd.play(o.tin ? 'tin' : 'book', { v: 0.4, rate: 0.9 }); } o.place(); continue; }
      const s = Math.sign(o.th) || Math.sign(o.w); const k = Math.abs(o.th) / EDGE; const was = o.th; o.w += (k < 1 ? -s * 21 * (1 - k * 0.8) : s * 16 * (k - 1) + s * 2) * dt; o.th += o.w * dt; if (was && Math.sign(was) !== Math.sign(o.th) && o.th) { if (Math.abs(o.w) > 0.5) snd.play('knock', { v: Math.min(0.22, 0.07 * Math.abs(o.w)), rate: 1.7 }); o.w *= 0.62; if (Math.abs(o.w) < 0.4) o.w = o.th = 0; } if (o.th > 0.25) { o.th = 0.25; o.w = -Math.abs(o.w) * 0.4; } if (o.th < -1.05) { o.off = 0.001; o.vy = 0.3; } o.place(); } },
    step(E, g, dt) {
      g.t += dt; const { cam } = E; if (!E.calm && !g.turn) { cam.yaw += 0.018 * Math.cos(g.t * 0.9) * dt; cam.pitch += 0.012 * Math.cos(g.t * 1.3 + 1) * dt; } this.rock(g, dt); const f = g.fly;
      // It jumps back when it goes off, and then she lowers it, pushes another cork in and pulls the lever.
      g.kick *= Math.exp(-dt * 9); const load = f ? ease((f.t - 0.5) / 0.22) * (1 - ease((f.t - 1.12) / 0.25)) : 0; const push = f ? Math.exp(-(((f.t - 0.86) / 0.07) ** 2)) : 0; if (f && f.t > 0.8 && !f.in) { f.in = true; snd.play('handle', { v: 0.3, rate: 1.9 }); } { const H = this.HOLD; E.carry([g.gun], { ...H, up: 1, at: [H.at[0] - 0.05 * load, H.at[1] - 0.05 * load - 0.02 * push, H.at[2] + 0.075 * g.kick + 0.08 * load + 0.02 * push], rx: H.rx + 0.16 * g.kick - 0.3 * load - 0.07 * push, ry: H.ry + 0.5 * load }); } g.dot.style.opacity = load > 0.1 ? 0.25 : 1;
      if (!f) return false; f.t += dt; const u = Math.min(1, f.t / 0.16); if (u < 1) { const [x, y, z] = g.W.at(mix(f.from[0], f.to[0], u), mix(f.from[1], f.to[1], u) + 0.02 * Math.sin(PI * u), mix(f.from[2], f.to[2], u)); g.cork.m = mat4.at(x, y, z, g.s.ry, PI / 2 + f.t * 20); return false; }
      if (!f.done) { f.done = true; const o = f.hit; if (!o) snd.play('knock', { v: 0.16, rate: 1.5 }); else { o.hits -= 1; snd.play('tin', { v: o.tin ? 0.6 : 0.4, rate: o.tin ? 1.1 : 0.7 }); o.w -= o.hits <= 0 || g.close ? 4.6 + f.high : 2; for (const q of [g.hers, ...g.tins]) if (q !== o && q.y === o.y && !q.gone && !q.w && Math.abs(q.a - o.a) < 0.5) q.w = 0.42 * (q.a > o.a ? 1 : -1); } }
      // The cork comes back off of it and rolls away.
      const v = f.t - 0.16; if (v < 0.62) { const y = Math.max(0.14, f.to[1] + v * 0.5 - v * v * 5); const [x, yy, z] = g.W.at(f.to[0] + 0.12 * v, y, Math.min(-0.8, f.to[2] + v * 0.9)); g.cork.m = mat4.at(x, yy, z, g.s.ry + v * 3, v * 17); } else g.cork.on = false;
      const o = f.hit; if (o?.mine && o.gone && f.t > 0.9) return true; if (f.t > 1.4 && !(o && o.w && !o.gone && o.th < -0.32)) { g.fly = null; if (!o) missed(E, g); else if (o.mine && !o.gone) E.S.say('It moved. Once more.', { ms: 2200 }); } return false;
    },
    near(g) { const o = g.hers; if (o.gone || o.off) return; Object.assign(o, { y: 0.862, c: -0.34, a: 0, hits: 1, th: 0, w: 0 }); o.place(); } },
  // Everything in the tub goes around, and the scoop's over whatever she's looking at. The paper only lasts as long as it's dry.
  scoop: { name: 'SCOOP', go: 'PICK UP A SCOOP', stand: 0.3, pitch: -0.78, free: true, look: [0.42, -1.15, -0.62],
    start(E, g) { g.t = 0; g.fly = null; g.net[0].on = true; g.at = [0, TUB.c + 0.3]; g.v = [0, 0]; }, stop(E, g) { for (const n of g.net) n.on = false; g.fly = null; g.hers.held = null; for (const b of g.balls) b.held = null; }, act(E, g) { if (!g.fly) g.fly = { t: 0, a: g.at[0], c: g.at[1] }; },
    step(E, g, dt) {
      g.t += dt; const { cam } = E; const f = g.fly; { const [a0, c0] = g.W.in(cam.x, cam.z); const w = wrap(cam.yaw + g.s.ry); const d = (cam.y - TUB.y) / Math.tan(clamp(-cam.pitch, 0.3, 1.3)); let [a, c] = [a0 + d * Math.sin(w), c0 - d * Math.cos(w)]; const r = Math.hypot(a, c - TUB.c); if (r > 0.46) { a *= 0.46 / r; c = TUB.c + (c - TUB.c) * 0.46 / r; } if (!f) { const k = 1 - Math.exp(-dt * 7); g.v = [(a - g.at[0]) * k, (c - g.at[1]) * k]; g.at = [g.at[0] + g.v[0], g.at[1] + g.v[1]]; } }
      const [a0, c0] = g.at; let y = TUB.y + 0.12 + 0.006 * Math.sin(g.t * 2); let tilt = 0; let c = c0; let roll = clamp(-g.v[0] * 6, -0.3, 0.3); let [whole, torn] = [true, false]; const wet = [1.7, 1.7, 1.7];
      if (f) { f.t += dt; const t = f.t; const k = t < 0.26 ? ease(t / 0.26) : 1 - ease((t - 0.46) / 0.5); y = mix(TUB.y + 0.12, TUB.y - 0.03, k); tilt = 0.55 * Math.sin(clamp(t / 0.4, 0, 1) * PI) + 0.1 * k; c = c0 - 0.045 * ease((t - 0.2) / 0.28); roll = 0; for (let i = 0; i < 3; i++) wet[i] = mix(1.7, 1.15, ease((t - 0.2) / 0.2));
        if (t > 0.2 && !f.in) { f.in = true; snd.play('plop', { v: 0.6 }); g.wave(a0, c0); }
        if (t > 0.34 && !f.got) { f.got = true; const o = g.hers; const [a, z] = this.where(g, o); const reach = g.close ? 0.19 : gentle() ? 0.145 : 0.112; if (Math.hypot(a - a0, z - c) < reach) f.has = o; else { let best = null; for (const b of g.balls) { const [p, q] = this.where(g, b); const d = Math.hypot(p - a0, q - c); if (d < 0.1 && (!best || d < best.d)) best = { b, d }; } f.ball = best?.b || null; } if (f.has || f.ball) g.wave(a0, c); }
        if (t > 0.5 && !f.out) { f.out = true; g.drops.forEach((d, i) => Object.assign(d, { t: -0.09 * i, a: a0 + 0.06 * (dice(i, 1) - 0.5), c: c + 0.06 * (dice(i, 2) - 0.5) })); }
        // A ball's heavier than it looks. The paper goes in the middle, and it falls back in.
        const rip = f.has ? 9 : f.ball ? 0.72 : 0.44; if (t > rip) { [whole, torn] = [false, true]; if (!f.rip) { f.rip = true; snd.play('festtear', { v: 0.4 }); } } const held = f.has || f.ball; if (held && f.got) { if (f.ball && t > rip) { const w = t - rip; const yy = y - 4.9 * w * w; if (yy > TUB.y) held.held = [a0, yy, c]; else if (held.held) { held.held = null; held.r = Math.hypot(a0, c - TUB.c); held.t = Math.atan2(a0, c - TUB.c); g.wave(a0, c); snd.play('plop', { v: 0.4, rate: 1.3 }); } } else held.held = [a0, y + (f.has ? 0.004 : 0.03), c]; }
        if (f.has && t > 1.35) return true; if (!f.has && t > 1.3) { g.fly = null; missed(E, g, f.ball ? 'It’s only a ball.' : null); } }
      const [x, yy, z] = g.W.at(a0, y, c); for (const n of g.net) { n.m = mat4.at(x, yy, z, g.s.ry, -tilt, roll); n.tint = wet; } g.net[0].on = whole; g.net[1].on = torn; return false;
    },
    where(g, o) { if (o.held) return [o.held[0], o.held[2]]; if (o.still) return [0, TUB.c + 0.3]; return [o.r * Math.sin(o.t), TUB.c + o.r * Math.cos(o.t)]; },
    // They go around whether she's there or not.
    idle(E, g, dt) {
      const o = g.hers; const t = E.t; for (const b of [...g.balls, o]) { if (!b.held) b.t += dt * (b === o ? 0.6 : 0.26 + 0.9 * (0.55 - b.r)); const [a, c] = this.where(g, b); const y = b.held ? b.held[1] : TUB.y + (b === o ? 0.002 : 0.012) + 0.004 * Math.sin(t * 1.7 + b.t); if (b === o) { o.a = a; o.y = y; o.c = c; o.ry = o.t * 0.4; const m = E.calm ? 0 : 1; o.rx = o.held ? 0 : m * 0.07 * Math.sin(t * 1.3); o.rz = o.held ? 0 : m * 0.06 * Math.sin(t * 1.05 + 1); o.place(); } else { b.spin += dt * 0.7; const [x, yy, z] = g.W.at(a, y, c); b.it.m = mat4.at(x, yy, z, b.spin, 0.5 * Math.sin(t * 0.9 + b.t)); } }
      for (const w of g.waves) { w.t += dt; const k = w.t / 1.1; w.it.on = k < 1; if (k < 1) { const r = 0.05 + 0.26 * ease(k) ** 0.8; const room = 0.6 - Math.hypot(w.a, w.c - TUB.c); w.it.gone = 0.25 + 0.75 * k; const [x, y, z] = g.W.at(w.a, TUB.y + 0.003, w.c); w.it.m = mat4.at(x, y, z, 0, 0, 0, Math.min(r, Math.max(0.05, room))); } } for (const d of g.drops) { d.t += dt; const y = TUB.y + 0.1 - 4.9 * Math.max(0, d.t) ** 2; d.it.on = d.t > 0 && y > TUB.y; if (d.it.on) { const [x, , z] = g.W.at(d.a, 0, d.c); d.it.m = mat4.at(x, y, z); } }
    },
    near(g) { g.hers.still = true; for (const b of g.balls) if (b.r > 0.2) b.r = 0.5; } },
};
