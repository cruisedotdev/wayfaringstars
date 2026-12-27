// Her body, in the 3D places. cam is where she is and which way she's looking, and it's exact: walls, doors and everything that asks
// what she can see go by that. What's drawn is seen from her eyes, and they're on top of a neck, and a chest, and two legs.
//
//   body(cam, C) → B     view.js controls() makes one for every place, and open3d() draws from it
//
//   B.tick(dt)           once a frame, before anything else
//   B.gait({ phase, foot, speed, side, run, soft, slope })   how she's walking, every frame that she is. phase: 0 is a foot coming down, and so is 1
//   B.fall({ foot, run, soft })     a foot comes down
//   B.kick({ y, f, pitch, roll })   something pushes her, and she gets her balance back
//   B.scare(k)           0 to 1. She breathes faster, and it wears off by itself
//   B.turned(a)          cam.yaw's been changed by a, and it wasn't her (maze.js, from one place into the next)
//   B.pose()             where her eyes are. The same object each time
//   B.spill              how far to the side her eyes can see past what cam can, in radians
//   B.keep(eye, cam)     set this to stop her eyes from being somewhere that she isn't
//
// Nothing here makes a sound, and there isn't any of it with less motion.
import { still } from './shimmer.js';

// How much of it there is, all together. 1 is how it was made, and 0 is none. (OPTIONS, "3D camera sway".)
const much = () => { const n = Number(document.body.dataset.sway ?? 1); return Number.isFinite(n) ? n : 1; };

const TAU = Math.PI * 2; const clamp = (v, a, b) => Math.max(a, Math.min(b, v)); const wrap = (a) => { a %= TAU; return a > Math.PI ? a - TAU : a < -Math.PI ? a + TAU : a; };
const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }; const mix = (a, b, k) => a + (b - a) * k; const rnd = (a, b) => a + Math.random() * (b - a);
const toward = (dt, secs) => 1 - Math.exp(-dt / secs);
// Something that wanders around, between -1 and 1, and never does the same thing twice.
const cell = (i, k) => { let n = Math.imul(i, 374761393) ^ Math.imul(k, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 2147483648 - 1; };
const drift = (t, k) => { const i = Math.floor(t); return mix(cell(i, k), cell(i + 1, k), ease(t - i)); };
// How long one of her steps is, at so many meters a second. She takes longer ones when she's going faster, and only a few more of them.
export const strideAt = (v) => clamp(0.42 + 0.2 * v, 0.5, 1.1);
// Something on a spring. hz: how fast it swings. d: how soon that stops, and 1 is without going past.
const spring = (hz, d) => { const w = TAU * hz; return { x: 0, v: 0, to: 0, step(h) { this.v += (w * w * (this.to - this.x) - 2 * d * w * this.v) * h; this.x += this.v * h; } }; };

export function body(cam, C = null) {
  const MUCH = much(); const calm = () => still() || !MUCH; const eye = { ...cam }; const seed = Math.floor(Math.random() * 9000);
  const G = { phase: 0, foot: 0, speed: 0, side: 0, run: 0, soft: 0, slope: 0 }; let fresh = false;
  let t = rnd(0, 60); let yaw = cam.yaw; let pitch = cam.pitch; let on = 0; let run = 0; let own = null; let went = 0; let wentS = 0; let slope = 0; let soft = 0; let idle = 0; let quick = 0;
  // What the landing does, how she leans, and which leg she's standing on.
  const hit = { y: spring(6.5, 0.42), f: spring(3.2, 0.62), pitch: spring(5.2, 0.4), roll: spring(4.4, 0.45) }; const lean = { roll: spring(1.9, 0.62), pitch: spring(2.1, 0.72) }; const hip = spring(0.5, 0.9); const all = [...Object.values(hit), ...Object.values(lean), hip];
  // Her head's a little behind her eyes when she turns it fast.
  let lagY = 0; let lagP = 0; let stand = 0; let nextHip = rnd(3, 8);
  // How hard she's been running, and how scared she is, and where she is in a breath.
  let tired = 0; let fear = 0; let air = Math.random(); let deep = 1;
  // This step. None of them's the same as the one before.
  const S = { y: 1, x: 1, turn: 0, slow: 0 }; const odd = rnd(-0.05, 0.05);
  // She looks to the side, when she's running, and then she looks where she's going again.
  const L = { wait: rnd(2.5, 6), t: -1, to: 0, up: 0, a: 0.2, b: 0.2, c: 0.4 };
  const O = { r: 0, f: 0, u: 0, yaw: 0, pitch: 0, roll: 0, fov: 0 };

  const B = {
    cam, eye, glance: true, limp: 0, keep: null, get spill() { return Math.abs(O.yaw) + O.fov; }, get tired() { return tired; }, get off() { return O; },
    gait(g) { const { phase, foot } = G; Object.assign(G, { side: 0, run: 0, soft: 0, slope: 0 }, g); if (g.speed < 0.25) Object.assign(G, { phase, foot }); fresh = true; }, // she stops in the middle of a step, and it isn't undone
    fall({ foot = 0, run: r = 0, soft: s = 0 } = {}) {
      const e = foot ? 1 : -1; const k = (0.4 + 0.6 * on) * rnd(0.75, 1.2); hit.y.v -= mix(0.045, 0.2, r) * k * (1 - 0.35 * s); hit.pitch.v -= mix(0.035, 0.24, r) * k; hit.roll.v -= e * mix(0.02, 0.11, r) * k * (1 + s);
      Object.assign(S, { y: rnd(0.84, 1.14) * (1 + e * odd) * (1 + s * rnd(-0.2, 0.35)), x: rnd(0.8, 1.2), turn: rnd(-1, 1) });
    },
    kick({ y = 0, f = 0, pitch: p = 0, roll = 0 }) { hit.y.v += y; hit.f.v += f; hit.pitch.v += p; hit.roll.v += roll; },
    scare(k = 1) { fear = Math.max(fear, k); },
    turned(a) { yaw = wrap(yaw + a); },
    tick(dt) {
      if (!(dt > 0)) return; t += dt; if (!fresh) { G.speed *= Math.exp(-dt * 9); G.side *= Math.exp(-dt * 9); } fresh = false;
      // Whose head it is. When something's moving her, it isn't hers, and all that she does by herself is breathe.
      const mine = C && !(C.walk && C.look) ? 0 : 1; own = own == null ? mine : own + (mine - own) * toward(dt, 0.3);
      const moving = G.speed > 0.25; on += ((moving ? clamp(G.speed / 1.7, 0.35, 1.15) : 0) - on) * toward(dt, moving ? 0.16 : 0.13); run += ((moving ? G.run : 0) - run) * toward(dt, 0.28); slope += ((moving ? G.slope : 0) - slope) * toward(dt, 0.2); soft += (G.soft - soft) * toward(dt, 0.3);
      // Turning.
      const w = clamp(wrap(cam.yaw - yaw) / dt, -9, 9); const p = clamp((cam.pitch - pitch) / dt, -7, 7); yaw = cam.yaw; pitch = cam.pitch; quick += (w - quick) * toward(dt, 0.07);
      lagY += (clamp(w * 0.024, -0.034, 0.034) - lagY) * toward(dt, 0.045); lagP += (clamp(p * 0.02, -0.024, 0.024) - lagP) * toward(dt, 0.045);
      // She tips into it, and into a step to the side. She's behind her own feet when she starts, and ahead of them when she stops.
      const dv = (G.speed - went) / dt; went = G.speed; wentS += (dv - wentS) * toward(dt, 0.06); const back = C && C.f < 0 ? -1 : 1;
      lean.roll.to = -clamp(quick * 0.0105, -0.03, 0.03) * (0.3 + 0.7 * Math.min(1, on)) * (1 + 0.5 * run) - clamp(G.side * 0.0085, -0.018, 0.018); lean.pitch.to = clamp(wentS * 0.0021, -0.021, 0.021) * back - 0.016 * run * on + clamp(slope * 0.05, -0.035, 0.02);
      // Which leg. She changes over every so often, when she isn't going anywhere.
      if (moving || !own) { stand = 0; idle = 0; hip.to = 0; } else { stand += dt; idle += dt; if (stand > nextHip) { stand = 0; nextHip = rnd(5, 14); hip.to = hip.to ? (Math.random() < 0.3 ? 0 : -Math.sign(hip.to) * rnd(0.6, 1)) : (Math.random() < 0.5 ? -1 : 1) * rnd(0.6, 1); } }
      const n = Math.max(1, Math.ceil(dt / 0.006)); for (let i = 0; i < n; i++) for (const s of all) s.step(dt / n);
      // It takes about ten seconds of running until she's out of breath, and longer than that to get it back.
      tired = clamp(tired + dt * (moving && G.run > 0.5 ? 1 / 10 : moving ? (0.12 - tired) / 13 : -tired / 12 - 0.012), 0, 1); fear = Math.max(0, fear - dt / 7); const hard = Math.max(tired, fear * 0.8);
      air += dt * mix(0.23, 0.68, hard) * (0.92 + 0.16 * deep); if (air >= 1) { air -= 1; deep = rnd(0.82, 1.18) * (Math.random() < 0.06 && hard < 0.25 ? 1.7 : 1); }
      // And looking around.
      if (run > 0.6 && B.glance && own > 0.9 && Math.abs(quick) < 1.2) { if (L.t < 0) { L.wait -= dt; if (L.wait <= 0) Object.assign(L, { t: 0, wait: rnd(2.2, 7.5), to: (Math.random() < 0.5 ? -1 : 1) * rnd(0.045, 0.115), up: rnd(-0.02, 0.012), a: rnd(0.16, 0.26), b: rnd(0.06, 0.34), c: rnd(0.3, 0.52) }); } } if (L.t >= 0) { L.t += dt; if (L.t > L.a + L.b + L.c) L.t = -1; }
      B.sum();
    },
    // All of it, added up. r, f, u: to her right, forward and up, in meters.
    sum() {
      const e = G.foot ? 1 : -1; const q = clamp(G.phase, 0, 1); const arc = Math.sin(Math.PI * q); const k = on * own; const gk = 1 + 0.4 * soft; const o = 0.35 + 0.65 * own; const heavy = 1 + 0.9 * B.limp;
      // Walking, she's highest over the leg that she's standing on. Running, there's a moment when she isn't on either of them.
      const wave = (1 - Math.cos(TAU * q)) * S.y; const up = (mix((wave - 1) * 0.0125 * (1 + Math.min(0.8, Math.abs(slope))), (1 - (2 * q - 1) ** 2) * S.y * 0.052 - 0.032, run)) * gk; const across = e * arc * mix(0.0125, 0.019, run) * S.x * gk * heavy;
      const inn = air < 0.4 ? ease(air / 0.4) : air < 0.88 ? 1 - ease((air - 0.4) / 0.48) : 0; const hard = Math.max(tired, fear * 0.8); const br = 0.4 * /* it was too much of it */ (inn - 0.45) * deep * o * (1 - 0.55 * Math.min(1, on));
      const loose = (1 + 0.8 * ease(idle / 12)) * o * (1 - 0.4 * Math.min(1, on)); const far = run * k; const shake = fear * o;
      let look = 0; if (L.t >= 0) look = L.t < L.a ? ease(L.t / L.a) : L.t < L.a + L.b ? 1 : 1 - ease((L.t - L.a - L.b) / L.c);
      O.r = across * k + drift(t * 0.27, seed) * 0.005 * loose + hip.x * 0.015 * own; O.f = hit.f.x + drift(t * 0.23, seed + 1) * 0.0055 * loose + Math.sin(TAU * q) * 0.005 * k; O.u = up * k + hit.y.x + br * mix(0.0065, 0.021, hard) - Math.abs(hip.x) * 0.005 * own;
      O.yaw = -lagY * own - e * arc * mix(0.0035, 0.0105, run) * S.x * k + S.turn * arc * mix(0.0016, 0.006, run) * k + drift(t * 0.31, seed + 2) * 0.0032 * loose + (drift(t * 0.62, seed + 3) * 0.031 + drift(t * 1.45, seed + 4) * 0.012) * far + L.to * look * far + drift(t * 7.5, seed + 8) * 0.0011 * shake;
      O.pitch = -lagP * own + (wave - 1) * mix(0.0028, 0.0062, run) * k + hit.pitch.x + lean.pitch.x * own + br * mix(0.0036, 0.019, hard) + drift(t * 0.24, seed + 5) * 0.0024 * loose + drift(t * 0.71, seed + 6) * 0.0145 * far + L.up * look * far + drift(t * 8.2, seed + 9) * 0.0011 * shake;
      O.roll = lean.roll.x * own - e * arc * mix(0.0052, 0.0115, run) * S.x * k * gk * heavy + hit.roll.x - hip.x * 0.0068 * own + br * mix(0.0008, 0.003, hard) + drift(t * 0.21, seed + 7) * 0.0022 * loose + drift(t * 0.53, seed + 10) * 0.0085 * far - L.to * look * 0.12 * far;
      O.fov = 0.05 * far; if (MUCH !== 1) for (const n in O) O[n] *= MUCH;
    },
    pose() {
      Object.assign(eye, cam); eye.roll = cam.roll || 0; if (calm()) { O.yaw = O.fov = 0; B.keep?.(eye, cam); return eye; }
      // Her eyes are in front of the top of her neck, so looking down takes them down and forward.
      const n = (own || 0) * MUCH; const [s, c] = [Math.sin(cam.pitch), Math.cos(cam.pitch)]; const f = O.f + n * (0.035 + 0.07 * (c - 1) - 0.09 * s); const u = O.u + n * (0.07 * s + 0.09 * (c - 1)); const [sy, cy] = [Math.sin(cam.yaw), Math.cos(cam.yaw)];
      eye.x += cy * O.r + sy * f; eye.z += sy * O.r - cy * f; eye.y += u; eye.yaw = cam.yaw + O.yaw; eye.pitch = clamp(cam.pitch + O.pitch, -1.3, 1.3); eye.roll += O.roll; eye.fov = (cam.fov || 1.12) + O.fov; B.keep?.(eye, cam); return eye;
    },
  };
  return B;
}
