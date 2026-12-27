// Three more things in the trench (Agnes Khan's horror; docs/khan/HORROR18.md §9.1). The first two are events, like the ones in trench_events.js, and T is the same T.
//
//   buried(G, T, o)   a shell comes down on the dugout that she's in. She has to dig, and she has to stop when the earth above her moves. Somebody's digging toward her from the other side
//   over(G, T, o)     it's blocked, so she has to climb out and crawl over open ground to where it goes on. Whoever moves while a flare's burning gets seen
//   boots(T, ids)     .step(E, dt): one pair of boots behind her, always one bend back. They stop when she stops, and a bit later every time. They can't get to her
import { dig, piece, bag, noise, dicer, mix, brim, bottom, duck, tubeOf, skin, H, LEAN, fine } from './trench_kit.js';
import { open, close, lining, face, put, AIR } from './trench_line.js';
import { wire, lampOn } from './trench_props.js';
import { field, lampUp } from './trench_field.js';
import { dugout } from './trench_rooms.js';
import { loose } from './trench_places.js';
import { along, burst, shells } from './trench_shell.js';
import { mat4 } from '../gl.js';
import { snd } from '../snd.js';
import { ease, clamp, panOf, bearing, dist } from '../view.js';

const PI = Math.PI;
// ───────────────────────── buried ─────────────────────────
export function buried(G, T, { act = 3, seed = 1 } = {}) {
  const S = dugout(G, { act, seed }); const { D } = S; const r = dicer(seed + 940); const K = { G, S, D, seed }; const B = shells(K, T); const dirt = burst(K, 14); let F = null; const heap = S.heap;
  // What there is to see by once the lamp's out: a bit of gray at the top of the heap, and more of it the further she gets.
  const crack = { x: heap.x, y: heap.y + 1, z: heap.z, i: 0, k: 1.2, far: 7, r: 0.1, tube: true }; S.lights.push(crack);
  S.fresh = () => { F = { ph: 'in', t: 0, dug: 0, stroke: 0, n: 0, said: new Set(), next: 0, fall: null, hit: false, air: 0, them: 1.2, held: 0 }; S.done = false; S.guns = 1; S.cave(0); S.dig(0); S.lamp(1); crack.i = 0; B.off(); dirt.off(); }; S.gone = S.leave = (E) => { B.leave(E); };
  const secs = T.soft ? 9 : 15; const falls = T.soft ? [0.45] : [0.24, 0.5, 0.76]; const lie = 1;
  S.step = (E, dt, now) => {
    const { cam } = E; if (!F) S.fresh(); const s = along(D, cam.x, cam.z); F.t += dt; B.step(E, dt, 0); dirt.step(dt); const once = (k) => !F.said.has(k) && F.said.add(k); if (s > D.total - 1 && F.ph === 'out') S.done = true;
    if (F.ph === 'in') { if (s < D.total * 0.44) return; F.ph = 'fly'; F.t = 0; F.long = T.soft ? 4.5 : 2.9; snd.play('trin', { v: T.soft ? 0.3 : 0.75, rate: 3.7 / F.long, far: 1500 }); T.order(E, 'Stay down there, greenhorn.'); return; }
    if (F.ph === 'fly') {
      if (F.t < F.long) return; F.ph = 'down'; F.t = 0; const p = D.pos(Math.min(D.total - 1, s + 1.5), 0); B.hit(E, { at: [p[0], 2.1, p[2]], yaw: D.yaw(s), take: 1, k: T.soft ? 0.6 : 1.15, up: true }); snd.play('trslide', { v: T.soft ? 0.3 : 1, at: 0.35 }); snd.play('trwood', { v: T.soft ? 0.2 : 0.9, at: 0.2 }); S.guns = 0.15; return;
    }
    if (F.ph === 'down') {
      S.cave(ease(F.t / 0.9)); const flick = T.soft || E.calm ? 1 : 0.55 + 0.45 * Math.sin(F.t * 23) * Math.sin(F.t * 7); S.lamp(F.t < 2.6 ? flick : Math.max(0, 1 - (F.t - 2.6) / 0.4)); if (F.t > 2.7 && once('lamp')) snd.play('blowout', { v: 0.4 }); if (F.t > 3 && once('no')) T.her(E, 'No. No, no, no. Hey! HEY!'); crack.i = 0.35 * ease((F.t - 3.4) / 2);
      if (F.t > 6.6) { F.ph = 'dig'; F.t = 0; T.tell(E, 'Both ways out are full of earth. There’s a bit of light at the top of the one in front of you.', 5200); } return;
    }
    if (F.ph === 'dig') {
      T.hands(false);
      const here = dist(cam, heap.x, heap.z) < 1.9 && Math.abs(bearing(cam, heap.x, heap.z)) < 1.2; const on = here && E.holding; if (here) E.offer('HOLD: DIG', () => { F.tap = 0.5; }); else E.offer(null); F.tap = Math.max(0, (F.tap || 0) - dt); const going = here && (on || F.tap > 0); if (going) once('begun');
      // It says so before it comes down, and then she's got a moment to stop.
      if (F.fall) {
        const f = F.fall; f.t += dt; if (f.lie && f.t > 0.9 && !f.told) { f.told = true; T.order(E, 'Don’t stop. Dig.', { v: 0.45, order: 'keep' }); } if (f.t > (T.soft ? 2 : 0.95) && going && !f.hit) { f.bad = (f.bad || 0) + dt; if (f.bad > (T.soft ? 1.2 : 0.28)) { f.hit = true; f.t = f.long - 1.2; F.dug = Math.max(0, F.dug - 0.14); snd.play('trslide', { v: T.soft ? 0.3 : 0.95 }); snd.play('trbag', { v: 0.6, at: 0.3 }); dirt.go(cam.x, 1.9, cam.z - 0.5, 1); if (!E.calm) for (let i = 0; i < 5; i++) E.V.body.kick({ y: (i % 2 ? 1 : -1.4) * 2, pitch: 1.6 / (i + 1) }); T.hit(E, 'You kept digging, and all of it comes down on your head. There’s earth in your mouth.'); } }
        if (f.t > f.long) F.fall = null;
      } else if (F.n < falls.length && F.dug > falls[F.n]) { F.fall = { t: 0, long: T.soft ? 4.5 : 3.4 + r(), lie: F.n === lie && !T.soft }; F.n += 1; snd.play('trrain', { v: 0.55, take: F.n % 3 }); dirt.go(cam.x + 0.2, 1.95, cam.z - 0.6, 0.25); T.tell(E, 'The earth above you is moving. Stop.', F.fall.lie ? 1000 : 2600); }
      // Her hands.
      if (going && !F.fall?.hit) { F.dug = Math.min(1, F.dug + dt / secs); F.stroke -= dt; if (F.stroke <= 0) { F.stroke = 0.62 + 0.14 * r(); snd.play('trhand', { v: 0.75, pan: 0.25 * (r() < 0.5 ? -1 : 1), rate: 0.9 + 0.15 * r() }); dirt.go(heap.x + 0.4 * (r() - 0.5), heap.y + 0.5, heap.z + 0.5, 0.35); if (!E.calm) E.V.body.kick({ pitch: 0.9, f: 0.5 }); } }
      S.dig(0.9 * F.dug); crack.i = 0.35 + 0.9 * F.dug;
      // Somebody else is, too. They're faster than she is, and they stop just before she's through.
      if (F.dug > 0.12 && F.dug < 0.9) { F.them -= dt; if (F.them <= 0) { F.them = mix(1.15, 0.42, F.dug) * (0.85 + 0.3 * r()); snd.play('trdig', { v: (T.soft ? 0.5 : 1) * mix(0.16, 0.85, F.dug), far: mix(380, 2600, F.dug), rate: 0.92 + 0.12 * r(), pan: 0.2 * (r() - 0.5) }); } if (F.dug > 0.17 && once('them')) T.tell(E, 'Somebody’s digging on the other side.', 3600); if (F.dug > 0.36 && !F.fall && once('hey')) T.her(E, 'Hey! I’m in here! Turk? Dig, you old bitch!'); if (F.dug > 0.66 && !F.fall && once('fast')) T.her(E, 'They’re faster than me. Why are they so fast?'); }
      if (F.dug > 0.905 && once('stop')) T.tell(E, 'The digging’s stopped.', 2600);
      F.air += dt; if (!T.soft && F.air > 62 && once('air')) T.tell(E, 'It’s getting hard to breathe.', 3200); if (!T.soft && F.air > 92 && once('faint')) { T.hit(E, 'There’s hardly any air left. You lie down on the message and get back up again.'); F.dug = Math.max(F.dug, 0.6); }
      if (F.dug >= 1) { F.ph = 'out'; F.t = 0; E.offer(null); T.hands(true); S.dig(1); snd.play('trslide', { v: 0.45 }); dirt.go(heap.x, heap.y + 0.8, heap.z, 0.7); S.guns = 1; crack.i = 0; } return;
    }
    if (F.ph === 'out') { if (F.t > 1.4 && once('none')) T.tell(E, 'You’re through. There’s nobody there, and the earth on this side hasn’t been touched.', 5600); if (F.t > 9 && once('who')) T.her(E, 'I heard you. I’m not crazy. I heard you.'); }
  };
  S.peek = () => F; S.marks = { heap }; return S;
}

// ───────────────────────── over the top ─────────────────────────
export function over(G, T, { act = 3, seed = 1 } = {}) {
  const r = dicer(seed + 950); const e = r() < 0.5 ? -1 : 1; const z0 = -5.4; const far = T.soft ? 11 : 15.5; const zc = z0 - far; const ox = e * 1.6; const K = open(G, { act, seed, path: [[0, 0], [0, z0]], amb: 0.95 }); const { m, D, S, L } = K; const C = dig([[ox, zc], [ox, zc - 5.6]]); const K2 = { ...K, D: C, seed: seed + 7 }; D.also.push(C); C.also.push(D);
  lining(K, { kinds: [['bags', 'planks']], wet: 0.7 }); lining(K2, { kinds: [['wattle', 'bags']], wet: 0.7 }); wire(m, D, 0, D.total - 0.3, { seed }); wire(m, C, 0.3, C.total, { seed });
  // Where it's come in: earth up to the edge, with the bags and the posts in it.
  D.cap(m, 'tr-clay', [0, H + 0.03], { out: (u, y) => 0.55 * Math.max(0, 1 - y / H) + 0.16 * (noise(u * 2, y * 2, seed) - 0.4), sh: (u, y) => 0.6 + 0.5 * noise(u * 3, y * 3, seed + 1), du: 0.2, dv: 0.2 }); C.cap(m, 'tr-clay', [0, H + 0.03], { from: true, out: (u, y) => 0.12 * (noise(u * 2, y * 2, seed) - 0.4), sh: 0.7, du: 0.25, dv: 0.25 });
  { const F = { m, P: D.floor(D.total) }; for (let i = 0; i < 11; i++) bag(F, -0.75 + (i % 4) * 0.5 + r() * 0.1, 0.05 + 0.42 * Math.floor(i / 4), 0.62 - 0.2 * Math.floor(i / 4), r() * 3, { seed: i, rz: (r() - 0.5) * 0.7, rx: 0.35 * r(), sh: 0.75 + 0.3 * r() }); piece(F, null, (k) => { k.rod('wood', [[-0.8, 0.1, 0.75], [0.1, 1.7, 0.1]], 0.06, { sh: 0.9, n: 7 }); k.slab('plank', 0.35, 1.0, 0.35, 1.3, 0.03, 0.18, { sh: 1 }); }); }
  put.ladder(K, e, D.total - 1.5); put.ladder(K2, -e, 1.5); put.board(K, -e, 1.7, ['THROUGH HERE', 'IS SHUT.', 'GO OVER.'], { w: 0.86, h: 0.42, y: 1.55, worn: 0.25 }); put.lamp(K, -e, 1.0, { i: 1.9 }); L.push(lampOn(m, C, e, 1.1, { i: 2.4 })); L.push(lampOn(m, C, -e, 4.2, { i: 1.6 })); D.lines.push(...C.lines); D.walls.push(...C.walls);
  // Up there. Between the two ends of it there's only ground, so the strips here close it where a trench starts and stops.
  const Df = { path: [...D.path, ...C.path], n: 4, skip: 1, hw: D.hw, h: H, w: D.w, total: D.total }; const land = field({ ...K, D: Df }, { act, far: fine() ? 20 : 15, wires: 5, post: false }); const o = S.outside; const w = D.hw + LEAN * H; const y = (x, z) => land.y(x, z);
  const lay = (x, z, d) => skin(o, 'tr-clay', (...p) => p, (u, v) => { const [q, k] = [(u - 0.5) * 2 * (w + 1.7), v * 1.9]; const p = [x + q, z + d * k]; return [p[0], mix(H + 0.02, y(p[0], p[1]) - 0.02, ease(Math.max(v * 1.1 - 0.1, Math.abs(q) / w - 1)) * ease(v * 1.3)) + 0.04 * (noise(p[0] * 3, p[1] * 3, seed) - 0.5) * v, p[1]]; }, 12, 7, { turn: d > 0, sh: (u, v) => 0.7 + 0.5 * noise(u * 9, v * 5, seed) }); lay(0, z0 - 0.02, -1); lay(ox, zc + 0.02, 1);
  // A white tape that somebody's pegged down, so that you can find it in the dark. And wire, low enough that she has to go under it.
  const tape = (t) => { const z = mix(z0 - 0.4, zc + 0.5, t); const x = mix(0, ox, t) + e * -1.5 * Math.sin(t * PI) * (0.6 + 0.4 * Math.cos(t * 5)); return [x, Math.max(y(x, z), H - 0.05) + 0.03, z]; }; skin(o, 'white', (...p) => p, (u, v) => { const p = tape(u); return [p[0] + (v - 0.5) * 0.05, p[1] + 0.012 * Math.sin(u * 90), p[2]]; }, 90, 1, { turn: true, sh: (u) => 0.75 + 0.4 * noise(u * 40, 1, seed) });
  for (const t of [0.34, 0.68]) { const z = mix(z0, zc, t); const post = [-3.9, -1.9, 0.2, 2.2, 4.2].map((x) => { const x1 = x + 0.4 * r(); const z1 = z + 0.6 * (r() - 0.5); const b = y(x1, z1); tubeOf(o, 'gray', (...p) => p, [[x1, b - 0.2, z1], [x1 + 0.03, b + 0.5, z1], [x1 + 0.08 * (r() - 0.5), b + 0.92, z1 + 0.03]], 0.018, { sh: 1, n: 5 }); return [x1, b, z1]; }); for (const h of [0.66, 0.74, 0.88]) for (let i = 0; i < 4; i++) { const [a, b] = [post[i], post[i + 1]]; tubeOf(o, 'gray', (...p) => p, Array.from({ length: 9 }, (_, j) => { const q = j / 8; return [mix(a[0], b[0], q), mix(a[1], b[1], q) + h + 0.035 * Math.sin(j * 2.3 + h * 40) - 0.05 * Math.sin(q * PI), mix(a[2], b[2], q) + 0.08 * Math.sin(j * 1.7 + h * 9)]; }), 0.0055, { sh: 1.3, n: 3 }); } }
  // She can't fall into it from up there, and she can't get out from under the wire.
  const w4 = 4.1; const mid = (z0 + zc) / 2; D.walls.push({ x: 0, z: z0 - 0.1, hw: w4 + 1, hd: 0.34, ry: 0 }, { x: 0, z: zc + 0.1, hw: w4 + 2, hd: 0.34, ry: 0 }, { x: -w4 - 0.3, z: mid, hw: 0.3, hd: far / 2 + 0.3, ry: 0 }, { x: w4 + 0.3, z: mid, hw: 0.3, hd: far / 2 + 0.3, ry: 0 });
  S.ports.out = C.port(); S.env = { ...AIR, amb: 0.06, fogK: 0.02, fogS: 0.02 }; close(K); const light = lampUp(K, { i: 7.5 }); const dirt = burst(K, 16); let F = null; const up = () => F && (F.ph === 'field' || F.ph === 'climb' || F.ph === 'drop'); let g0 = 0; let eye = 1.5;
  S.ground = (x, z) => (F?.ph === 'field' ? Math.max(H - 0.25, y(x, z)) : F?.ph === 'climb' || F?.ph === 'drop' ? g0 : 0); S.eye = () => (F?.ph === 'field' ? 0.44 : F?.ph === 'climb' || F?.ph === 'drop' ? eye : 1.5); S.sound = () => (F?.ph === 'field' ? 'trcrawl' : 'trboard');
  let hiss = null; S.fresh = () => { F = { ph: 'in', t: 0, n: 0, sky: 'dark', st: 3.4, said: new Set(), at: null, hit: false, sweep: null }; light.off(); dirt.off(); S.done = false; hiss?.stop(0.2); hiss = null; }; S.gone = S.leave = () => { hiss?.stop(0.3); hiss = null; };
  const top = { x: e * 0.35, z: z0 + 1.5 }; const max = T.soft ? 2 : 4; const lie = T.soft ? 0 : 3;
  S.step = (E, dt, now) => {
    const { cam } = E; if (!F) S.fresh(); F.t += dt; const once = (k) => !F.said.has(k) && F.said.add(k); dirt.step(dt, up() ? H : 0); E.C.slow = F.ph === 'field' ? 0.42 : 1; S.steps = F.ph === 'field' ? 1.2 : 0.9;
    if (F.ph === 'in') { if (cam.z < z0 + 3 && once('shut')) T.tell(E, 'It’s fallen in here, and there’s a ladder.', 3400); if (cam.z < z0 + 2.4) E.offer('CLIMB UP', () => { F.ph = 'climb'; F.t = 0; F.from = [cam.x, cam.z]; E.offer(null); E.C.walk = false; E.C.release(); T.hands(false); T.order(E, 'Over you go, greenhorn. Stay on your belly.', { order: 'up' }); }); else E.offer(null); return; }
    if (F.ph === 'climb' || F.ph === 'drop') {
      const down = F.ph === 'drop'; const long = T.soft ? 3.6 : 3.1; const q = down ? 1 - F.t / long : F.t / long; const u = clamp(q, 0, 1); const [foot, edge, out] = down ? [[ox, zc - 1.5], [ox - e * 0.35, zc - 0.5], [ox, zc + 0.62]] : [[top.x, top.z], [top.x, z0 + 0.4], [0, z0 - 0.62]]; const a = ease(u / 0.62); const b = ease((u - 0.55) / 0.45); const lo = down ? foot : F.from; const k = ease(u / 0.3); const [x, z] = down ? foot : [mix(lo[0], foot[0], k), mix(lo[1], foot[1], k)];
      cam.x = mix(x, out[0], b); cam.z = mix(z, mix(edge[1], out[1], b), Math.max(b, 0.4 * a)); g0 = 0; const hi = Math.max(H - 0.25, y(...out)) + 0.44; eye = mix(1.5, hi + 0.12 * Math.sin(u * PI), a) + (E.calm ? 0 : 0.03 * Math.sin(u * 19) * (1 - u)); const rung = Math.floor(F.t / 0.52); if (rung !== F.rung && u > 0.05 && u < 0.95) { F.rung = rung; snd.play(u < 0.6 ? 'boardcreak' : 'trcrawl', { v: 0.5 }); }
      if (F.t < long) return; F.t = 0; E.C.walk = true; if (down) { F.ph = 'out'; F.sky = 'off'; T.hands(true); T.her(E, 'My knees. My fucking elbows. Never again.'); snd.play('trthud', { v: 0.4 }); } else { F.ph = 'field'; F.st = 2.6; T.tell(E, 'It’s dark. A white tape goes over the ground, and you can hear it flapping.', 4200); } return;
    }
    if (F.ph === 'out') { if (cam.z < zc - 4.4) S.done = true; light.off(); return; }
    // Up there.
    const s = (z0 - cam.z) / far; if (F.sky !== 'burn' && F.sky !== 'pop' && cam.z < zc + 1.5) E.offer('CLIMB DOWN', () => { F.ph = 'drop'; F.t = 0; E.offer(null); E.C.walk = false; E.C.release(); light.off(); hiss?.stop(0.3); hiss = null; }); else E.offer(null); F.st -= dt; const moved = F.at ? Math.hypot(cam.x - F.at[0], cam.z - F.at[1]) : 0;
    if (F.sky === 'dark') { if (F.st > 0 || F.n >= max || s > 0.88) return; F.n += 1; F.sky = 'pop'; F.st = T.soft ? 2.4 : 1.4; const a = cam.yaw + (r() < 0.5 ? -1 : 1) * (0.3 + 0.3 * r()); F.x = cam.x + Math.sin(a) * 13; F.z = cam.z - Math.cos(a) * 13; F.long = T.soft ? 5.5 : 6.4 + 2.4 * r(); snd.play('trpop', { v: T.soft ? 0.35 : 0.8, pan: panOf(bearing(cam, F.x, F.z)), take: F.n % 2 }); if (F.n === 1) T.order(E, 'Flare! Lie still.', { order: 'still' }); else T.tell(E, 'A flare goes up.', 1500); return; }
    if (F.sky === 'pop') { if (F.st > 0) { light.set(F.x, 17 - 9 * F.st, F.z, 0.1, 0.5); return; } F.sky = 'burn'; F.age = 0; F.at = null; F.hit = false; F.sweep = F.n >= 2 && !T.soft ? { t: -1.5, n: 0, d: r() < 0.5 ? -1 : 1 } : null; hiss = snd.loop('trhiss', { v: 0.3, pan: panOf(bearing(cam, F.x, F.z)) }); return; }
    F.age += dt; const u = F.age / F.long; const i = ease(F.age / 0.7) * (1 - ease((u - 0.86) / 0.14)); light.set(F.x + (E.calm ? 0 : Math.sin(F.age * 0.9) * 1.7), 15.5 - 8.5 * u, F.z + (E.calm ? 0 : Math.cos(F.age * 0.7) * 1.1), i); hiss?.set({ v: 0.32 * i });
    // They go over the ground with a machine gun, from one side to the other, and it stops short of her. It's always in front of her, and it doesn't care whether she's lying still.
    if (F.sweep) { const w = F.sweep; w.t += dt; while (w.t > w.n * 0.13 && w.n < 13) { const x = cam.x - w.d * (3.6 - w.n * 0.6); const z = cam.z - 1.5 - 0.35 * r(); w.n += 1; snd.play('shot', { v: 0.42, pan: clamp(-w.d * (0.7 - w.n * 0.11), -1, 1), far: 1800, rate: 1.25 }); snd.play('trbag', { v: 0.4, rate: 1.5, pan: clamp(-w.d * (0.7 - w.n * 0.11), -1, 1), at: 0.05 }); dirt.go(x, y(x, z), z, 0.7); if (w.n === 7 && !E.calm) E.V.body.kick({ pitch: -1.6, y: -1 }); } if (w.t > 1.2 && once('gun')) T.her(E, 'Oh, goddesses. Oh, that’s close.'); }
    if (F.n === lie && F.age > 2.9 && once('lie')) T.order(E, 'You’re clear. Go.', { order: 'go' }); if (F.age > (T.soft ? 1.8 : 0.55)) { F.at ||= [cam.x, cam.z]; if (!F.hit && moved > (T.soft ? 0.6 : 0.17) && F.age < F.long - 0.8) { F.hit = true; snd.play('trzip', { v: T.soft ? 0.3 : 1, take: 2 }); snd.play('shot', { v: T.soft ? 0.3 : 1, at: 0.18 }); dirt.go(cam.x + 0.3 * e, y(cam.x, cam.z), cam.z - 0.5, 1); if (!E.calm) E.V.body.kick({ y: -3, pitch: 2, roll: 2 * e }); T.hit(E, 'They saw you. It hits the ground right in front of your face, and you’ve got your mouth full of dirt.'); } }
    if (F.age >= F.long) { F.sky = 'dark'; F.st = T.soft ? 6 : 4.4 + 1.8 * r(); light.off(); hiss?.stop(0.4); hiss = null; }
  };
  S.peek = () => F; S.marks = { z0, zc, ox, tape }; S.land = y; return S;
}

// ───────────────────────── boots ─────────────────────────
// What she's left behind on the boards. Hers are the small ones. who: 0 hers, 1 the other pair.
const sole = (m, P, who, turn) => { const [l, w] = who ? [0.31, 0.105] : [0.245, 0.084]; const at = (a, _, c) => P(a * Math.cos(turn) + c * Math.sin(turn), 0.064 + 0.002 * who, c * Math.cos(turn) - a * Math.sin(turn)); const blob = (c, a, b) => skin(m, 'tr-clay', at, (u, v) => { const t = u * PI * 2; return [Math.cos(t) * a * v, 0, c + Math.sin(t) * b * v]; }, 10, 1, { round: true, turn: true, sh: who ? 1.9 : 1.5 }); blob(-l * 0.17, w * 0.5, l * 0.33); blob(l * 0.36, w * 0.4, l * 0.15); };
export function boots(T, ids) {
  let F = null; const lags = [0.4, 0.8, 1.3, 1.9, 2.6, 3.2];
  const prints = (E, seg, to) => { const D = seg.D; const r = dicer(77); E.add(seg, loose({ G: E.G, S: { items: [] } }, (f) => { const lay = (s, q, who, i) => sole(f.m, D.floor(s, q + (i % 2 ? 1 : -1) * 0.09), who, (r() - 0.5) * 0.2 + (i % 2 ? -0.1 : 0.1)); for (let s = 0.3, i = 0; s < D.total - 0.2; s += 0.58 + 0.08 * r(), i++) lay(s, -0.09, 0, i); if (to == null) return; let i = 0; for (let s = 0.5; s < to - 0.3; s += 0.7, i++) lay(s, 0.13, 1, i); lay(to, 0.13, 1, 0); lay(to, 0.13, 1, 1); }, { amb: 0.7 })); };
  return {
    get peek() { return F; },
    step(E, dt) {
      const { cur, cam } = E; const at = ids.indexOf(cur.id); if (at < 0) { if (F && !F.over && F.top >= 0 && cur.id !== F.last) F.over = true; return; } F ||= { t: 0, top: 0, n: 0, lag: 0, next: 0, on: false, go: 0, gone: 0, x: cam.x, z: cam.z, sp: 0, said: new Set(), last: cur.id }; if (F.over) return; const once = (k) => !F.said.has(k) && F.said.add(k);
      if (cur.id !== F.last) { F.last = cur.id; F.x = cam.x; F.z = cam.z; } const v = Math.hypot(cam.x - F.x, cam.z - F.z) / Math.max(dt, 1e-3); [F.x, F.z] = [cam.x, cam.z]; F.sp += (Math.min(v, 3) - F.sp) * Math.min(1, dt * 9); const D = cur.D; const s = D ? along(D, cam.x, cam.z) : 0; F.top = Math.max(F.top, at); F.t += dt; if (F.t < 5) return;
      const moving = F.sp > 0.4; const back = cur.ports.in; const pan = panOf(bearing(cam, back.x, back.z)); const k = T.soft ? 0.55 : 1; const step = () => { F.steps = (F.steps || 0) + 1; snd.play('trboot', { v: k * (0.34 + 0.05 * F.top) * (moving ? 1 : 1.15), pan: pan * 0.8, far: 1500 + 500 * F.top, rate: 0.95 + 0.08 * Math.random() }); };
      F.next -= dt; if (moving) { F.go += dt; F.still = 0; if (F.next <= 0) { F.next = 0.6; step(); } if (F.go > 2.2 && once('hear')) T.tell(E, 'There are boots in the mud behind you.', 4200); if (F.go > 16 && F.n === 0 && once('stop')) T.her(E, 'Is that me? Hang on. I’ll stop.'); }
      else if (F.go > 1.2 || F.still > 0) { if (!F.still) { F.lag = lags[Math.min(F.n, lags.length - 1)]; F.n += 1; F.go = 0; F.count = 0; } F.still += dt; if (F.still < F.lag && F.next <= 0) { F.next = 0.6; F.count += 1; step(); } if (F.still > F.lag + 0.9 && once(`s${F.n}`)) { if (F.n === 1) T.tell(E, 'They stop a moment after you do.', 3600); else if (F.n === 2) T.her(E, 'That was one more than me. That was one step more than me.'); else if (F.n === 3) T.tell(E, 'It takes them longer to stop this time.', 3400); else if (F.n === 4) T.her(E, 'I’m not turning around. I’m not doing that.'); } }
      // She goes back to look. From the second bay on there's something behind her that she can look at.
      const i = ids.indexOf(cur.links.in?.seg.id); if (!F.laid && F.top > 0 && at === F.top && i >= 0 && s > 1.4 && E.unseen('in', 1.3)) { F.laid = cur.links.in.seg; F.end = F.laid.D.total * 0.62; prints(E, F.laid, F.end); }
      if (F.laid && cur !== F.laid && cur.links.in?.seg !== F.laid && at >= F.top && s > 1) F.laid = null; if (F.laid === cur && D && s < F.end + 1.6) { F.over = true; T.tell(E, 'There’s nobody there. There are your own boot prints on the boards, and there’s one more pair next to them. They end here.', 7600); snd.play('heart', { v: 0.6, at: 1.2 }); }
      if (F.over || at < ids.length - 1) return; if (D && s > D.total - 1.4) { F.over = true; if (!F.laid) T.her(E, 'They’ve stopped. Good. Fuck off.'); }
    },
  };
}
