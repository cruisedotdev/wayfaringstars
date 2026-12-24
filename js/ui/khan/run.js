// Agnes Khan's horror route, night 6: the race that nobody else has come to, run from where she is.
//
//   runWidget(io, spec) → { looks, waits, met }    spec: { name, calls: [[line…] ×5], fallback }
//
// Her legs do the running. She can push on, slow down, and look back over her shoulder. From the back of the course
// there's somebody behind her, and they're closer every time she looks. The fourth time there's nobody there, and
// that's the second loud thing in the route (the church is the louder one). If she never looks and slows down
// instead, whoever it is comes up next to her and they finish it together (waits: 2).
import { h, clear, sleep, btn } from '../dom.js';
import { sfx } from '../sfx.js';
import { drone } from './drone.js';
import { snd } from './snd.js';
import { stage, LOOKS } from './nights.js';
import { still } from './shimmer.js';
import { mesh, person } from './places.js';
import { virus, TRACK } from './virus.js';
import { hang, spotOf } from './walk.js';
import { open3d, controls, sayer, fullscreen, keysLine, coarse, supported3d, gentle, wrap, clamp, ease, loud } from './view.js';

// ───────────────────────── the course ─────────────────────────
// Two straights and two bends, run left-handed. s is how far around it something is, and lat how far out from the middle.
const [LEN, RAD, HALF] = [160, 40, 7.5]; const BEND = Math.PI * RAD; export const LAP = 2 * (LEN + BEND);
const START = 100; const POST = LAP + 118; const TURN1 = LEN; const BACK = LEN + BEND; const TURN2 = 2 * LEN + BEND; const HOME = LAP;
export function onTrack(s, lat = 0) {
  const q = ((s % LAP) + LAP) % LAP; const r = RAD + lat;
  if (q < LEN) return { x: r, z: LEN / 2 - q, yaw: 0 };
  if (q < BACK) { const a = (q - LEN) / RAD; return { x: r * Math.cos(a), z: -LEN / 2 - r * Math.sin(a), yaw: -a }; }
  if (q < TURN2) return { x: -r, z: -LEN / 2 + (q - BACK), yaw: -Math.PI };
  const a = (q - TURN2) / RAD; return { x: -r * Math.cos(a), z: LEN / 2 + r * Math.sin(a), yaw: -Math.PI - a };
}
export function track(G) {
  const m = mesh(); const items = []; const lights = [];
  // Grass, cut in stripes, and the rough on both sides of it.
  const step = 5; const n = Math.round(LAP / step); const at = (i, lat, y = 0) => { const p = onTrack(i * LAP / n, lat); return [p.x, y, p.z]; };
  for (let i = 0; i < n; i++) {
    const sh = Math.floor(i / 2) % 2 ? 1.12 : 0.8; const w = 3.75;
    for (let k = -2; k < 2; k++) m.quad('turf', at(i, k * w), at(i, (k + 1) * w), at(i + 1, (k + 1) * w), at(i + 1, k * w), { sh: sh * (k % 2 ? 1 : 0.94) });
    m.quad('turf', at(i, HALF), at(i, HALF + 12), at(i + 1, HALF + 12), at(i + 1, HALF), { sh: 0.5 }); m.quad('turf', at(i, -HALF - 14), at(i, -HALF), at(i + 1, -HALF), at(i + 1, -HALF - 14), { sh: 0.5 });
    // The rails: a round white one on bent posts, on both sides.
    for (const s of [-1, 1]) {
      const [a, b] = [at(i, s * HALF, 1.08), at(i + 1, s * HALF, 1.08)]; const yaw = Math.atan2(b[0] - a[0], b[2] - a[2]); const L = Math.hypot(b[0] - a[0], b[2] - a[2]);
      m.tube('white', (a[0] + b[0]) / 2, 1.08, (a[2] + b[2]) / 2, 0.05, L + 0.03, { axis: 'z', ry: yaw, seg: 7, sh: 1.1, cap: false });
      const [p, q] = [at(i, s * (HALF + 0.05), 0), at(i, s * (HALF + 0.34), 0)]; m.tube('white', q[0], 0.4, q[2], 0.032, 0.84, { seg: 6, sh: 0.9, foot: 0.5, cap: false }); m.box('white', (p[0] + q[0]) / 2, 0.93, (p[2] + q[2]) / 2, 0.05, 0.05, 0.42, { ry: Math.atan2(q[0] - p[0], q[2] - p[2]), rx: 0.7, sh: 0.95 });
    }
  }
  // A hedge around the outside of the bends and down the back, and what's past it.
  for (let s = LEN + 6; s < LAP - 4; s += 4) { const p = onTrack(s, HALF + 9.5); m.pad('dark', p.x, 0, p.z, 1.5, 1.5 + 0.25 * Math.sin(s), 4.4, { ry: -p.yaw, r: 0.35, sh: 2.2 + 0.5 * Math.sin(s * 3.1), foot: 0.4 }); }
  for (let i = 0; i < 26; i++) { const s = LEN + 14 + i * 15.4; const p = onTrack(s, HALF + 15 + (i * 7) % 6); const H = 6 + (i * 5) % 4; m.tube('wood', p.x, H * 0.25, p.z, 0.2, H * 0.5, { r2: 0.13, seg: 6, sh: 0.5, cap: false }); m.tube('dark', p.x, H * 0.72, p.z, 1.6 + (i % 3) * 0.4, H * 0.8, { r2: 0.12, seg: 7, sh: 1.5, foot: 0.7 }); }
  // Floodlights, on the inside. Every other one's working.
  const lamps = []; for (let i = 0; i < 14; i++) {
    const s = 12 + i * LAP / 14; const p = onTrack(s, -HALF - 3.2); const on = i % 7 !== 4; const yaw = -p.yaw; const H = 9.5; m.tube('iron', p.x, H / 2, p.z, 0.14, H, { r2: 0.08, seg: 8, sh: 1.3, foot: 0.5 });
    const arm = onTrack(s, -HALF - 2.5); m.box('iron', arm.x, H, arm.z, 1.9, 0.62, 0.16, { ry: yaw + Math.PI / 2, sh: 1.2 }); if (on) for (const o of [-0.6, 0, 0.6]) { const a = onTrack(s + o, -HALF - 2.36); m.box('glow', a.x, H, a.z, 0.44, 0.44, 0.1, { ry: yaw + Math.PI / 2, faces: 'nsewtb' }); }
    if (on) { const q = onTrack(s, -2.5); lamps.push({ x: q.x, y: 7.4, z: q.z, i: 5.2, k: 0.055, s }); }
  }
  lights.push(...lamps);
  // The stand, along the outside of the home straight: steps of empty seats under a roof, all lit up.
  const [zs, ze] = [LEN / 2 - 104, LEN / 2 - 136]; const x0 = RAD + HALF + 9; const len = 62; const zm = (zs + ze) / 2 + 8; const rows = 11;
  m.box('stucco', x0 - 0.4, 0.75, zm, 0.3, 1.5, len, { sh: 1.1 });
  for (let i = 0; i < rows; i++) { const x = x0 + i * 0.95; const y = 1.1 + i * 0.52; m.quad('stucco', [x, y, zm + len / 2], [x + 0.95, y, zm + len / 2], [x + 0.95, y, zm - len / 2], [x, y, zm - len / 2], { sh: 0.75 }); m.quad('stucco', [x, y - 0.52, zm - len / 2], [x, y - 0.52, zm + len / 2], [x, y, zm + len / 2], [x, y, zm - len / 2], { sh: 0.95 });
    for (let z = -len / 2 + 1; z < len / 2 - 1; z += 0.62) { if (Math.abs(((z + len / 2) % 12.4)) < 1.2) continue; m.box('white', x + 0.5, y + 0.42, zm + z, 0.05, 0.4, 0.46, { sh: 0.85, faces: 'wet' }); m.box('white', x + 0.3, y + 0.24, zm + z, 0.36, 0.04, 0.46, { sh: 1, faces: 'wt' }); } }
  const top = 1.1 + rows * 0.52; const xb = x0 + rows * 0.95; m.quad('stucco', [xb, 0, zm - len / 2], [xb, 0, zm + len / 2], [xb, top + 4.2, zm + len / 2], [xb, top + 4.2, zm - len / 2], { sh: 0.8 }); m.box('iron', (x0 + xb) / 2 - 1, top + 4.3, zm, xb - x0 + 4, 0.24, len + 2, { sh: 1.4, faces: 'nsewtb' });
  for (let k = 0; k <= 4; k++) { const z = zm - len / 2 + 0.6 + k * (len - 1.2) / 4; m.tube('iron', x0 + 2, (top + 4.3) / 2, z, 0.13, top + 4.3, { seg: 8, sh: 1.5 }); if (k < 4) m.box('glow', x0 + 3.5, top + 4.05, z + len / 8, 0.3, 0.1, 9, { faces: 'nsewb' }); }
  lights.push({ x: x0 + 3, y: top + 2, z: zm - 17, i: 11, k: 0.05, s: -1 }, { x: x0 + 3, y: top + 2, z: zm + 17, i: 11, k: 0.05, s: -1 });
  // The post, and the board on the other side of it, with all of its lamps out.
  { const p = onTrack(POST, HALF + 0.9); m.tube('white', p.x, 2.6, p.z, 0.09, 5.2, { seg: 10, sh: 1.2 }); m.tube('white', p.x, 5.4, p.z, 0.62, 0.1, { axis: 'z', seg: 22, sh: 1.2 }); m.tube('dark', p.x, 5.4, p.z, 0.42, 0.12, { axis: 'z', seg: 20, sh: 3 }); m.tube('white', p.x, 5.4, p.z, 0.2, 0.14, { axis: 'z', seg: 16, sh: 1.2 });
    const q = onTrack(POST, -HALF - 0.9); m.tube('white', q.x, 1.7, q.z, 0.07, 3.4, { seg: 8, sh: 1.2 }); const l = [onTrack(POST - 0.2, -HALF), onTrack(POST - 0.2, HALF), onTrack(POST + 0.2, HALF), onTrack(POST + 0.2, -HALF)].map((c) => [c.x, 0.012, c.z]); m.quad('white', ...l, { sh: 1.1 });
    const b = onTrack(POST + 16, -HALF - 13); m.box('dark', b.x, 5, b.z, 0.5, 5.4, 11, { sh: 3 }); for (const o of [-4, 4]) m.box('iron', b.x, 1.2, b.z + o, 0.3, 2.4, 0.3, { sh: 1.4 }); for (let i = 0; i < 5; i++) for (let j = 0; j < 8; j++) m.box('gray', b.x + 0.27, 3.1 + i * 0.95, b.z - 4.55 + j * 1.3, 0.03, 0.7, 1.05, { sh: 0.35 + ((i * 7 + j * 3) % 5) * 0.05, faces: 'e' }); }
  // The gate: eighteen stalls. Hers is the first one, on the rail.
  const g = mesh(); const gate = START - 0.4; const stall = HALF * 2 / 18; for (let i = 0; i <= 18; i++) { const p = onTrack(gate, -HALF + i * stall); g.box('enamel', p.x, 1.25, p.z + 0.6, 0.07, 2.3, 2.3, { sh: 1.7, foot: 0.6 }); if (i < 18) { const c = onTrack(gate, -HALF + (i + 0.5) * stall); g.box('enamel', c.x, 2.5, c.z + 0.6, stall, 0.22, 2.3, { sh: 1.9, faces: 'nsewtb' }); } }
  items.push(G.mesh(m), G.mesh(g)); const doors = []; for (let i = 0; i < 18; i++) for (const s of [-1, 1]) { const d = mesh(); d.box('enamel', s * -stall / 4, 0, 0, stall / 2 - 0.03, 0.95, 0.05, { sh: 1.5 }); for (const y of [-0.36, 0, 0.36]) d.box('iron', s * -stall / 4, y, 0.035, stall / 2 - 0.05, 0.05, 0.03, { sh: 2.6 }); const c = onTrack(gate, -HALF + (i + (s < 0 ? 0 : 1)) * stall); doors.push({ it: G.mesh(d), x: c.x, z: c.z - 0.52, s }); }
  items.push(...doors.map((d) => d.it));
  return { items, lights, stall, ground: () => 0, env: { amb: 0.03, fogK: 0.011, fogC: 0.035, fogS: 0.0045, snow: 0, sky: true, curve: 0.8, lift: 0.85 },
    // The front of the gate: 0 shut, 1 open.
    open(k) { for (const d of doors) d.it.m = matAt(d.x, 0.86, d.z, d.s * 1.75 * k); } };
}
const matAt = (x, y, z, ry) => { const [c, s] = [Math.cos(ry), Math.sin(ry)]; return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, x, y, z, 1]); };

// ───────────────────────── running it ─────────────────────────
const GAPS = [26, 13, 4.2]; // how far behind her they are, each time she looks
export function runWidget(io, spec) {
  const instead = () => (spec.fallback ? spec.fallback(io, spec) : Promise.resolve({ looks: 0, waits: 0 }));
  if (!supported3d()) return instead();
  return new Promise((resolve) => {
    const root = stage(io, 'k3w'); const V = open3d('A racecourse at night, with the lights on and nobody else on it.');
    if (!V) { resolve(instead()); return; }
    const { G } = V; const calm = still(); const soft = gentle(); const P = track(G); const lane = -HALF + P.stall / 2; const from = onTrack(START - 1.1, lane);
    const cam = { x: from.x, y: 1.5, z: from.z, yaw: 0, pitch: 0, roll: 0, fov: 1.15 }; const her = person(G, { w: 0.6, h: 1.72, on: false }); P.items.push(her);
    const scene = { items: P.items, lights: P.lights.slice(0, 5), env: P.env, cam, hand: null }; const S = sayer(); const call = h('div.k3-call.pixel', { 'aria-live': 'polite' });
    let s = START - 1.1; let lat = lane; let head = 0; let v = 0; let t = 0; let off = false; let over = false; let busy = false; let bob = 0; let foot = 0; let gone = 0; let back = 0; let turnTo = false;
    let looks = 0; let seen = 0; let looking = false; let since = 0; let gap = 34; let behind = false; let beside = false; let slowed = 0; let quiet = 0; let hers = 0; let play = null; let said = 0; let fast = 0; const once = {};
    const say1 = (k, l, o) => { if (!once[k]) { once[k] = 1; S.say(l, o); } };
    const lookB = btn('LOOK BACK', () => {}, { cls: 'pixel' }); const holdB = (d) => (e) => { e.preventDefault(); back = d; };
    lookB.addEventListener('pointerdown', holdB(1)); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) lookB.addEventListener(n, () => { back = 0; });
    lookB.addEventListener('keydown', (e) => { if (e.code === 'Enter') back = 1; }); lookB.addEventListener('keyup', () => { back = 0; }); lookB.addEventListener('contextmenu', (e) => e.preventDefault());
    const C = controls(V, cam, { press: { Space: () => { back = 1; } } }); const up = (e) => { if (e.code === 'Space') back = 0; }; const blur = () => { back = 0; };
    document.addEventListener('keyup', up); window.addEventListener('blur', blur); V.onEnd(() => { document.removeEventListener('keyup', up); window.removeEventListener('blur', blur); });
    const keys = keysLine(coarse() ? [['▲', 'run faster'], ['▼', 'slow down'], ['', 'Drag to look around']] : [['W', 'run faster'], ['S', 'slow down'], ['SPACE', 'look back'], ['mouse', 'look']]);
    root.append(V.box, call, S.el, keys, h('div.k3-btns', lookB, fullscreen(V)), C.pad); V.lost = () => { if (!over) { over = true; resolve(instead()); } };
    snd.ready('hoof', ...(soft ? [] : ['scream'])); G.warm(scene); P.open(0); drone.set('empty', 3);

    // What the speaker says: a list for each part of the course, one line after the other.
    const lines = []; let nextLine = 0; const comm = (list) => { lines.push(...list); };
    const parts = [[START, 0], [TURN1 + 6, 1], [BACK + 14, 2], [TURN2 + 18, 3], [HOME + 20, 4]]; let part = 0;
    const speak = (now) => { if (!lines.length || now < nextLine) return; const l = lines.shift(); clear(call).append(h('span', l)); call.classList.add('on'); sfx.play('comm'); nextLine = now + clamp(l.length * 62, 2600, 4600); said = now; };
    const finish = (res) => { if (over) return; over = true; V.close(); clear(io.stage); io.record({ s: 'sys', t: spec.name }); resolve({ looks, waits: beside ? 2 : slowed > 1.5 ? 1 : 0, met: false, ...res }); };
    const past = async () => { if (busy) return; busy = true; await sleep(2600); if (over || !V.alive) return; root.classList.add('k3-black'); await sleep(1200); finish({}); };

    // She looked once too often. When she faces forward again there's somebody there, and the game hangs. Then it
    // comes back, and she isn't over there any more.
    const met = async () => {
      if (busy || over) return; busy = true; C.walk = C.look = false; C.release(); lines.length = 0; said = 1e12; const yaw = onTrack(s).yaw;
      if (soft) { S.clear(); call.classList.remove('on'); const p = onTrack(s + 24, lat); her.face = [p.x, 0, p.z]; her.on = true; play = () => { v *= 0.95; head *= 0.9; }; S.say('She’s in front of you.'); await sleep(2800); if (over || !V.alive) return; root.classList.add('k3-black'); await sleep(1200); finish({ met: true }); return; }
      const put = (d) => { cam.yaw = yaw; cam.pitch = cam.roll = 0; her.face = [cam.x + Math.sin(yaw) * d, 0, cam.z - Math.cos(yaw) * d]; her.on = true; G.frame(scene, performance.now()); };
      head = 0; v = 0; play = () => {}; put(3.4); loud(0.01); drone.cut(); const go = hang(V); const sick = calm ? null : virus(document.getElementById('frame') || root, { at: spotOf(V, cam, her) });
      snd.stuck(1.5); sick?.first(1.5); await sleep(1500); go(); if (over || !V.alive) { sick?.stop(); return; }
      snd.scream('track');
      if (calm) { V.box.querySelector('.k3-hung')?.remove(); put(1); await sleep(1100); root.classList.add('k3-black', 'k3-now'); await sleep(1500); } else { await sick.spread(TRACK, { source: V.cv, begin: (s) => { if (s.d) put(s.d); }, hold: 1.6 }); }
      finish({ met: true });
    };

    // Whoever's behind her. Nobody sees them running.
    const follow = (dt, now) => {
      const turned = Math.abs(head) > 1.95;
      if (beside) { her.on = false; if (turned || Math.abs(head) > 0.9) say1('grass', 'There’s nobody there. You can see the grass going flat next to you.'); return; }
      if (turned) {
        if (!looking) { looking = true; seen = 0; if (looks < 3) gap = Math.min(gap, GAPS[looks]); her.on = looks < 3; S.say(LOOKS[Math.min(looks, 3)], { ms: 2600 }); snd.hush(looks < 3 ? 0.12 : 0, 0.15); drone.duck(looks < 3 ? 0.2 : 0, 0.3); }
        seen += dt; since = 0;
      } else if (looking && Math.abs(head) < (looks >= 3 ? 1.1 : 1.7)) {
        looking = false; her.on = false;
        if (seen > 0.12) { looks += 1; if (looks >= 4) { met(); return; } }
        snd.hush(1, 0.25); drone.duck(1, 0.5); if (looks === 3 && !quiet) { quiet = 7; say1('stop', 'The feet have stopped.', { ms: 4200 }); }
      }
      since += dt; if (quiet > 0) quiet = quiet - dt || 0;
      if (her.on) { const p = onTrack(s - gap, clamp(lat + 0.5, -6.6, 6.6)); her.face = [p.x, 0, p.z]; }
      // Slowing down lets them catch up, if you aren't looking.
      if (!looking && v < 6 && looks < 3) { slowed += dt; gap -= dt * (8.4 - v) * 0.85; say1('near', 'The feet behind you are getting closer.'); if (gap < 1.2) { beside = true; S.say('She’s next to you now.', { ms: 4200 }); } }
    };

    V.loop((dt, now) => {
      if (over) return; t += dt; const c = C.read();
      if (play) play(now); else {
        // The gate, and then her legs.
        if (!off && t > 3.2) { off = true; sfx.play('gate'); said = now; nextLine = now + 500; }
        if (off) P.open(ease((t - 3.2) / 0.28));
        const want = !off ? 0 : s > POST ? 2.5 : c.f > 0 || c.run ? 10.2 : c.f < 0 ? 3.4 : 8.4; v += (want - v) * (1 - Math.exp(-dt * (v < want ? 1.6 : 2.2))); const w = onTrack(s).yaw; s += v * dt; const dy = wrap(onTrack(s).yaw - w);
        if (off) lat = clamp(lat + (c.s * 2.2 + (t < 9 && lat < -4 ? 0.9 : 0)) * dt, -6.4, 6.4);
        // Her head's her own: it stays where she's turned it, and SPACE takes it all the way around.
        head = wrap(cam.yaw - w); if (c.turn) head += c.turn * dt * 2.6;
        if (back) { turnTo = true; head += (Math.PI * 0.985 * (head < 0 ? -1 : 1) - head) * (1 - Math.exp(-dt * 11)); } else if (turnTo) { head *= Math.exp(-dt * 10); if (Math.abs(head) < 0.03) { head = 0; turnTo = false; } }
        head = clamp(head, -3.12, 3.12); cam.yaw = wrap(w + dy + head);
        const p = onTrack(s, lat); cam.x = p.x; cam.z = p.z; gone += v * dt; bob += v * dt * 1.2; cam.y = 1.5 + (calm ? 0 : Math.sin(bob * 2) * 0.035 * Math.min(1, v / 6)); cam.roll = calm ? 0 : Math.sin(bob) * 0.006; fast += ((v > 9 ? 1 : 0) - fast) * dt; cam.fov = 1.15 + (calm ? 0 : 0.07 * fast);
        if (gone > 2.55 && v > 1) { gone = 0; foot ^= 1; snd.play('hoof', { v: 0.42, rate: 1 + foot * 0.06, pan: foot ? 0.06 : -0.06 }); }
        // …and somebody else's.
        if (behind && !looking && !(quiet > 0) && s < POST + 3) { hers -= dt; if (hers <= 0) { hers = beside ? 0.31 : 0.325 + 0.02 * Math.sin(now * 0.001); snd.play('hoof', { v: beside ? 0.5 : clamp(0.62 - gap * 0.013, 0.16, 0.6), rate: 0.86 + (foot ? 0.05 : 0), pan: beside ? 0.7 : 0.12 * Math.sin(now * 0.0007), far: !beside && gap > 15 }); } }
        while (part < parts.length && s >= parts[part][0] && off) comm(spec.calls[parts[part++][1]]);
        speak(now); if (now - said > 5200) call.classList.remove('on');
        if (s > BACK + 26 && !behind) { behind = true; say1('feet', 'There are feet behind you.'); }
        if (behind && s < POST && !busy) follow(dt, now);
        if (behind && looks === 0 && s > TURN2 + 30 && !beside) say1('hint', coarse() ? 'You could look back.' : 'You could look back, or slow down.');
        if (s > POST) { if (her.on) { her.on = false; } if (looking) { looking = false; loud(0.4); } past(); }
      }
      // The five lamps nearest to her, and they come up as she gets there.
      for (const l of P.lights) { l.far = Math.hypot(l.x - cam.x, l.z - cam.z); l.i0 ??= l.i; l.i = l.i0 * ease((92 - l.far) / 30); } scene.lights = [...P.lights].sort((a, b) => a.far - b.far).slice(0, 5);
      G.frame(scene, now);
    });
    setTimeout(() => keys.classList.add('gone'), 16000);
    if (window.WFS?.test) window.WFS.walk = { cam, C, V, P, scene, her, race: true, look: (on) => { back = on ? 1 : 0; }, to: (q) => { cam.yaw = wrap(cam.yaw + onTrack(q).yaw - onTrack(s).yaw); s = q; }, get s() { return s; }, get gap() { return gap; }, get looks() { return looks; }, get beside() { return beside; }, get busy() { return busy; }, marks: { START, POST, TURN1, BACK, TURN2, HOME } };
  });
}
