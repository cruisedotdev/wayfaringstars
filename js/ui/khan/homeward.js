// The end of the last night, when it was really her (Agnes Khan's horror; docs/khan/HORROR16.md): the corridor from the eleventh night, with its lamps on. It's
// forty meters and it's got eleven doors. The phone's on its hook, and there's a piano, and a mop, and somebody's umbrella. She walks it herself, and
// whoever came for her walks next to her, and there's a door at the end of it, and it's early in the morning.
//
//   homewardWidget(io, spec)   spec: { who, name, lines, bot, fallback }   who: her friend's id. lines: [{ at, who, text }], at: how many meters along it they are (content/…/walkout.js)
//   homewardText(io, spec)     the same thing without 3D
//   → null, on a black page
//
// Nothing in here is anything but what it looks like. Nothing changes behind her, nothing's locked, no lamp goes out, and there isn't any sound that hasn't got a reason.
import { h, win, btn, clear, sleep } from '../dom.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { stage } from './nights.js';
import { mat4 } from './gl.js';
import { mesh, person, doorway, dormDoor, shoes, chair, tree, seeded } from './places.js';
import { at, coat } from './models.js';
import { block, turned } from './shape.js';
import { payphone } from './fixtures.js';
import { rails, corkAt, sheetAt, pailAt, lockerAt, hangerAt, pipeAt } from './fittings.js';
import { posterAt, umbrellas } from './lessons.js';
import * as I from './indoors.js';
import { wall, sash } from './school.js';
import { across, jambs, side, tube } from './odd.js';
import { leaf, lining, DW, DH } from './halls.js';
import { bake, lampsOf } from './stands.js';
import { clamp, ease, bearing, dist, supported3d, open3d, controls, sayer, fullscreen, coarse, keysLine, feet, loud } from './view.js';

const [W, H, LEN] = [1.05, 2.5, 40]; const N = -LEN; const OUT = -0.16; // the ground outside is one step down
// Its windows are all on the right, and none of them's in the first part.
const WINS = [-15.6, -18.7, -28.4, -31.0].map((z) => ({ z, w: 1.75, lo: 1.08, hi: 2.2 })); const DOORS = Array.from({ length: 11 }, (_, i) => -1.75 - i * 3.5);
const walls = [side(-W - 0.1, 0.5, N), side(W + 0.1, 0.5, N), { x: 0, z: 0.1, hw: W, hd: 0.1, ry: 0 }, ...jambs(N, W, DW)]; const things = []; const stands = (x, z, hw, hd) => { const w = { x, z, hw, hd, ry: 0 }; walls.push(w); things.push(w); };
const free = (z) => things.reduce((a, q) => (z - 1.2 < q.z + q.hd && z + 0.4 > q.z - q.hd ? Math.min(a, q.x - q.hw) : a), W) - 0.31; // how far to the right there's room for somebody

// What's on the poster: a tooth.
const TOOTH = Array.from({ length: 24 }, (_, i) => { const g = i / 24 * 6.2832; const c = Math.cos(g); const s = Math.sin(g); return [c * (0.098 + 0.012 * s), 0.1 + s * 0.105 + (s < 0 ? 0.075 * Math.exp(-((c / 0.3) ** 2)) : -0.02 * Math.exp(-((c / 0.35) ** 2)))]; });

// Its light's painted on, so all of it's lit from one end to the other, however far away she is. The nearest of the lamps throw shadows, too.
const tubes = Array.from({ length: 8 }, (_, i) => ({ x: 0, y: H - 0.13, z: -2.5 - i * 5, i: 1.8, k: 0.3, long: 1.2 })); const LIGHT = Object.assign(lampsOf(0.16), [...tubes, ...WINS.map((w) => ({ x: W + 0.45, y: 1.9, z: w.z, i: 1.1, k: 0.3 }))]);
// Everything in a list of triangles that's got a side longer than `most` is cut in two there, over and over, so that there are enough corners to paint. What shares a side gets the same corner.
function finer(l, most = 1.3) {
  const todo = []; for (let i = 0; i < l.length; i += 27) todo.push(l.slice(i, i + 27)); l.length = 0; const far = (t, a, b) => (t[a * 9] - t[b * 9]) ** 2 + (t[a * 9 + 1] - t[b * 9 + 1]) ** 2 + (t[a * 9 + 2] - t[b * 9 + 2]) ** 2;
  while (todo.length) { const t = todo.pop(); let [k, d] = [-1, most * most]; for (let e = 0; e < 3; e++) { const q = far(t, e, (e + 1) % 3); if (q > d + 1e-7) { d = q; k = e; } } if (k < 0) { for (const v of t) l.push(v); continue; } const n = (k + 1) % 3; const mid = Array.from({ length: 9 }, (_, i) => (t[k * 9 + i] + t[n * 9 + i]) / 2); const [a, b] = [t.slice(), t.slice()]; for (let i = 0; i < 9; i++) { a[n * 9 + i] = mid[i]; b[k * 9 + i] = mid[i]; } todo.push(a, b); }
}

// An old upright, with the lid down over its keys.
function upright(m, P) {
  const v = 'varnish'; block(m, v, P, 1.46, 0.9, 0.34, { b: 0.55, c: 0.18, r: 0.008, sh: 0.9 }); block(m, v, P, 1.52, 0.035, 0.4, { b: 1.215, c: 0.2, r: 0.01, sh: 1.5 }); block(m, v, P, 1.46, 0.2, 0.03, { b: 1.09, c: 0.345, r: 0.006, sh: 1.1 }); block(m, v, P, 1.5, 0.05, 0.27, { b: 0.645, c: 0.47, r: 0.01, sh: 1 }); block(m, v, P, 1.36, 0.03, 0.25, { b: 0.745, c: 0.465, r: 0.012, sh: 1.6 });
  for (const s of [-1, 1]) { block(m, v, P, 0.05, 0.19, 0.29, { a: s * 0.725, b: 0.7, c: 0.47, r: 0.012, sh: 1.3 }); turned(m, v, P, [[0.06, 0.03], [0.1, 0.034], [0.3, 0.026], [0.52, 0.036], [0.62, 0.036]], { a: s * 0.68, c: 0.55, seg: 10, sh: 1.3 }); block(m, v, P, 0.07, 0.07, 0.6, { a: s * 0.7, b: 0.045, c: 0.3, r: 0.01, sh: 1 }); }
  for (const a of [-0.1, 0.02]) block(m, 'brass', P, 0.055, 0.018, 0.12, { a, b: 0.09, c: 0.39, r: 0.006, sh: 1.5 });
  block(m, 'leather', P, 0.62, 0.06, 0.32, { b: 0.47, c: 0.62, r: 0.02, sh: 0.9 }); for (const a of [-0.26, 0.26]) for (const c of [0.5, 0.74]) block(m, v, P, 0.04, 0.44, 0.04, { a, b: 0.22, c, r: 0.006, sh: 1.2 });
}
function build(G) {
  const m = mesh(); const items = []; const r = seeded(611); const low = ['wood', 0.95];
  m.quad('lino', [-W, 0, 0], [W, 0, 0], [W, 0, N], [-W, 0, N]); m.quad('plaster', [-W, H, N], [W, H, N], [W, H, 0], [-W, H, 0], { sh: 0.8 });
  wall(m, [-W, 0], [-W, N], H, { low }); wall(m, [W, N], [W, 0], H, { low, holes: WINS.map((w) => ({ from: w.z - N - w.w / 2, to: w.z - N + w.w / 2, lo: w.lo, hi: w.hi })).reverse() });
  // Her own door, behind her, and somebody else's on the left every three and a half meters.
  across(m, 0, W, H, { low }); dormDoor(m, 0, 0, Math.PI, { w: 0.92 }); { let a = 0; for (const z of [...DOORS, null]) { const e = z == null ? N : z + 0.53; if (a - e > 0.02) rails(m, -1, W, a, e); if (z != null) { dormDoor(m, -W, z, Math.PI / 2, { open: 0 }); a = z - 0.53; if (r() < 0.45) shoes(m, -W + 0.21, z + 0.36, Math.PI / 2 + 0.1 * (r() - 0.5), 0.45 + 0.3 * r()); } } rails(m, 1, W, 0, N); }
  for (const w of WINS) { sash(m, W + 0.03, w.lo, w.z, -Math.PI / 2, w.w, w.hi - w.lo, { cols: 2 }); I.sill(m, at(W, w.lo - 0.03, w.z, -Math.PI / 2), w.w + 0.1, { d: 0.12 }); }
  for (let z = -2.5; z > N; z -= 5) { tube(m, 0, H - 0.075, z); hangerAt(m, at(0, H - 0.17, z + 1.3)); } pipeAt(m, at(-W + 0.09, H - 0.105, 0), LEN);
  // What there is on the right: a phone, three lockers, a poster and a board, two chairs, a piano, a coat, a mop, and something for umbrellas.
  payphone(m, W, -6.6, -Math.PI / 2, { off: false }); stands(W - 0.1, -6.6, 0.14, 0.2);
  for (let i = 0; i < 3; i++) lockerAt(m, at(W, 0, -10.2 - i * 0.47, -Math.PI / 2), { d: 0.4, h: 1.7, kind: i }); stands(W - 0.2, -10.67, 0.22, 0.72);
  { const P = at(W, 1.62, -12.9, -Math.PI / 2); posterAt(m, P, 0.5, 0.7); m.loft('gray', [TOOTH.map(([a, b]) => P(a, b, 0.016)), TOOTH.map(([a, b]) => P(a * 0.97, 0.1 + (b - 0.1) * 0.97, 0.019))], { sh: 0.75, ends: '1' }); for (const y of [-0.12, -0.17, -0.22]) block(m, 'dark', P, 0.34, 0.014, 0.003, { b: y, c: 0.016, r: 0.001, sh: 2 }); }
  for (const [z, q] of [[-20.6, 0.05], [-21.25, -0.08]]) { chair(m, W - 0.27, 0, z, -Math.PI / 2 + q, 1, 'wood', 1.3); stands(W - 0.27, z, 0.22, 0.22); }
  corkAt(m, at(W, 1.55, -23.1, -Math.PI / 2), 1.1, 0.75); for (let i = 0; i < 7; i++) sheetAt(m, at(W - 0.0145, 1.4 + (i % 3) * 0.16, -23.5 + i * 0.13, -Math.PI / 2, 0, (r() - 0.5) * 0.12), 0.12, 0.165, { kind: i, sh: 0.8 + 0.06 * (i % 4) });
  upright(m, at(W, 0, -25.5, -Math.PI / 2)); stands(W - 0.34, -25.5, 0.36, 0.78); m.box('paper', W - 0.2, 1.235, -25.2, 0.21, 0.012, 0.29, { ry: 0.2, sh: 0.9 });
  coat(m, W - 0.04, 1.62, -33.2, -Math.PI / 2, { sh: 0.8 }); pailAt(m, at(W - 0.26, 0, -34.6, 0.5)); I.mop(m, at(W - 0.22, 0.03, -34.58, 0.4, 0.16, -0.14)); stands(W - 0.26, -34.6, 0.17, 0.17);
  umbrellas(m, at(W - 0.2, 0, N + 0.55, 0.4)); stands(W - 0.2, N + 0.55, 0.15, 0.15); I.doormat(m, at(0, 0, N + 0.42));
  // The way out: a wooden door with some glass over it.
  { const h0 = DH + 0.09; const h1 = H - 0.1; for (const s of [-1, 1]) { for (const [t, y0, y1] of [['wood', 0, 0.95], ['plaster', 0.95, H]]) m.quad(t, [s < 0 ? -W : DW / 2, y0, N], [s < 0 ? -DW / 2 : W, y0, N], [s < 0 ? -DW / 2 : W, y1, N], [s < 0 ? -W : DW / 2, y1, N], { sh: t === 'wood' ? [0.7, 0.7, 1, 1] : [1, 1, 0.8, 0.8] }); } m.quad('plaster', [-DW / 2, h1, N], [DW / 2, h1, N], [DW / 2, H, N], [-DW / 2, H, N], { sh: 0.8 }); m.box('wood', 0, (DH + h0) / 2, N - 0.03, DW, h0 - DH, 0.12, { sh: 1.4 }); sash(m, 0, h0 + 0.02, N - 0.02, 0, DW - 0.06, h1 - h0 - 0.04, { cols: 3 }); }
  doorway(m, 0, N, 0, { w: DW, h: DH }); lining(m); const door = leaf(G, { x: 0, z: N, ry: 0, w: DW, h: DH }, { x: 0, z: N, ry: 0 }); items.push(door, door.hand);
  // Outside: snow, and where people have walked through it, and trees, and it's nearly light.
  const o = mesh(); const far = 30; o.quad('snow', [W + 0.12, OUT, -far - 48], [W + far, OUT, -far - 48], [W + far, OUT, 6], [W + 0.12, OUT, 6]); o.quad('snow', [-far, OUT, -far - 48], [W + 0.12, OUT, -far - 48], [W + 0.12, OUT, N - 0.16], [-far, OUT, N - 0.16]);
  const front = mesh(); o.box('plaster', 0, OUT / 2 - 0.02, N - 0.42, 1.5, -OUT, 0.72, { sh: 0.6 }); for (const s of [-1, 1]) { front.quad('plaster', [s < 0 ? -7 : DW / 2, OUT, N - 0.16], [s < 0 ? -DW / 2 : 7, OUT, N - 0.16], [s < 0 ? -DW / 2 : 7, 3.4, N - 0.16], [s < 0 ? -7 : DW / 2, 3.4, N - 0.16], { sh: 0.35 }); }
  for (let i = 0; i < 11; i++) { const s = i % 2 ? 1 : -1; tree(o, s * (4 + r() * 11), OUT, N - 5 - i * 2 - r() * 3, 1 + r() * 0.6, r); } for (let i = 0; i < 5; i++) tree(o, W + 5 + r() * 9, OUT, -13 - i * 5 - r() * 2, 0.9 + r() * 0.6, r);
  const f = mesh(); for (const s of [-1, 1]) for (let i = 0; i < 16; i++) { f.box('wood', s * 1.7, OUT + 0.4, N - 2.2 - i * 0.9, 0.07, 0.8, 0.07, { sh: 1.1 }); if (i < 15) for (const y of [0.3, 0.66]) f.box('wood', s * 1.7, OUT + y, N - 2.65 - i * 0.9, 0.03, 0.09, 0.9, { sh: 1 }); }
  const steps = G.prints(90, 'boot'); for (let i = 0; i < 26; i++) for (const q of [0, 1]) steps.add((q ? 0.42 : -0.3) + (i % 2 ? 0.1 : -0.1) + 0.05 * (r() - 0.5), OUT + 0.006, N - 1.0 - i * 0.62 - q * 0.2, q ? Math.PI : 0.03, 0.11, 0.29, !!(i % 2), 0.4);
  // The sky: light where it meets the ground, and darker up.
  const sky = mesh(); const C = 48; const R = 62; const row = (y) => Array.from({ length: C }, (_, i) => [Math.sin(i / C * 6.2832) * R, y, N * 0.62 + Math.cos(i / C * 6.2832) * R]); sky.loft('glow', [row(60), row(26), row(7), row(-4)], { sh: [0.17, 0.24, 0.42, 0.5] });
  for (const q of m.parts.values()) finer(q); bake(m, LIGHT); const cut = Array.from({ length: 5 }, () => mesh()); for (const [mat, l] of m.parts) for (let i = 0; i < l.length; i += 27) { const to = cut[clamp(Math.floor(-(l[i + 2] + l[i + 11] + l[i + 20]) / 24), 0, 4)].list(mat); for (let j = i; j < i + 27; j++) to.push(l[j]); } // what's behind her doesn't have to be drawn
  items.push(...cut.map((q) => G.mesh(q)), G.mesh(f, { cast: false }), G.mesh(o, { tint: [2.4, 2.4, 2.4], cast: false }), G.mesh(sky, { cast: false }), steps); const face = G.mesh(front, { cast: false, on: false }); items.push(face); return { items, door, face }; // the front of the building's only there once she's past it, or she'd see it from the windows
}

// ───────────────────────── walking it ─────────────────────────
const said = (l, spec) => [h('b.gone-who', l.who === 'khan' ? 'KHAN' : spec.name.toUpperCase()), ' ', l.text];
export function homewardWidget(io, spec) {
  const instead = () => (spec.fallback ? spec.fallback(io, spec) : Promise.resolve(null));
  if (!supported3d()) return instead();
  return new Promise((resolve) => {
    const root = stage(io, 'k3w'); root.classList.add('k3-black', 'k3-now'); const V = open3d(`The corridor, with the lamps on, and ${spec.name} next to you.`); if (!V) { resolve(instead()); return; }
    const { G } = V; const cam = { x: 0.3, y: 1.5, z: -0.75, yaw: 0, pitch: -0.05, roll: 0, fov: 1.12 }; const b0 = performance.now(); const P = build(G); const b1 = performance.now(); const her = person(G, { w: 0.56, h: spec.who === 'counselor' ? 1.58 : 1.66 }); her.cast = false; const F = { x: -0.72, z: -3.15 };
    const S = sayer(); let over = false; let opened = 0; let go = false; let t = 0; let left = 0; V.lost = () => { if (!over) { over = true; resolve(instead()); } };
    const act = btn('OPEN THE DOOR', () => open(), { cls: 'pixel' }); act.hidden = true; const open = () => { if (act.hidden || go) return; go = true; act.hidden = true; act.blur(); snd.play('handle', { v: 0.7 }); snd.play('open', { v: 0.7, at: 0.3 }); };
    const C = controls(V, cam, { press: { Space: () => open(), Enter: () => open() } }); const keys = keysLine(coarse() ? [['', 'Drag to look around']] : [['W A S D', 'walk'], ['mouse', 'look']]); root.append(V.box, S.el, keys, h('div.k3-btns', act, fullscreen(V)), C.pad); setTimeout(() => keys.classList.add('gone'), 9000);
    const shutDoor = { x: 0, z: N, hw: DW / 2, hd: 0.05, ry: 0 }; const fence = [-1, 1].map((s) => ({ x: s * 1.75, z: N - 9, hw: 0.1, hd: 9, ry: 0 })); const place = { walls: [...walls, shutDoor, ...fence], bounds: [-7, 7, N - 13, 0], ground: (x, z) => (z > N - 0.1 ? 0 : z > N - 0.8 ? -0.02 : z > N - 1.15 ? OUT * (N - 0.8 - z) / 0.35 - 0.02 * (1 - (N - 0.8 - z) / 0.35) : OUT) };
    const walk = feet(cam, place, { speed: 1.02, sound: (x, z) => (z < N - 0.8 ? 'snow' : 'floor'), v: 0.34 });
    const env = { amb: 0.16, dusk: 1, fogK: 0.006, fogC: 0.05, fogS: 0.01, snow: 0 }; const scene = { items: [...P.items, her], lights: [], env, cam, hand: null };
    drone.duck(0, 0.5); snd.ready('floor', 'snow', 'handle', 'open', 'heater', 'night'); const warm = snd.loop('heater', { v: 0.0001 }); V.onEnd(() => warm.stop(1.5));
    // Whoever it is keeps next to her, and a couple of steps ahead, on whichever side there's room. She waits when Khan does.
    const beside = (dt) => {
      const inn = cam.z > N + 1.6; const tight = inn && cam.x < -0.25; const x = inn ? (tight ? Math.min(0.7, free(F.z)) : -0.72) : clamp(cam.x + (F.x < cam.x ? -0.85 : 0.85), -1.35, 1.35); let z = cam.z - 2.4; if (!go || opened < 0.8) z = Math.max(z, N + 0.55); const k = 1 - Math.exp(-dt * 2.6); const [dx, dz] = [(x - F.x) * k * 0.8, (z - F.z) * k]; const most = 1.9 * dt; const l = Math.hypot(dx, dz); const q = l > most ? most / l : 1; F.x += dx * q; F.z += dz * q;
      const d = dist(cam, F.x, F.z); if (d < 0.75 && d > 1e-3) { F.x = clamp(F.x + (F.x - cam.x) / d * (0.75 - d), inn ? -W + 0.3 : -1.4, inn ? Math.max(-0.2, free(F.z)) : 1.4); F.z += (F.z - cam.z) / d * (0.75 - d); } her.face = [F.x, place.ground(F.x, F.z), F.z];
    };
    // They say something when they get to it, one thing after the other. If they're at the next thing by the time the last one's been said, they leave out what they've already gone past.
    const lines = spec.lines.slice(); let on = -1; const late = () => lines[0] && lines[0].at !== on && lines.some((q) => q.at > lines[0].at && -cam.z >= q.at);
    const talk = (dt) => { left -= dt; if (left > 0 || t < 1.6) return; while (late()) lines.shift(); const l = lines[0]; if (!l || -cam.z < l.at) return; lines.shift(); on = l.at; const ms = 1300 + 47 * l.text.length; S.say(said(l, spec), { ms: ms + 500, cls: l.who === 'khan' ? 'gone-l hi' : 'gone-l' }); left = ms / 1000; };
    const end = async () => { if (over) return; over = true; C.walk = C.look = false; C.release(); root.classList.remove('k3-now'); root.classList.add('k3-black', 'gone-out'); warm.stop(2); await sleep(3000); document.body.classList.add('kd-black'); V.close(); clear(io.stage); loud(1); resolve(null); };
    const lay = () => { const l = tubes.map((q, i) => ({ ...q, tube: true, far: 24, key: `t${i}`, d: i === 7 ? 0 : Math.abs(cam.z - 1.5 - q.z) })); if (cam.z < N + 9) l.push({ x: 0, y: 5.5, z: N - 6, i: 2.4 * ease((N + 9 - cam.z) / 7), k: 0.05, fill: true, d: 0.5, key: 'day' }); scene.lights = l.sort((a, b) => a.d - b.d).slice(0, 5); };
    lay(); beside(0); G.warm(scene); if (window.WFS?.test) window.WFS.walk = { cam, C, V, G, scene, P: place, her: F, homeward: true, built: b1 - b0, end, open, get left() { return lines.length; }, get t() { return t; } };
    V.loop((dt, now) => {
      t += dt; if (!over) { walk(C, dt); talk(dt); } beside(dt); warm.set({ v: 0.12 * clamp((cam.z - N) / 6, 0, 1) });
      const near = cam.z < N + 2.2 && !go; if (act.hidden === near) act.hidden = !near; if (go && opened < 1) { opened = Math.min(1, opened + dt / 1.1); P.door.place(ease(opened), clamp(1 - Math.abs(opened - 0.12) * 5, 0, 1)); if (opened > 0.55) { const i = place.walls.indexOf(shutDoor); if (i >= 0) place.walls.splice(i, 1); } }
      if (!over && cam.z < N - 4.6) end(); lay(); P.face.on = cam.z < N - 0.1; G.frame(scene, now);
    });
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('k3-black', 'k3-now')));
  });
}

// ───────────────────────── in words ─────────────────────────
const TEXT = [
  [0, (n) => `The lamps are on in the corridor. You can see the door at the other end of it from here. ${n} waits until you’ve got your balance, and then the two of you start walking.`],
  [9, () => 'There are three lockers with their doors shut, and a poster of a tooth.'],
  [15, () => 'There are windows on this side, and there’s snow out there, and the sky over the trees is going gray.'],
  [24, () => 'You go around a piano. The lid’s down, and somebody’s left their music on top of it.'],
  [32, () => 'There’s a mop standing in a bucket, and a coat that nobody’s come back for, and an umbrella by the door.'],
];
export function homewardText(io, spec) {
  return new Promise((resolve) => {
    const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); root.append(win('THE CORRIDOR', [say, acts])); let n = -1;
    const put = (l, b) => { clear(say); clear(acts); say.append(...l); acts.append(b); }; const step = () => snd.play('floor');
    const next = () => {
      n += 1; if (n > TEXT.length) { document.body.classList.add('kd-black'); clear(io.stage); resolve(null); return; }
      if (n === TEXT.length) { snd.play('open', { v: 0.6 }); put([h('p', 'It’s cold, and it smells of snow. It’s about half past six. There are two lines of footprints coming up to the door, and you walk down next to them.')], btn('GO WITH HER', next, { cls: 'pixel' })); return; }
      step(); const [a, f] = TEXT[n]; const b = TEXT[n + 1]?.[0] ?? 99; put([h('p', f(spec.name)), ...spec.lines.filter((l) => l.at >= a && l.at < b).map((l) => h('p', said(l, spec)))], btn(n < TEXT.length - 1 ? 'KEEP WALKING' : 'OPEN THE DOOR', next, { cls: 'pixel' }));
    }; next();
  });
}
