// The canteen on the fourth normal day (docs/khan/HORROR7.md), when lunch is over and somebody's still in her seat.
// She's a long way off. When Khan gets close she stands up and goes away into the fog, and after that there are only
// tables, however far she walks.
//
// There's a rule. Everybody's lunch is hot next to the way out, and the further away from it she gets the colder it is,
// until there isn't any. The one she was following always goes the wrong way. After two minutes the radio in the
// kitchen comes on, and she can hear which way it is.
import { h, win, clear, btn, sleep } from '../dom.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { voice } from './tape.js';
import { stage } from './nights.js';
import { mat4 } from './gl.js';
import { mesh, person, doorway } from './places.js';
import { leaf } from './halls.js';
import { whispers, flatWhisper } from './whisper.js';
import { clamp, ease, wrap, bearing, dist, panOf, supported3d, open3d, controls, sayer, fullscreen, coarse, keysLine, feet, hush, loud } from './view.js';

const [DX, DZ, H] = [6.6, 3.1, 3.7]; const SEAT = { x: 2.3, z: -7 * DZ + 0.78 }; const OUT = { x: -4.5 * DX + 1.4, z: 3 * DZ }; const DOOR = OUT.x - 1.4;   // all of it's facing back toward the tables
// What's on the tables, by how far it is to the way out.
const FOOD = [
  { to: 11, say: ['It’s hot. Somebody’s just put it down.', 'That one’s hot, too.'] }, { to: 20, say: ['It’s warm.', 'It’s still a bit warm.'] },
  { to: 30, say: ['It’s cold.', 'It’s gone cold. Somebody’s eaten half of it.'] }, { to: 42, say: ['It’s stone cold. There’s only the soup left.', 'That’s been here since yesterday.'] },
  { to: 1e9, say: ['There’s fur on it.', 'It’s empty. It’s got dust in it.'] },
];
const SAYS = {
  first: ['She’s still in my seat.'], ask: ['Do they like you better than me?'], up: ['That’s my coat.', 'She walks like me.'], seat: ['She’s eaten the carrots. I hate carrots.'],
  lost: ['The door’s next to the trays. It was right there.', 'There are twenty-seven tables in here. I’ve counted them. I get bored when Flight talks.', 'I’ve had lunch in here every day for five years.', 'I don’t know where I am.', 'Nobody’s coming to look for me. They all think that I’m with them.'],
  again: ['She’s sitting down again. She’s waiting for me.'], help: ['I can smell rice.', 'There’s a radio on.'], out: ['There it is.'],
};

function table(G, food) {
  const m = mesh(); m.box('wood', 0, 0.74, 0, 5.2, 0.05, 0.85, { sh: 1.35 }); for (const s of [-2.3, 0, 2.3]) m.box('iron', s, 0.36, 0, 0.05, 0.72, 0.6, { sh: 1.4 });
  for (let k = 0; k < 9; k++) for (const s of [-1, 1]) {
    const X = -2.3 + k * 0.575; const Z = s * 0.22; const n = k * 2 + (s > 0 ? 1 : 0); const off = food >= 3 ? 0.35 * Math.sin(n * 5.1) : 0; m.tube('wood', X, 0.45, s * (0.78 + (food >= 3 && n % 5 === 0 ? 0.12 : 0)), 0.15, 0.04, { seg: 7, sh: 1.2 }); m.box('iron', X, 0.215, s * 0.78, 0.04, 0.43, 0.04, { sh: 1.4, faces: 'nsew' });
    if (food === 4 && n % 3) continue; m.box('iron', X, 0.774, Z, 0.42, 0.018, 0.3, { sh: 2.7, faces: 'nstew', ry: off });
    // A bowl of rice, a bowl of soup, something on a plate, and the chopsticks. Less of it each time.
    m.tube(food === 4 ? 'gray' : 'white', X - 0.1, 0.813, Z, 0.045, 0.06, { r2: 0.07, seg: 8, sh: food === 4 ? 0.7 : 0.95, inside: food >= 2, foot: 0.8 }); if (food < 2) m.tube('white', X - 0.1, 0.85, Z, 0.066, 0.03, { r2: 0.02, seg: 8, sh: 1.5 }); else if (food === 2 && n % 2) m.tube('white', X - 0.1, 0.815, Z, 0.05, 0.02, { r2: 0.035, seg: 8, sh: 1.2 }); else if (food === 4) m.tube('straw', X - 0.1, 0.84, Z, 0.06, 0.03, { r2: 0.03, seg: 7, sh: 0.5 });
    m.tube('dark', X + 0.09, 0.803, Z - 0.03 * s, 0.05, 0.04, { r2: 0.065, seg: 7, sh: 1.8 }); if (food < 3) m.box('white', X + 0.05, 0.79, Z + 0.08 * s, 0.17, 0.012, 0.09, { sh: 0.85, faces: 'nstew' }); if (food < 2 || (food === 2 && n % 3 === 0)) m.box('straw', X + 0.05, 0.806, Z + 0.08 * s, 0.11, 0.024, 0.05, { sh: 0.75, ry: n }); m.box('wood', X - 0.06, 0.787, Z + 0.12 * s, 0.22, 0.008, 0.012, { sh: 1.8, faces: 't', ry: food >= 2 ? Math.sin(n * 3) * 0.7 : 0 });
  }
  return G.mesh(m);
}
// The hatch with the light on, and the door next to it. There's a wall behind them, and nothing else has one.
function wayOut(G) {
  const m = mesh(); const door = { k: 0 }; m.box('dark', -3.4, 1.65, 0.012, 6.2, 1.3, 0.02, { faces: 's' }); m.box('glow', -3.4, 1.65, 0.026, 6, 1.12, 0.01, { faces: 's' }); for (let i = 0; i < 7; i++) m.box('dark', -6.3 + i * 0.97, 1.65, 0.034, 0.05, 1.14, 0.012, { sh: 1.4 }); m.box('iron', -3.4, 0.5, 0.45, 6.4, 1, 0.8, { sh: 1.5 }); for (let i = 0; i < 5; i++) { m.box('iron', -5.8 + i * 1.15, 1.03, 0.5, 0.8, 0.05, 0.5, { sh: 2.4 }); m.tube('white', -5.8 + i * 1.15, 1.1, 0.5, 0.24, 0.1, { r2: 0.2, seg: 10, sh: 1.3 }); }
  doorway(m, 1.4, 0.012, 0, { w: 0.92, h: 2.04 }); const port = { door }; const it = leaf(G, port, { x: 1.4, z: 0.05, ry: 0 }); return { items: [G.mesh(m), it], leaf: it, door };
}

export function lunchWidget(io, spec) {
  const instead = () => (spec.fallback ? spec.fallback(io, spec) : Promise.resolve(null));
  if (!supported3d()) return instead();
  return new Promise((resolve) => {
    const root = stage(io, 'k3w'); const V = open3d('The canteen, with nobody in it but whoever’s in your seat.'); if (!V) { resolve(instead()); return; }
    const { G } = V; const cam = { x: 3.3, y: 1.5, z: 1.9, yaw: -0.03, pitch: -0.05, roll: 0, fov: 1.12 }; const S = sayer(); const W = whispers(io, V, S); const P = { walls: [], bounds: null }; const say1 = (k, n = 9) => W.say(...SAYS[k].slice(0, n));
    const kinds = FOOD.map((f, i) => table(G, i)); const room = mesh(); const big = 24; room.quad('lino', [-big, 0, big], [big, 0, big], [big, 0, -big], [-big, 0, -big]); room.quad('plaster', [-big, H, -big], [big, H, -big], [big, H, big], [-big, H, big], { sh: 0.75 }); const b2 = big - 1; for (const [a, b] of [[[-b2, -b2], [b2, -b2]], [[b2, -b2], [b2, b2]], [[b2, b2], [-b2, b2]], [[-b2, b2], [-b2, -b2]]]) room.quad('plaster', [a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], H, b[1]], [a[0], H, a[1]]); const floor = G.mesh(room);
    const lm = mesh(); lm.box('iron', 0, H - 0.35, 0, 1.5, 0.05, 0.22, { sh: 1.3, faces: 'nsewtb' }); for (const s of [-0.6, 0.6]) lm.box('iron', s, H - 0.165, 0, 0.02, 0.33, 0.02, { sh: 1.3 }); lm.box('glow', 0, H - 0.385, 0, 1.4, 0.03, 0.1, { faces: 'nsewb' }); const lamp = G.mesh(lm);
    // The side with the windows. It's there until she's looked away from it.
    const wm = mesh(); wm.quad('plaster', [1.65 * DX, 0, 8], [1.65 * DX, 0, -34], [1.65 * DX, H, -34], [1.65 * DX, H, 8]); for (let i = 0; i < 9; i++) { wm.box('glow', 1.65 * DX - 0.015, 2.1, 5 - i * 4.6, 2.6, 1.7, 0.02, { ry: -Math.PI / 2, faces: 's' }); for (const o of [-1.3, 0, 1.3]) wm.box('wood', 1.65 * DX - 0.05, 2.1, 5 - i * 4.6 + o, 0.05, 1.8, 0.07, { sh: 1.6 }); } const windows = G.mesh(wm);
    // There's one real wall in here, and the way out's in it.
    const bm = mesh(); bm.quad('plaster', [24, 0, 0], [-24, 0, 0], [-24, H, 0], [24, H, 0]); bm.box('wood', 0, 0.06, -0.02, 48, 0.12, 0.03, { sh: 0.7, faces: 'n' }); const back = G.mesh(bm); const exit = wayOut(G); for (const it of exit.items) { const T = mat4.at(OUT.x, 0, OUT.z - 0.01, Math.PI); if (it.place) { const place = it.place; it.place = (o) => { place(o); it.m = mat4.mul(T, it.m); }; it.place(0); } else it.m = T; }
    const her = person(G, { w: 0.56, h: 1.72 }); const H2 = { state: 'sits', x: SEAT.x, z: SEAT.z, up: 0, path: [], times: 0, away: 0 };
    const env = { amb: 0.085, fogK: 0.1, fogC: 0.3, fogS: 0.015, snow: 0 }; const scene = { items: [], lights: [], env, cam, hand: null }; let over = false; let t = 0; let since = 0; let best = 1e9; let radio = 0; let opened = 0; let touched = 0; let lostT = 0; let seat = false;
    const act = btn('TOUCH THE BOWL', () => { act.blur(); touch(); }, { cls: 'pixel on' }); act.hidden = true; const C = controls(V, cam, { press: { KeyF: () => { if (!act.hidden) touch(); } } });
    const keys = keysLine(coarse() ? [['', 'Drag to look around']] : [['W A S D', 'walk'], ['mouse', 'look'], ['shift', 'faster']]); root.append(V.box, S.el, keys, h('div.k3-btns', act, fullscreen(V)), C.pad); setTimeout(() => keys.classList.add('gone'), 9000);
    const lost = () => H2.times > 0; const kind = (x, z) => { if (!lost()) return x > 0 && x < 5 && Math.abs(z + 7 * DZ) < 1 ? 2 : 3; const d = dist(OUT, x, z); return FOOD.findIndex((f) => d < f.to); };
    const touch = () => { const n = act.at; if (n == null) return; const l = FOOD[n].say; W.drop(); W.say(l[touched % l.length]); if (!W.busy) S.say(l[touched % l.length], { cls: 'whisper', ms: 3000 }); touched += 1; snd.play('key', { v: 0.25, rate: 1.4 }); };
    // Only the tables that she's near enough to see.
    const lay = () => {
      const items = [floor]; const walls = []; const cx = Math.round(cam.x / DX); const cz = Math.round(cam.z / DZ); floor.m = mat4.at(Math.round(cam.x / 6) * 6, 0, Math.round(cam.z / 6) * 6, 0); let close = null;
      for (let i = cx - 3; i <= cx + 3; i++) for (let j = cz - 6; j <= cz + 6; j++) { const [x, z] = [i * DX, j * DZ]; const d = Math.hypot(Math.max(0, Math.abs(cam.x - x) - 2.6), cam.z - z); if (d > 19 || (z > OUT.z - 4 && lost())) continue; const n = kind(x, z); items.push({ ...kinds[n], m: mat4.at(x, 0, z, 0) }); if (d < 4) { walls.push({ x, z, hw: 2.62, hd: 0.46, ry: 0 }, { x, z: z + 0.78, hw: 2.45, hd: 0.13, ry: 0 }, { x, z: z - 0.78, hw: 2.45, hd: 0.13, ry: 0 }); if (d < 1.7 && Math.abs(cam.x - x) < 3.6 && (!close || d < close.d)) close = { d, n, z }; } }
      const lights = []; for (let i = cx - 1; i <= cx + 1; i++) for (let j = -1; j <= 1; j++) { const lz = (Math.round(cam.z / (DZ * 3)) + j) * DZ * 3 + DZ / 2; const lx = i * DX; const on = (((i * 7 + Math.round(lz / DZ)) % 3) + 3) % 3 !== 0; items.push({ ...lamp, m: mat4.at(lx, 0, lz, 0) }); if (on) { const d = dist(cam, lx, lz); lights.push({ x: lx, y: H - 0.5, z: lz, k: 0.2, i: 3.2 * ease((15 - d) / 5), d }); } }
      if (windows.on) { items.push(windows); lights.push({ x: 1.65 * DX - 1.2, y: 2.4, z: clamp(cam.z - 4, -30, 4), i: 5, k: 0.07, d: 3 }); }
      if (lost()) { exit.leaf.place(ease(opened)); back.m = mat4.at(Math.round(cam.x / 6) * 6, 0, OUT.z, 0); if (OUT.z - cam.z < 22) items.push(back); const d = dist(cam, OUT.x + 1, OUT.z); if (d < 26) items.push(...exit.items); lights.push({ x: OUT.x + 3.2, y: 2, z: OUT.z - 1.6, i: 6 * ease((34 - d) / 10), k: 0.1, d: d - 14 }); walls.push({ x: cam.x, z: OUT.z + 0.2, hw: 6, hd: 0.22, ry: 0 }, { x: OUT.x + 3.4, z: OUT.z - 0.45, hw: 3.2, hd: 0.42, ry: 0 }); }
      if (H2.state !== 'gone') items.push(her); if (windows.on) walls.push({ x: 1.65 * DX, z: -13, hw: 0.2, hd: 22, ry: 0 });
      scene.items = items; scene.lights = lights.filter((l) => l.i > 0.02).sort((a, b) => a.d - b.d).slice(0, 5); P.walls = walls; act.at = close?.n; act.hidden = !(lost() && close && H2.state !== 'rises');
    };
    const walk = feet(cam, P, { speed: 1.75 }); const end = async () => { if (over) return; over = true; act.hidden = true; C.walk = C.look = false; C.release(); snd.play('switch', { v: 0.6, rate: 0.6 }); for (let i = 0; i < 16; i++) { opened = i / 15; await sleep(40); if (!V.alive) return; } root.classList.add('k3-black'); await sleep(1300); W.stop(); V.close(); clear(io.stage); loud(0.6); resolve(null); };
    // She gets up, and she goes down between the tables, and she's a bit faster than Khan is.
    const she = (dt) => {
      const d = dist(cam, H2.x, H2.z);
      if (H2.state === 'sits') { if (d < 9 && !lost()) say1('ask'); if (d < (lost() ? 6 : 5)) { H2.state = 'rises'; H2.t = 0; H2.times += 1; if (H2.times === 1) say1('up'); } }
      else if (H2.state === 'rises') { H2.t += dt / 1.1; H2.up = ease(H2.t); if (H2.t >= 1.25) { H2.state = 'walks'; const far = Math.sign(H2.z - OUT.z) || -1; H2.path = [[H2.x < 0 ? Math.floor(H2.x / DX) * DX + DX / 2 : Math.round((H2.x - DX / 2) / DX) * DX + DX / 2, H2.z], [H2.x < 0 ? Math.floor(H2.x / DX) * DX + DX / 2 : Math.round((H2.x - DX / 2) / DX) * DX + DX / 2, H2.z + far * 90]]; } }
      else if (H2.state === 'walks') { const [x, z] = H2.path[0]; const q = dist(H2, x, z); const v = Math.min(q, 2.75 * dt); if (q > 0.02) { H2.x += (x - H2.x) / q * v; H2.z += (z - H2.z) / q * v; } else H2.path.shift(); if (d > 21 || !H2.path.length) { H2.state = 'gone'; H2.away = 0; } }
      else { H2.away += dt; if (H2.away > 26 && H2.times < 4 && dist(cam, OUT.x, OUT.z) > 24) { // She's sitting down further on, on the side that isn't the way out.
        const a = Math.atan2(cam.z - OUT.z, cam.x - OUT.x); const i = Math.round((cam.x + Math.cos(a) * 13) / DX); const j = Math.round((cam.z + Math.sin(a) * 13) / DZ); const [x, z] = [i * DX + 2.3, j * DZ + 0.78]; if (dist(cam, x, z) > 9.5) { Object.assign(H2, { state: 'sits', x, z, up: 0 }); say1('again'); } } }
      her.face = [H2.x, -0.42 * (1 - H2.up), H2.z]; return H2.state === 'gone' ? 99 : d;
    };
    V.lost = () => { if (!over) { over = true; W.stop(); resolve(instead()); } }; snd.ready('floor', 'breath'); drone.set('empty', 2); lay(); G.warm(scene);
    V.loop((dt, now) => {
      if (!over) walk(C, dt); t += dt; const d = she(dt); hush(d, 9, 2.6); if (t > 0.8) say1('first'); lay();
      if (lost() && !over) {
        lostT += dt; const q = dist(cam, DOOR, OUT.z); if (q < best - 7) { best = q; since = 0; } since += dt; if (!seat && dist(cam, SEAT.x, SEAT.z) < 1.9 && H2.state !== 'sits') { seat = true; say1('seat'); }
        if (windows.on && lostT > 3 && (cam.x < DX * 0.2 || Math.abs(wrap(cam.yaw - Math.PI / 2)) > 1.7)) windows.on = false;
        for (const [i, at] of [9, 24, 46, 74, 104].entries()) if (lostT > at && !W.busy) say1('lost', i + 1);
        if (since > 105 || lostT > 190) { radio -= dt; if (radio <= 0) { radio = 9.5; const k = clamp(1.6 / (1 + q * 0.05), 0.3, 1); voice.jingle(4, { pan: panOf(bearing(cam, OUT.x, OUT.z)), v: k }); say1('help'); } }
        if (q < 9) say1('out'); if (q < 1.35 && Math.abs(bearing(cam, DOOR, OUT.z)) < 1.1) end();
      }
      G.frame(scene, now);
    });
    if (window.WFS?.test) window.WFS.walk = { cam, C, V, scene, P, her: H2, OUT, W, act, lunch: true, end, get since() { return since; }, set since(v) { since = v; }, get lost() { return lost(); } };
  });
}

export function lunchText(io) {
  return new Promise((resolve) => {
    const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); root.append(win('THE CANTEEN', [say, acts])); let at = 3; let wrong = 0; let told = 0;
    const put = (l, b) => { clear(say); clear(acts); say.append(...l); acts.append(...b); }; const go = (t, f) => btn(t, f, { cls: 'pixel' });
    const lost = (first) => { const l = FOOD[clamp(at, 0, 4)].say[wrong % 2]; if (at < 0) { put([h('p', 'There’s a hatch with a light on, and a door next to it.'), flatWhisper(SAYS.out[0])], [go('GO OUT', () => { clear(io.stage); resolve(null); })]); return; }
      const w = SAYS.lost[Math.min(told++, SAYS.lost.length - 1)]; put([h('p', first ? 'You go after her, and then you can’t see her any more. You can’t see the walls, either. There are only tables.' : 'There are more tables. Everybody’s left their lunch on them.'), flatWhisper(l), flatWhisper(w), ...(wrong > 3 ? [h('p', 'There’s a radio on somewhere, back the other way from her.')] : [])], [go('GO WHERE THE FOOD’S WARMER', () => { at -= 1; snd.play('floor'); lost(); }), go('GO THE WAY SHE WENT', () => { at = Math.min(4, at + 1); wrong += 1; snd.play('floor'); lost(); })]); };
    put([h('p', 'It’s still in your seat. It’s a long way away, and there’s fog in here.'), flatWhisper(SAYS.first[0])], [go('GO OVER TO IT', () => put([h('p', 'It’s got your tray. When you’re nearly close enough to touch it, it stands up, and it walks off between the tables.'), ...SAYS.up.map(flatWhisper)], [go('GO AFTER IT', () => lost(true))]))]);
  });
}
