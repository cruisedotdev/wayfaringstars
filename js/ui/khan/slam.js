// What can go off behind her in the hallway on the eleventh night (docs/khan/HORROR14.md §2, fright.js). route.js puts the room there, and doors.js adds this to it.
//
//   slam[what](s, goes, idle) → { fresh, live, step } for more() (doors.js). goes: whether it goes off. idle(): nothing else is going on
//     piano    its lid's held up by a stick, and the stick's slipping. She hears it, and it comes down when she's gone past
//     locker   one of them rattles, and it stops when she's next to it. Then its door flies open. There's a ball in there, and that's all
//   ROOM       how those two rooms have to be made for it
import { mat4 } from './gl.js';
import { at as spot } from './models.js';
import { mesh } from './places.js';
import { snd } from './snd.js';
import { ballOf, DOWN, R0 } from './school.js';
import { ready, bang } from './fright.js';
import { clamp, bearing, dist, panOf } from './view.js';

const looking = (E, x, z) => Math.abs(bearing(E.cam, x, z)) < 1.15;
const from = (E, name, x, z, v, o = {}) => snd.play(name, { v: v * clamp(1.9 / (1 + dist(E.cam, x, z) * 0.3), 0.15, 1), pan: panOf(bearing(E.cam, x, z)) * clamp(dist(E.cam, x, z) / 2, 0, 1), ...o });
export const ROOM = { piano: { prop: true }, locker: { loose: [[0, -1, 9], [0, 1, 10]] } };

export const slam = {
  piano(s, goes, idle) {
    const { lid } = s; const [OPEN, LAST] = [0.62, 0.535]; let a = OPEN; let to = OPEN; let next = 1; let state = 0; let t = 0; let v = 0; const [x, z] = [lid.x, lid.z];
    return { fresh() { a = to = OPEN; next = 1.2; state = 0; t = 0; v = 0; lid.set(a); },
      live(E, dt) {
        if (a > to && !state) { a = Math.max(to, a - dt * 0.09); lid.set(a); } if (state !== 1) return;
        // It falls, it comes up again by a couple of centimeters, and then it's shut.
        t += dt; lid.fell((t - 0.06) / 0.5); if (E.calm) a = 0; else { v += dt * 11; a -= v * dt; if (a <= 0) { a = 0; v = v > 0.7 ? -v * 0.16 : 0; } } lid.turn(a); if (t > 1.6) state = 2;
      },
      step(E, dt) {
        if (state) return; next -= dt; if (next < 0 && a > LAST + 0.004) { next = 1.5 + Math.random() * 1.9; to = Math.max(LAST, a - 0.01 - Math.random() * 0.013); from(E, 'stick', x + 0.4, z, 1.9); }
        const on = z - E.cam.z; if (!goes || on < 1.6 || (looking(E, x, z) && on < 2.3) || !idle() || !ready(E)) return; state = 1; t = 0; v = 0.35; bang(E, 'piano', 'pianolid', x, z, { v: 1.45, at: 0.3, kick: { y: 0.13, f: -0.12, pitch: 0.3, roll: 0.12 }, scare: 0.8 });
      } };
  },

  locker(s, goes, idle) {
    // The same thing in both of the aisles, and it's the one that she's in.
    const { G } = s; const ball = ballOf(G); ball.on = false; const doors = s.cells.map((c) => { const m = mesh(); m.box('enamel', c.d / 2, 0, 0, c.d, c.d, 0.012, { sh: 1.2, faces: 'nsewtb' }); m.box('iron', c.d / 2, -0.09, 0.012, 0.05, 0.014, 0.016, { sh: 3.4 }); m.box('white', c.d / 2, 0.08, 0.0065, 0.1, 0.035, 0.002, { faces: 's', sh: 0.7 }); const it = G.mesh(m); const h = c.P(c.x, c.y, 0.366); const [x, , z] = c.at; const q = spot(...h, c.ry); return { it, x, z, y: c.y, out: c.out, q, set(a, k = 0) { it.m = mat4.at(h[0], h[1] + k, h[2], c.ry - a); } }; }); s.items.push(ball, ...doors.map((q) => q.it));
    let one = null; let state = 0; let t = 0; let shake = 0; let next = 0.4; let open = 0; let v = 0; let go = null;
    return { fresh() { one = null; state = 0; t = 0; shake = 0; next = 0.4; open = v = 0; go = null; ball.on = false; for (const q of doors) q.set(0); },
      live(E, dt) {
        if (shake > 0) { shake -= dt; const k = E.calm || shake <= 0 ? 0 : Math.min(1, shake * 5) * (0.5 + 0.5 * Math.sin(E.t * 19)); one.set(k * (0.02 + 0.035 * Math.abs(Math.sin(E.t * 41))), k * 0.002 * Math.sin(E.t * 57)); }
        if (state < 1 || state > 2) return; t += dt; if (state === 1 && t < 2.5) { v -= dt * v * 2.2; open += v * dt; if (open > 2.05) { open = 2.05; v = -v * 0.3; } if (E.calm) open = 1.9; one.set(open); }
        // The ball comes out after it, and it bounces the way that it does in the recording.
        const u = t - 0.32; if (u < 0) return; ball.on = true; const T = Math.sqrt(2 * (one.y - 0.16) / 9.8); const OUT = 0.34; const far = go.reach * (1 - (1 - clamp(u / 5.2, 0, 1)) ** 2); let y; const w = u - OUT - T; if (u < OUT) y = one.y - 0.16 + R0; else if (w < 0) y = one.y - 0.16 + R0 - 4.9 * (u - OUT) ** 2; else { const b = w + DOWN[0]; const i = DOWN.findIndex((q) => q > b); y = R0; if (i > 0) { const L = DOWN[i] - DOWN[i - 1]; const q = (b - DOWN[i - 1]) / L; y = R0 + 4.9 * L * L * q * (1 - q) * 0.8; } }
        const o = one.out * (0.16 + 0.52 * clamp(u / 0.9, 0, 1)); ball.m = mat4.mul(mat4.at(one.x + o, y, one.z - far, 0), mat4.at(0, 0, 0, 0, -(far + Math.abs(o)) / R0)); if (u > 5.4) state = 3;
      },
      step(E, dt) {
        const { cam } = E; if (state) return; const side = doors.find((q) => q.x * cam.x > 0) || doors[0]; if (!one || side !== one && Math.abs(cam.x) > 0.5) { one?.set(0); one = side; shake = 0; } const d = dist(cam, one.x, one.z); const on = one.z - cam.z;
        // Whatever it is stops when she's close enough to look at it.
        next -= dt; if (on < -1.25 && d < 6.5 && next < 0) { const n = Math.random() < 0.5 ? 0 : 1; shake = n ? 0.75 : 0.68; next = 1.3 + Math.random() * 1.4; from(E, 'lockrattle', one.x, one.z, 1.5, { take: n }); } else if (on > -1.25) shake = Math.min(shake, 0.05);
        if (!goes || on < 1.3 || on > 5 || (looking(E, one.x, one.z) && on < 2.2) || !idle() || !ready(E)) return; state = 1; t = 0; shake = 0; v = 15; go = { reach: 1.15 }; bang(E, 'locker', 'lockbang', one.x, one.z, { v: 1.5, at: 0.02, kick: { y: 0.12, f: -0.12, pitch: 0.28, roll: 0.14 }, scare: 0.8 });
        const T = Math.sqrt(2 * (one.y - 0.16) / 9.8); from(E, 'ball', one.x, one.z, 1.1, { take: 0, at: 0.32 + 0.34 + T - DOWN[0] });
      } };
  },
};
