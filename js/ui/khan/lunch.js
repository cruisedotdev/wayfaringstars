// The canteen on the fourth normal day (docs/khan/HORROR7.md, HORROR8.md), when lunch is over and somebody's still in her
// seat. When Khan gets close she stands up and walks off, and the lamps come on over her as she goes. The way out is to
// go after her. She stays a little way in front, and she waits if Khan stops.
//
// The canteen's as wide as it always was, and it goes on for a hundred and seventy meters, and it's something else every
// thirty: tables, and tables in stacks up to the ceiling, and one long table with everybody's lunch on it, and a canteen
// that's on the ceiling, and hundreds of tables that come up to her ankles, and the line for the hatch.
import { h, win, clear, btn, sleep } from '../dom.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { voice } from './tape.js';
import { stage } from './nights.js';
import { mat4 } from './gl.js';
import { mesh, person, doorway, chair, seeded } from './places.js';
import { leaf } from './halls.js';
import { whispers, flatWhisper } from './whisper.js';
import { clamp, ease, bearing, dist, panOf, gentle, supported3d, open3d, controls, sayer, fullscreen, coarse, keysLine, feet, hush, loud } from './view.js';

const [DX, DZ, H, W] = [6.6, 3.1, 3.7, 9.9]; const SEAT = { x: 2.3, z: -7 * DZ + 0.78 }; const BACK = -170; const DOOR = { x: 2.4, z: BACK };
// Where one thing stops and the next one starts.
const Z = { stacks: [-29, -53], long: [-58, -84.5], over: [-89, -113], tiny: [-117, -141], line: [-146, -166] };
// Where she walks. The stacks let you out on the left of the long table, and she's already gone around to the other side.
const PATH = [[3.3, SEAT.z], [3.3, -26.5], [0, -29], [-2.6, -34], [2.6, -40], [-2.2, -46], [-2.1, -52], [-2.1, -54.4], [2.1, -55.8], [2.1, -58.5], [2.1, -84], [0, -87.5], [-2.4, -95], [2.4, -104], [0, -112], [3.2, -119], [-3.2, -127], [2, -135], [2.4, -141], [2.4, BACK + 1.2], [2.4, BACK - 1.6]];
const SAYS = { first: 'She’s still in my seat.', ask: 'Do they like you better than me?', up: 'She walks like me.', tiny: 'There are twenty-seven tables in here. I’ve counted them.', waits: 'She’s waiting for me.' };

// far: without what's on it, for when it's too far off to make out.
function table(G, food, far = false) {
  const m = mesh(); m.box('wood', 0, 0.74, 0, 5.2, 0.05, 0.85, { sh: 1.35 }); for (const s of [-2.3, 0, 2.3]) m.box('iron', s, 0.36, 0, 0.05, 0.72, 0.6, { sh: 1.4 });
  if (far) { for (const s of [-1, 1]) { m.box('wood', 0, 0.45, s * 0.78, 4.9, 0.04, 0.28, { sh: 1.1 }); m.box('iron', 0, 0.774, s * 0.22, 5.0, 0.03, 0.3, { sh: 2.2, faces: 'nstew' }); } return G.mesh(m); }
  for (let k = 0; k < 9; k++) for (const s of [-1, 1]) {
    const X = -2.3 + k * 0.575; const Z = s * 0.22; const n = k * 2 + (s > 0 ? 1 : 0); const off = food >= 3 ? 0.35 * Math.sin(n * 5.1) : 0; m.tube('wood', X, 0.45, s * (0.78 + (food >= 3 && n % 5 === 0 ? 0.12 : 0)), 0.15, 0.04, { seg: 7, sh: 1.2 }); m.box('iron', X, 0.215, s * 0.78, 0.04, 0.43, 0.04, { sh: 1.4, faces: 'nsew' });
    if (food === 4 && n % 3) continue; m.box('iron', X, 0.774, Z, 0.42, 0.018, 0.3, { sh: 2.7, faces: 'nstew', ry: off });
    // A bowl of rice, a bowl of soup, something on a plate, and the chopsticks. Less of it each time.
    m.tube(food === 4 ? 'gray' : 'white', X - 0.1, 0.813, Z, 0.045, 0.06, { r2: 0.07, seg: 8, sh: food === 4 ? 0.7 : 0.95, inside: food >= 2, foot: 0.8 }); if (food < 2) m.tube('white', X - 0.1, 0.85, Z, 0.066, 0.03, { r2: 0.02, seg: 8, sh: 1.5 }); else if (food === 2 && n % 2) m.tube('white', X - 0.1, 0.815, Z, 0.05, 0.02, { r2: 0.035, seg: 8, sh: 1.2 }); else if (food === 4) m.tube('straw', X - 0.1, 0.84, Z, 0.06, 0.03, { r2: 0.03, seg: 7, sh: 0.5 });
    m.tube('dark', X + 0.09, 0.803, Z - 0.03 * s, 0.05, 0.04, { r2: 0.065, seg: 7, sh: 1.8 }); if (food < 3) m.box('white', X + 0.05, 0.79, Z + 0.08 * s, 0.17, 0.012, 0.09, { sh: 0.85, faces: 'nstew' }); if (food < 2 || (food === 2 && n % 3 === 0)) m.box('straw', X + 0.05, 0.806, Z + 0.08 * s, 0.11, 0.024, 0.05, { sh: 0.75, ry: n }); m.box('wood', X - 0.06, 0.787, Z + 0.12 * s, 0.22, 0.008, 0.012, { sh: 1.8, faces: 't', ry: food >= 2 ? Math.sin(n * 3) * 0.7 : 0 });
  }
  return G.mesh(m);
}
// Tables and chairs, one on top of another, up to the ceiling.
function stack(G, seed) {
  const m = mesh(); const r = seeded(700 + seed * 17); let y = 0; while (y < H - 0.5) { const over = r() < 0.5; const ry = (r() - 0.5) * 0.5; const [x, z] = [(r() - 0.5) * 0.25, (r() - 0.5) * 0.25]; const [c, s] = [Math.cos(ry), Math.sin(ry)];
    if (r() < 0.62) { const t = 0.05; const h2 = 0.62; m.box('wood', x, y + (over ? t / 2 : h2), z, 0.86, t, 1.75, { ry, sh: 0.95 + r() * 0.5 }); for (const a of [-1, 1]) for (const b of [-1, 1]) { const [p, q] = [a * 0.37, b * 0.8]; m.box('iron', x + p * c + q * s, y + h2 / 2 + (over ? t / 2 : -t / 2), z - p * s + q * c, 0.045, h2, 0.045, { ry, sh: 1.5 }); } y += h2 + t / 2; } else { for (const b of [-0.5, 0.45]) chair(m, x + b * s, y, z + b * c, ry + (r() - 0.5) * 1.2 + (b > 0 ? 3 : 0), 1, 'wood', 0.9 + r() * 0.5); y += 0.47; } }
  return G.mesh(m);
}
// Forty-eight of them, and none of them comes up to her knee.
function tinies(G) { const m = mesh(); for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) { const [x, z] = [(i - 2.5) * 1.3, (j - 3.5) * 0.62]; m.box('wood', x, 0.148, z, 1.04, 0.012, 0.17, { sh: 1.4, faces: 'nsewt' }); for (const s of [-0.46, 0.46]) m.box('iron', x + s, 0.07, z, 0.012, 0.14, 0.11, { sh: 1.3, faces: 'nsew' }); for (const s of [-1, 1]) { m.box('wood', x, 0.09, z + s * 0.156, 0.98, 0.01, 0.05, { sh: 1.1, faces: 'nsewt' }); for (let k = 0; k < 5; k++) { m.box('iron', x - 0.42 + k * 0.21, 0.156, z + s * 0.044, 0.085, 0.004, 0.06, { sh: 2.6, faces: 't' }); m.box('white', x - 0.44 + k * 0.21, 0.163, z + s * 0.044, 0.026, 0.012, 0.026, { sh: 1, faces: 'nsewt' }); } } } return G.mesh(m); }
// The hatch with the light on, and the door next to it.
function wayOut(G) {
  const m = mesh(); const door = { k: 0 }; m.box('dark', -3.4, 1.65, 0.012, 6.2, 1.3, 0.02, { faces: 's' }); m.box('glow', -3.4, 1.65, 0.026, 6, 1.12, 0.01, { faces: 's' }); for (let i = 0; i < 7; i++) m.box('dark', -6.3 + i * 0.97, 1.65, 0.034, 0.05, 1.14, 0.012, { sh: 1.4 }); m.box('iron', -3.4, 0.5, 0.45, 6.4, 1, 0.8, { sh: 1.5 }); for (let i = 0; i < 5; i++) { m.box('iron', -5.8 + i * 1.15, 1.03, 0.5, 0.8, 0.05, 0.5, { sh: 2.4 }); m.tube('white', -5.8 + i * 1.15, 1.1, 0.5, 0.24, 0.1, { r2: 0.2, seg: 10, sh: 1.3 }); }
  doorway(m, 1.4, 0.012, 0, { w: 0.92, h: 2.04 }); const port = { door }; const it = leaf(G, port, { x: 1.4, z: 0.05, ry: 0 }); return { items: [G.mesh(m), it], leaf: it, door };
}

export function lunchWidget(io, spec) {
  const instead = () => (spec.fallback ? spec.fallback(io, spec) : Promise.resolve(null));
  if (!supported3d()) return instead();
  return new Promise((resolve) => {
    const root = stage(io, 'k3w'); const V = open3d('The canteen, with nobody in it but whoever’s in your seat.'); if (!V) { resolve(instead()); return; }
    const { G } = V; const cam = { x: 3.3, y: 1.5, z: 1.9, yaw: -0.03, pitch: -0.05, roll: 0, fov: 1.12 }; const S = sayer(); const L = whispers(io, V, S); const P = { walls: [], bounds: [-W + 0.35, W - 0.35, BACK - 1.6, 5] };
    // Everything that's in here: { it, x, z, r } with how far it reaches, and `far`, what to draw when it's a long way off.
    const things = []; const solid = []; const put = (it, x, z, r, far = null) => { const o = { it, x, z, r, far }; things.push(o); return o; }; const wall = (x, z, hw, hd, ry = 0) => solid.push({ x, z, hw, hd, ry, r: Math.hypot(hw, hd) });
    const near = [0, 1, 2, 3, 4].map((k) => table(G, k)); const plain = table(G, 0, true); const at = (it, m) => ({ ...it, m });
    { // The hall, in pieces that are ten meters long, and the windows on one side of it.
      const sm = mesh(); const w = 10; sm.quad('lino', [-W, 0, 0], [W, 0, 0], [W, 0, -w], [-W, 0, -w]); sm.quad('plaster', [-W, H, -w], [W, H, -w], [W, H, 0], [-W, H, 0], { sh: 0.75 }); for (const s of [-1, 1]) { sm.quad('wood', [s * W, 0, 0], [s * W, 0, -w], [s * W, 0.95, -w], [s * W, 0.95, 0], { sh: [0.7, 0.7, 1, 1] }); sm.quad('plaster', [s * W, 0.95, 0], [s * W, 0.95, -w], [s * W, H, -w], [s * W, H, 0]); } const shell = G.mesh(sm); for (let z = 10; z > BACK; z -= w) put(at(shell, mat4.at(0, 0, z)), 0, z - w / 2, 28);
      const wm = mesh(); for (const o of [-1.3, 0, 1.3]) wm.box('wood', W - 0.05, 2.1, o, 0.05, 1.8, 0.07, { sh: 1.6 }); const bars = G.mesh(wm); const g = mesh(); g.box('glow', W - 0.015, 2.1, 0, 2.6, 1.7, 0.02, { ry: -Math.PI / 2, faces: 's' }); const lit = G.mesh(g); const d = mesh(); d.box('dark', W - 0.015, 2.1, 0, 2.6, 1.7, 0.02, { ry: -Math.PI / 2, faces: 's' }); const dark = G.mesh(d); for (let z = 3; z > BACK + 4; z -= 4.6) { put(at(bars, mat4.at(0, 0, z)), W, z, 2); put(at(z > -27 ? lit : dark, mat4.at(0, 0, z)), W, z, 2); } }
    // Where the fog is. There's always a wall there, and she never gets to it.
    const em = mesh(); em.quad('plaster', [-W, 0, 0], [W, 0, 0], [W, H, 0], [-W, H, 0]); const ahead = G.mesh(em); const em2 = mesh(); em2.quad('plaster', [W, 0, 0], [-W, 0, 0], [-W, H, 0], [W, H, 0]); const after = G.mesh(em2);
    for (let i = -1; i <= 1; i++) for (let j = 0; j >= -8; j--) { const [x, z] = [i * DX, j * DZ]; const m = mat4.at(x, 0, z); put(at(near[i === 0 && j === -7 ? 2 : 3], m), x, z, 2.7, at(plain, m)); wall(x, z, 2.62, 0.46); for (const s of [-1, 1]) wall(x, z + s * 0.78, 2.45, 0.13); }
    { // The stacks, along both sides of the way through.
      const kinds = [0, 1, 2, 3].map((k) => stack(G, k)); const way = PATH.slice(2, 7); let n = 0; for (let i = 1; i < way.length; i++) { const [a, b] = [way[i - 1], way[i]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const ry = -Math.atan2(b[0] - a[0], -(b[1] - a[1])); const [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
        for (const s of [-1, 1]) { for (let d = 0.5; d < l; d += 1.55) for (const [off, k] of [[1.95, 1], [3.15, 1], [4.4, 1], [5.7, 1], [7, 1]]) { const x = a[0] + ux * d - uz * s * off; const z = a[1] + uz * d + ux * s * off; if (Math.abs(x) > W - 0.5 || z > Z.stacks[0] + 0.6 || z < Z.stacks[1] - 0.4 || way.some((p, q) => { if (!q) return false; const o = way[q - 1]; const L2 = (p[0] - o[0]) ** 2 + (p[1] - o[1]) ** 2; const t = clamp(((x - o[0]) * (p[0] - o[0]) + (z - o[1]) * (p[1] - o[1])) / L2, 0, 1); return Math.hypot(x - o[0] - t * (p[0] - o[0]), z - o[1] - t * (p[1] - o[1])) < 1.75; })) continue; n += k; if (off < 3 || n % 3) put(at(kinds[n % 4], mat4.at(x, 0, z, ry + (n % 5 - 2) * 0.12)), x, z, 1.9); }
          wall(a[0] + ux * l / 2 - uz * s * 1.75, a[1] + uz * l / 2 + ux * s * 1.75, 0.4, l / 2 - 0.35, ry); } }
      for (const [c, z] of [[0, Z.stacks[0] + 0.1], [-2.1, Z.stacks[1] + 0.3]]) for (const s of [-1, 1]) { const e = c + s * 1.75; wall((s * W + e) / 2, z, Math.abs(s * W - e) / 2, 0.4); } }
    // One table, and it's got everybody's lunch on it. It's hot at this end.
    for (let k = 0; k < 5; k++) { const z = Z.long[0] - 2.6 - k * 5.2; const m = mat4.at(0, 0, z, Math.PI / 2); put(at(near[k], m), 0, z, 2.8, at(plain, m)); wall(0, z, 0.95, 2.62); }
    // The same room as the first one, on the ceiling. The lamps are on the floor.
    { const cz = Z.over; const h3 = 2.72; const cm = mesh(); cm.quad('lino', [-W, h3, cz[1]], [W, h3, cz[1]], [W, h3, cz[0]], [-W, h3, cz[0]], { sh: 0.8 }); for (const [z, a, b] of [[cz[0], -W, W], [cz[1], W, -W]]) cm.quad('plaster', [a, h3, z], [b, h3, z], [b, H, z], [a, H, z], { sh: 0.8 }); put(G.mesh(cm), 0, (cz[0] + cz[1]) / 2, 16); for (let i = -1; i <= 1; i++) for (let z = cz[0] - 1.6; z > cz[1] + 1; z -= DZ) { const m = mat4.at(i * DX, h3, z, 0, 0, Math.PI); put(at(near[1], m), i * DX, z, 2.7, at(plain, m)); } }
    { const t = tinies(G); for (let z = Z.tiny[0] - 2.5; z > Z.tiny[1]; z -= 4.96) for (const x of [-6.6, 1.3 * 6 - 6.6 + 0.6, 1.3 * 12 - 6.6 + 1.2].map((q) => q - 0.6)) put(at(t, mat4.at(x, 0, z)), x, z, 4.6); }
    // The line for the hatch.
    const line = gentle() ? [] : Array.from({ length: 15 }, (_, i) => ({ x: -0.55 + Math.sin(i * 2.3) * 0.12, z: BACK + 2.6 + i * 1.12 })); const row = line.map((q, i) => { const it = person(G, { w: 0.55, h: 1.56 + ((i * 7) % 5) * 0.06 }); it.face = [q.x, 0, q.z]; put(it, q.x, q.z, 1); wall(q.x, q.z, 0.2, 0.2); return it; });
    { const bm = mesh(); const [a, b] = [DOOR.x - 0.46, DOOR.x + 0.46]; for (const [x0, x1, y0] of [[-W, a, 0], [b, W, 0], [a, b, 2.04]]) bm.quad('plaster', [x0, y0, 0], [x1, y0, 0], [x1, H, 0], [x0, H, 0]); put(at(G.mesh(bm), mat4.at(0, 0, BACK)), 0, BACK, 10); wall((-W + a) / 2, BACK - 0.05, (a + W) / 2, 0.1); wall((b + W) / 2, BACK - 0.05, (W - b) / 2, 0.1); wall(DOOR.x - 4.8, BACK + 0.45, 3.2, 0.42); }
    const exit = wayOut(G); const T = mat4.at(DOOR.x - 1.4, 0, BACK); for (const it of exit.items) { if (it.where) { const { where } = it; it.where = (o) => mat4.mul(T, where(o)); it.place(0); } else it.m = T; put(it, DOOR.x - 3, BACK, 6); }
    // A small one, in the same seat.
    const wee = person(G, { w: 0.09, h: 0.24 }); wee.face = [1.6, 0.03, -123.72]; put(wee, 1.6, -123.7, 0.3);

    // ── where she is, by how far along it she's walked ──
    const road = PATH.map((p) => [...p]); const len = (l) => { let d = 0; const out = [0]; for (let i = 1; i < l.length; i++) { d += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); out.push(d); } return out; }; let along = len(road); const spot = (d) => { let i = 1; while (i < road.length - 1 && along[i] < d) i += 1; const k = clamp((d - along[i - 1]) / (along[i] - along[i - 1]), 0, 1); return { x: road[i - 1][0] + (road[i][0] - road[i - 1][0]) * k, z: road[i - 1][1] + (road[i][1] - road[i - 1][1]) * k }; };
    const her = person(G, { w: 0.56, h: 1.72 }); const X = { state: 'sits', x: SEAT.x, z: SEAT.z, up: 0, d: 0, v: 0, idle: 0 }; let was = 0; let pace = 0;
    // The lamps over the way that she's going. On the ceiling, or on the floor.
    const lm = mesh(); lm.box('iron', 0, H - 0.35, 0, 1.5, 0.05, 0.22, { sh: 1.3, faces: 'nsewtb' }); for (const s of [-0.6, 0.6]) lm.box('iron', s, H - 0.165, 0, 0.02, 0.33, 0.02, { sh: 1.3 }); const lamp = G.mesh(lm); const lg = mesh(); lg.box('glow', 0, H - 0.385, 0, 1.4, 0.03, 0.1, { faces: 'nsewb' }); const glow = G.mesh(lg); const lamps = [];
    for (let j = 1; j > -26; j -= 5) for (const x of [-DX / 2, DX / 2]) lamps.push({ x, z: j, first: true }); for (let d = 14; d < along[along.length - 1] - 4; d += 4.4) { const p = spot(d); const x = p.z < Z.long[0] + 4 && p.z > Z.long[1] - 2 ? 0 : p.z < Z.line[0] ? 1.2 : p.x; lamps.push({ x, z: p.z, d }); }
    for (const l of lamps) { l.over = l.z < Z.over[0] - 0.5 && l.z > Z.over[1] + 0.5; if (l.z < Z.stacks[0] - 1 && l.z > Z.stacks[1] + 1) l.ry = Math.PI / 2; const m = l.over ? mat4.at(l.x + 1.5, H, l.z, 0, 0, Math.PI) : mat4.at(l.x, 0, l.z, l.ry || 0); put(at(lamp, m), l.x, l.z, 1); l.lit = put(at(glow, m), l.x, l.z, 1).it; l.on = !!l.first && l.z !== -4; l.lit.on = l.on; if (l.over) wall(l.x + 1.5, l.z, 0.76, 0.12); }

    const env = { amb: 0.07, fogK: 0.085, fogC: 0.13, fogS: 0.015, snow: 0 }; const scene = { items: [], lights: [], env, cam, hand: null }; let over = false; let opened = 0; let t = 0; let radio = 0;
    const C = controls(V, cam); const keys = keysLine(coarse() ? [['', 'Drag to look around']] : [['W A S D', 'walk'], ['mouse', 'look'], ['shift', 'faster']]); root.append(V.box, S.el, keys, h('div.k3-btns', fullscreen(V)), C.pad); setTimeout(() => keys.classList.add('gone'), 9000);
    const walk = feet(cam, P, { speed: 1.75, sound: 'floor' });
    const end = async () => { if (over) return; over = true; C.walk = C.look = false; C.release(); root.classList.add('k3-black'); snd.play('open', { v: 0.6, rate: 0.9 }); await sleep(1300); L.stop(); V.close(); clear(io.stage); loud(0.6); resolve(null); };
    // She keeps seven meters in front, and if she's any further than that, she stands there until Khan comes.
    const she = (dt) => {
      const d = dist(cam, X.x, X.z);
      if (X.state === 'sits') { if (d < 9) L.say(SAYS.ask); if (d < 5) { X.state = 'rises'; X.t = 0; L.say(SAYS.up); } } else if (X.state === 'rises') { X.t += dt / 1.1; X.up = ease(X.t); if (X.t > 1.2) { X.state = 'walks'; road[0] = [X.x, X.z]; along = len(road); } }
      else if (X.state === 'walks') {
        // With the table between them she walks level with Khan, and she stops when Khan does.
        const level = X.z < Z.long[0] + 2.4 && X.z > Z.long[1] + 2 && cam.x < -0.6 && cam.z < Z.stacks[1] + 1.5; pace += ((was - cam.z) / Math.max(dt, 1e-3) - pace) * (1 - Math.exp(-dt * 5));
        const want = level ? clamp(pace + (X.z - cam.z + 1.5) * 1.5, 0, 3.4) : cam.z < X.z - 0.6 ? 3.6 : d > 10.5 ? 0 : clamp(1.75 + (7.2 - d) * 0.6, 0, 3.6); X.v += (want - X.v) * (1 - Math.exp(-dt * 3)); X.d += X.v * dt; const p = spot(X.d); X.x = p.x; X.z = p.z; X.idle = X.v < 0.15 ? X.idle + dt : 0; if (X.d > along[along.length - 2] - 1.5 && !exit.door.go) { exit.door.go = true; snd.play('handle', { v: 0.5, far: true }); snd.play('open', { v: 0.6, at: 0.25, far: true }); } if (X.d >= along[along.length - 1] - 0.05) X.state = 'gone';
        // If she's stood there for a while, there's a radio on, and it's where she is.
        if (X.idle > 14) L.say(SAYS.waits); if (X.idle > 38) { radio -= dt; if (radio <= 0) { radio = 9.5; voice.jingle(4, { pan: panOf(bearing(cam, X.x, X.z)), v: clamp(1.6 / (1 + d * 0.05), 0.3, 1) }); } }
      }
      was = cam.z; her.face = [X.x, -0.42 * (1 - X.up), X.z]; return X.state === 'gone' ? 99 : d;
    };
    const lay = () => {
      const items = []; const lights = []; for (const o of things) { const d = Math.hypot(o.x - cam.x, o.z - cam.z) - o.r; if (d > 21 || o.it.on === false) continue; items.push(o.far && d > 6.5 ? o.far : o.it); } if (X.state !== 'gone') items.push(her); if (cam.z - 34 > BACK) items.push(Object.assign(ahead, { m: mat4.at(0, 0, cam.z - 34) })); items.push(Object.assign(after, { m: mat4.at(0, 0, Math.min(6, cam.z + 34)) }));
      for (const l of lamps) { const d = dist(cam, l.x, l.z); if (l.d != null) { const mine = X.state === 'sits' || X.state === 'rises' ? 0 : l.z > Math.min(X.z - 3.4, cam.z - 1) && l.z < cam.z + 3.5; if (!!mine !== l.on) { l.on = !!mine; l.lit.on = l.on; if (d < 18) snd.play('switch', { v: 0.22, rate: 0.75, pan: panOf(bearing(cam, l.x, l.z)), far: d > 6 }); } } if (l.on) lights.push({ x: l.over ? l.x + 1.5 : l.x, y: l.over ? 0.55 : H - 0.5, z: l.z, k: 0.2, i: (l.over ? 2.2 : 3) * ease((17 - d) / 5), d, long: 1.4, ...(l.ry ? {} : { across: true }), tube: true, key: l }); }
      if (cam.z > -40) lights.push({ x: W - 1.2, y: 2.4, z: clamp(cam.z - 4, -26, 4), i: 3.4 * ease((cam.z + 40) / 12), k: 0.07, d: 3, fill: true, key: 'win' }); { const d = dist(cam, DOOR.x - 4.8, BACK); lights.push({ x: DOOR.x - 4.8, y: 2, z: BACK + 1.6, i: 5 * ease((34 - d) / 10), k: 0.1, d: d - 14, fill: true, key: 'out' }); }
      scene.items = items; scene.lights = lights.filter((l) => l.i > 0.02).sort((a, b) => a.d - b.d).slice(0, 5); P.walls = solid.filter((w) => Math.abs(w.z - cam.z) < w.r + 1.5);
    };
    V.lost = () => { if (!over) { over = true; L.stop(); resolve(instead()); } }; snd.ready('floor', 'breath', 'switch', 'handle', 'open'); drone.set('empty', 2); she(0); lay(); G.warm({ items: things.map((o) => o.it) });
    V.loop((dt, now) => {
      if (!over) walk(C, dt); t += dt; let d = she(dt); for (const it of row) d = Math.min(d, dist(cam, it.face[0], it.face[2])); hush(d, 6, 2); if (t > 0.8) L.say(SAYS.first); if (cam.z < Z.tiny[0] - 3) L.say(SAYS.tiny);
      if (exit.door.go) { opened = Math.min(1, opened + dt / 0.9); exit.leaf.place(ease(opened)); } else if (cam.z < BACK + 1.6) cam.z = BACK + 1.6; if (!over && cam.z < BACK + 0.55 && Math.abs(cam.x - DOOR.x) < 0.6) end();
      lay(); L.step(now); G.frame(scene, now);
    });
    if (window.WFS?.test) window.WFS.walk = { cam, C, V, G, scene, P, her: X, W: L, lunch: true, end, skip(d) { X.state = 'walks'; X.up = 1; X.d = d; road[0] = [SEAT.x, SEAT.z]; along = len(road); const p = spot(d - 7); cam.x = p.x; cam.z = p.z; const q = spot(d); cam.yaw = Math.atan2(q.x - p.x, -(q.z - p.z)); }, get along() { return along; } };
  });
}

// ───────────────────────── in words ─────────────────────────
const TEXT = [
  [['It’s got your tray. When you’re nearly close enough to touch it, it stands up, and it walks off between the tables. The lamps come on over it as it goes.'], SAYS.up],
  [['Somebody’s stacked up all the tables and chairs, right up to the ceiling, and there’s only one way through. It’s waiting for you at the corner.']],
  [['There’s one long table, and it’s got everybody’s lunch on it. It walks down the other side, level with you. The food’s hot at this end, and by the time you get to the other end there’s fur on it.']],
  [['All of the tables are on the ceiling, with the trays still on them. The lamps are on the floor. You step over the wires.']],
  [['There are hundreds of tables in this part, and they only come up to your ankles.'], SAYS.tiny],
];
export function lunchText(io) {
  return new Promise((resolve) => {
    const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); root.append(win('THE CANTEEN', [say, acts])); let n = -1;
    const put = (l, b) => { clear(say); clear(acts); say.append(...l); acts.append(...b); }; const go = (t, f) => btn(t, f, { cls: 'pixel' });
    const next = () => { n += 1; snd.play('floor'); const t = TEXT[n]; if (!t) { put([h('p', gentle() ? 'There’s a hatch with a light on, and there’s a door next to it, and it goes out through the door.' : 'There’s a line of people waiting for the hatch. None of them has got a face, and none of them moves up. There’s a door at the front, and it goes out through the door.')], [go('GO OUT', () => { snd.play('open', { v: 0.6 }); clear(io.stage); resolve(null); })]); return; }
      put([...t[0].map((l) => h('p', l)), ...(t[1] ? [flatWhisper(t[1])] : [])], [go('GO AFTER IT', next), go('STAY HERE', () => { say.append(h('p', 'It stops. It’s waiting for you.')); })]); };
    put([h('p', 'It’s still in your seat. It’s a long way away, and there’s fog in here.'), flatWhisper(SAYS.first)], [go('GO OVER TO IT', next)]);
  });
}
