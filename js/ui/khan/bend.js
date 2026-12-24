// Before the eighth night (docs/khan/HORROR7.md): she goes out for a run before it's light, and she goes into the first
// bend, and it doesn't end. It gets tighter. The rails come in, and the hedges go up, and after a while she can touch
// both sides, and it's still going left.
//
// It never comes out anywhere. The way out is to turn around: the straight's right behind her, and so is the gate.
//
// The bend's made of short pieces, and she's always in the first quarter of one of them. The rest are put around it,
// since the real thing would go through itself.
import { h, win, clear, btn, sleep } from '../dom.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { stage } from './nights.js';
import { still } from './shimmer.js';
import { mat4 } from './gl.js';
import { mesh } from './places.js';
import { join } from './maze.js';
import { whispers, flatWhisper } from './whisper.js';
import { clamp, ease, wrap, supported3d, open3d, controls, sayer, fullscreen, coarse, keysLine, loud } from './view.js';

const L = 3; const FIRST = 7; const TIGHT = 46;   // meters in a piece · the straight before it · where it's as tight as it gets
const radius = (i) => (i < FIRST ? 0 : i >= TIGHT ? 1.5 : 38 * (1.5 / 38) ** ((i - FIRST) / (TIGHT - FIRST)));
const half = (i) => 3.2 + (0.46 - 3.2) * ease((i - FIRST) / (TIGHT - FIRST - 4));
const tall = (i) => 1.05 + 2.3 * ease((i - 14) / 26);
const SAYS = [
  [2, ['It’s only four hundred meters to the clubhouse turn.']], [11, ['There it is. It’s left-handed, and then it’s the straight.']], [19, ['I’ve been turning left for a while.']], [25, ['It’s only a long bend.', 'I’ve run this every day for five years.']],
  [31, ['That’s three circles. I’ve gone around three times, and I haven’t passed the gate.']], [36, ['I’ve counted it wrong. I’m tired.']], [41, ['The rail’s touching me.', 'It’s touching me on both sides.']], [47, ['It has to come out somewhere.', 'It doesn’t come out.']],
];
const HELP = ['That’s the gate. It’s behind me.', 'How is it behind me?'];
const OUT = ['I’ve only been running for a minute.'];

// One piece: grass, a white rail and a hedge on each side of it, curving to the left.
function piece(G, i, { straight = false, gate = false } = {}) {
  const m = mesh(); const R = straight ? 0 : radius(i); const w = (k) => (straight ? 3.2 : half(i + k)); const t = (k) => (straight ? 1.05 : tall(i + k)); const len = straight ? L : Math.min(L, R ? R * 0.55 : L); const n = R && R < 12 ? 6 : 3;
  const at = (k, lat, y = 0) => { const s = k * len; if (!R) return [lat, y, -s]; const a = s / R; const r = R + lat; return [-R + r * Math.cos(a), y, -r * Math.sin(a)]; };
  for (let j = 0; j < n; j++) {
    const [a, b] = [j / n, (j + 1) / n]; const [wa, wb, ta, tb] = [w(a), w(b), t(a), t(b)]; const sh = (Math.floor((i + 40) / 2) % 2 ? 1.1 : 0.84);
    m.quad('turf', at(a, -wa - 0.5), at(a, wa + 0.5), at(b, wb + 0.5), at(b, -wb - 0.5), { sh });
    for (const s of [-1, 1]) {
      const [ha, hb] = [s * (wa + 0.42), s * (wb + 0.42)]; const q = [at(a, ha), at(b, hb), at(b, hb + s * 0.06, tb), at(a, ha + s * 0.06, ta)]; m.quad('turf', ...(s < 0 ? q : [q[1], q[0], q[3], q[2]]), { sh: [0.35, 0.35, 0.62, 0.62] }); const top = [at(a, ha + s * 0.06, ta), at(b, hb + s * 0.06, tb), at(b, hb + s * 0.8, tb + 0.05), at(a, ha + s * 0.8, ta + 0.05)]; m.quad('turf', ...(s < 0 ? top : [top[1], top[0], top[3], top[2]]), { sh: 0.7 });
      // The rail, as a flat white strip that's facing her, and its top edge.
      const [ra, rb] = [s * (wa + 0.05), s * (wb + 0.05)]; const strip = (y0, y1, o) => { const p = [at(a, ra + s * o, y0), at(b, rb + s * o, y0), at(b, rb + s * o, y1), at(a, ra + s * o, y1)]; m.quad('white', ...(s < 0 ? p : [p[1], p[0], p[3], p[2]]), { sh: 0.95 }); }; strip(0.98, 1.07, 0); const cap = [at(a, ra, 1.07), at(b, rb, 1.07), at(b, rb + s * 0.07, 1.07), at(a, ra + s * 0.07, 1.07)]; m.quad('white', ...(s < 0 ? cap : [cap[1], cap[0], cap[3], cap[2]]), { sh: 1.2 });
      if (j % 3 === 0) { const [px, , pz] = at(a, ra + s * 0.05); m.box('white', px, 0.5, pz, 0.05, 1, 0.05, { sh: 0.8 }); }
    }
  }
  // The timing gate: two posts with a box on each of them, and a small light.
  if (gate) for (const s of [-1, 1]) { m.box('iron', s * 2.7, 0.6, -L / 2, 0.09, 1.2, 0.09, { sh: 2 }); m.box('enamel', s * 2.7, 1.28, -L / 2, 0.24, 0.32, 0.18, { sh: 1.4 }); m.box('glow', s * 2.7, 1.28, -L / 2 + 0.095, 0.12, 0.05, 0.01, { faces: 's' }); m.box('glow', s * 2.7, 1.28, -L / 2 - 0.095, 0.12, 0.05, 0.01, { faces: 'n' }); }
  const end = at(1, 0); return { it: G.mesh(m), i, R, len, straight, gate, half: (k) => w(k), end: { x: end[0], z: end[2], ry: R ? len / R : 0 } };
}

export function bendWidget(io, spec) {
  const instead = () => (spec.fallback ? spec.fallback(io, spec) : Promise.resolve(null));
  if (!supported3d()) return instead();
  return new Promise((resolve) => {
    const root = stage(io, 'k3w'); const V = open3d('A track before it gets light, with a white rail down each side of it.'); if (!V) { resolve(instead()); return; }
    const { G } = V; const calm = still(); const cam = { x: 0, y: 1.52, z: 0, yaw: 0, pitch: -0.05, roll: 0, fov: 1.16 }; const S = sayer(); const W = whispers(io, V, S); const C = controls(V, cam);
    const env = { amb: 0.055, fogK: 0.05, fogC: 0.13, fogS: 0.045, snow: 0, sky: true }; const scene = { items: [], lights: [], env, cam, hand: null };
    // The pieces, by number. Behind her they can be swapped for the straight that she started on.
    const all = new Map(); const get = (i) => { if (!all.has(i)) all.set(i, piece(G, i, back != null && i <= back ? { straight: true, gate: i === back - 2 } : { gate: i === 1 })); return all.get(i); };
    let back = null; let cur = 0; let s = 1; let lat = 0; let v = 0; let vs = 0; let gone = 0; let foot = 0; let t = 0; let tightT = 0; let beep = 2; let over = false; let far = 0; let bob = 0;
    const keys = keysLine(coarse() ? [['', 'Drag to look around']] : [['W A S D', 'run'], ['mouse', 'look']]); root.append(V.box, S.el, keys, h('div.k3-btns', fullscreen(V)), C.pad); setTimeout(() => keys.classList.add('gone'), 9000);
    const end = async () => { if (over) return; over = true; C.walk = C.look = false; C.release(); snd.play('key', { v: 0.8, rate: 1.7 }); W.say(...OUT); await sleep(2600); root.classList.add('k3-black'); await sleep(1200); W.stop(); V.close(); clear(io.stage); loud(0.6); resolve(null); };
    // Where she is in her own piece, along it and across it, from wherever she's facing. Its far end is the next one's near end.
    const move = (dt) => {
      const c = C.read(); cam.yaw = wrap(cam.yaw + c.turn * dt * 1.9); const p = get(cur); const T = p.R ? s / p.R : 0; const rel = wrap(cam.yaw + T); const q = Math.hypot(c.f, c.s) || 1;
      // Her legs know the way. If she's facing along it, the bend turns her too.
      const max = over ? 0 : 1.5 + 5 * ease((half(Math.min(cur, back ?? cur)) - 0.5) / 2.4); const run = max * (c.run ? 1.15 : 1); v += (c.f / q * run - v) * (1 - Math.exp(-dt * 3.2)); vs += (c.s / q * run * 0.6 - vs) * (1 - Math.exp(-dt * 6));
      const ahead = Math.cos(rel) * v - Math.sin(rel) * vs; const across = Math.sin(rel) * v + Math.cos(rel) * vs; const ds = ahead * dt / (p.R ? Math.max(0.35, 1 + lat / p.R) : 1); s += ds; const room = Math.max(0.06, p.half(clamp(s / p.len, 0, 1)) - 0.3); lat = clamp(lat + across * dt, -room, room);
      if (p.R && Math.abs(rel) < 1.4) cam.yaw = wrap(cam.yaw - ds / p.R);
      while (s >= get(cur).len) { const e = get(cur).end; s -= get(cur).len; cam.yaw = wrap(cam.yaw + e.ry); cur += 1; if (cur > far) far = cur; } while (s < 0) { if (cur <= -6) { s = 0; break; } cur -= 1; const e = get(cur).end; s += get(cur).len; cam.yaw = wrap(cam.yaw - e.ry); }
      const w = Math.hypot(ahead, across) * dt; gone += w; bob += w * 2.2; if (gone > 1.15 + v * 0.06) { gone = 0; foot ^= 1; snd.play('snow', { v: 0.2, rate: 1.25, pan: foot ? 0.12 : -0.12 }); }
      const g = get(cur); const a = g.R ? s / g.R : 0; const r = g.R + lat; cam.x = g.R ? -g.R + r * Math.cos(a) : lat; cam.z = g.R ? -r * Math.sin(a) : -s; cam.y = 1.52 + (calm ? 0 : Math.sin(bob) * 0.035 * clamp(v / 5, 0, 1)); return rel;
    };
    const lay = () => {
      const items = []; const lights = [{ x: cam.x, y: 2.6, z: cam.z, i: 0.9, k: 0.12 }]; const put = (p, T) => { p.it.m = mat4.at(T.x, 0, T.z, T.ry); items.push(p.it); if (p.gate) { const q = join(T, { x: 0, z: -L / 2, ry: 0 }); lights.push({ x: q.x, y: 1.4, z: q.z, i: 0.85, k: 0.5 }); } };
      let T = { x: 0, z: 0, ry: 0 }; let turned = 0; for (let i = cur; i < cur + 14 && turned < 2.7; i++) { const p = get(i); put(p, T); T = join(T, p.end); turned += Math.abs(p.end.ry); }
      T = { x: 0, z: 0, ry: 0 }; turned = 0; for (let i = cur - 1; i > cur - 12 && turned < 2.7; i--) { const p = get(i); const c = Math.cos(p.end.ry); const n = Math.sin(p.end.ry); T = join(T, { x: -(c * p.end.x - n * p.end.z), z: -(n * p.end.x + c * p.end.z), ry: -p.end.ry }); put(p, T); turned += Math.abs(p.end.ry); }
      scene.items = items; scene.lights = lights.slice(0, 5); for (const [i, p] of all) if (Math.abs(i - cur) > 16) { G.free(p.it); all.delete(i); }
    };
    V.lost = () => { if (!over) { over = true; W.stop(); resolve(instead()); } }; snd.ready('snow', 'key', 'breath'); drone.set('empty', 2); lay(); G.warm(scene);
    V.loop((dt, now) => {
      t += dt; const rel = move(dt); if (!over) for (const [at, l] of SAYS) if (cur >= at) W.say(...l);
      env.fogK += ((cur > 24 && back == null ? 0.075 : 0.05) - env.fogK) * dt * 0.4;
      // Once it's as tight as this, what's behind her is the straight. She only has to look.
      if (back == null && cur >= 38 && Math.abs(rel) < 1) { back = cur - 1; for (const [i, p] of all) if (i <= back) { G.free(p.it); all.delete(i); } } else if (back != null && !over && cur > back + 1 && Math.abs(rel) < 1) { const to = cur - 1; for (const [i, p] of all) if (i <= to) { G.free(p.it); all.delete(i); } back = to; }
      if (back != null && !over) { tightT += dt; if (tightT > 40) { beep -= dt; if (beep <= 0) { beep = 4.2; snd.play('key', { v: 0.45, rate: 1.7, pan: clamp(Math.sin(Math.PI - rel) * 0.7, -1, 1) }); if (tightT > 48) W.say(...HELP); } } if (cur <= back - 2 && (cur < back - 2 || s < L / 2)) end(); }
      lay(); G.frame(scene, now);
    });
    if (window.WFS?.test) window.WFS.walk = { cam, C, V, scene, W, bend: true, get cur() { return cur; }, set cur(n) { cur = n; s = 0.5; lat = 0; }, get s() { return s; }, get back() { return back; }, get rel() { const p = get(cur); return wrap(cam.yaw + (p.R ? s / p.R : 0)); }, end };
  });
}

export function bendText(io) {
  return new Promise((resolve) => {
    const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); let n = 0; root.append(win('THE TRACK', [say, acts]));
    const at = ['It’s the clubhouse turn, and it goes left.', 'It’s still going left.', 'It’s still going left, and it’s getting tighter.', 'The rails have come in. You could touch both of them.', 'You’re going sideways. The hedges are over your head, and it goes left.', 'It goes left.'];
    const words = [SAYS[1][1], SAYS[2][1], SAYS[3][1], SAYS[4][1], SAYS[6][1], SAYS[7][1]];
    const show = () => { const k = Math.min(n, at.length - 1); clear(say); clear(acts); say.append(h('p', at[k]), ...words[k].map(flatWhisper), ...(n > 5 ? [h('p', 'Something’s beeping behind you.'), flatWhisper(HELP[0])] : [])); acts.append(btn('KEEP RUNNING', () => { n += 1; snd.play('snow', { rate: 1.25 }); show(); }, { cls: 'pixel' })); if (n >= 3) acts.append(btn('TURN AROUND', () => { clear(say); clear(acts); say.append(h('p', 'It’s the straight. The timing gate’s right there. You’re about ten steps away from it.'), ...OUT.map(flatWhisper)); acts.append(btn('CONTINUE', () => { clear(io.stage); resolve(null); }, { cls: 'pixel' })); }, { cls: 'pixel' })); };
    show();
  });
}
