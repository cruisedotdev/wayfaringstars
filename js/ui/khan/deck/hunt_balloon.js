// The balloon in the treasure hunt (hunt.js). It's an ordinary balloon, and it's hers to play with: nothing in this file is ever going to scare anybody, and it never pops.
//
//   balloon(E) → B      B.put(s, p, tie)     it's in s, at p, and tie is what it's tied to (or null)
//     B.step(dt)        every frame     B.over(s, from)   she's just walked into s, and it comes along if she's got the string (the seg's enter)
//     B.does()          what she could do with it right now: { act: [label, fn], act2: [label, fn], meek } or null     meek: only if there's nothing better to do
//     B.held, B.gone    she's got the string · it's so far up that she won't get it back     B.aside   she's reading, so it's held out of the way     B.pull   [x, z]: there's a draft going that way
//   s.rect [x0, x1, z0, z1], s.top how high the ceiling is, s.tall [[x0, x1, z0, z1, h], …] what's nearly as high as that. All of the rest of the furniture's lower than a balloon is.
//
// It's a ball that's got 2 grams of lift, and a string that's a row of points that stay the same distance from each other. It leans the way that it's pulled, and it goes flat where it hits something.
import { snd } from '../snd.js';
import { mat4 } from '../gl.js';
import { mesh } from '../places.js';
import { kit } from '../curb.js';
import { level } from '../light.js';
import { join, back, against } from '../maze.js';
import { wrap, clamp, panOf, bearing } from '../view.js';

snd.add({ huntsqueak: { file: 'hunt18', v: 0.75, takes: [[0.1, 0.6], [0.85, 0.55], [1.55, 0.55], [2.25, 1.15], [3.55, 0.72], [4.42, 0.75], [5.32, 0.95], [6.42, 0.55]] }, huntbump: { file: 'hunt18', v: 0.8, takes: [[7.12, 0.55], [7.82, 0.42], [8.39, 0.42], [8.96, 0.35], [9.46, 0.38], [9.99, 0.35]] } });

const PI = Math.PI; const TAU = PI * 2; const R = 0.145; const LOW = 0.2; const HIGH = 0.158; const N = 8; const L = 0.105; const HAND = 4; // R: how wide it is. LOW, HIGH: from its middle to the knot and to the top. The string's got N pieces that are L long, and she holds it at the end of the HAND-th
const open = (D) => !D || D.k > 0.62;
// How far out it is at an angle from the top (0) to the knot (PI), and how high that is.
const side = (a) => { const s = Math.sin(a); return a < PI / 2 ? [R * s, HIGH * Math.cos(a)] : [R * s * (1 - 0.2 * Math.cos(a) ** 2 - 0.1 * Math.max(0, -Math.cos(a) - 0.7)), (LOW - 0.012) * Math.cos(a)]; };
function skin(k) {
  const fine = level() > 1; const n = fine ? 18 : level() ? 12 : 9; const seg = fine ? 32 : level() ? 20 : 13; const rows = [[-LOW - 0.016, 0.0135], [-LOW - 0.013, 0.015], [-LOW - 0.004, 0.0052], [-LOW + 0.004, 0.0058]]; for (let i = n - 1; i > 0; i--) { const [r, y] = side(i / n * PI); rows.push([y, Math.max(0.007, r)]); } rows.push([HIGH, 0.0004]); k.lathe('glaze', rows, { seg, sh: 0.5 });
  // Stars, printed on it, and they got bigger when somebody blew it up.
  const at = (t, a) => { const [r, y] = side(a); return [(r + 0.0012) * Math.sin(t), y, (r + 0.0012) * Math.cos(t)]; }; const star = (t0, a0, s, w) => { const p = (i, q) => { const f = w + i * TAU / 10; const [x, y] = [q * Math.sin(f), -q * Math.cos(f)]; return at(t0 + x / Math.max(0.05, side(a0)[0]), a0 + y / 0.16); }; const mid = at(t0, a0); for (let i = 0; i < 10; i++) { const o = i % 2; const e = p(i, o ? s * 0.42 : s); const f = p(i + 1, o ? s : s * 0.42); k.face('white', [mid, e, f, f], mid, 1.3); } };
  for (let i = 0; i < 5; i++) { star(i * TAU / 5, 1.25, 0.036, 0.1 * (i % 3)); star((i + 0.5) * TAU / 5, 1.98, 0.026, 0.3 - 0.2 * (i % 2)); if (i < 4) star(i * TAU / 4 + 0.3, 0.62, 0.024, 0.2 * i); }
}
export function balloon(E) {
  const { G, cam } = E; const one = mesh(); skin(kit(one)); const body = G.mesh(one); body.gain = 1.15; const r = mesh(); kit(r).rod('white', [[0, 0, 0], [0, L, 0]], 0.0016, { n: 3, sh: 1.1 }); const rod = G.mesh(r, { cast: false }); const rods = Array.from({ length: N }, () => ({ ...rod })); const all = [body, ...rods];
  let [p, v, up, near] = [[0, 1.6, 0], [0, 0, 0], [0, 1, 0], [0, 1, 0]]; let S = null; let [turn, w, sq, vs, t, bumped, rubs, wait, hy, tap, seen] = [0, 0, 0, 0, 0, 0, 0, 0, null, false, null]; let gait = 0; let was = null; let n = []; let o = []; let tie = null; let last = -1; const hand = [0, 1.1, 0];
  const say = (...l) => E.W.say(...l); const knot = () => p.map((c, i) => c - up[i] * LOW); const reset = () => { n = Array.from({ length: N + 1 }, (_, i) => { const k = knot(); return [k[0], k[1] - i * L, k[2]]; }); o = n.map((q) => [...q]); };
  const into = (s) => { if (S === s) return; if (S) { const l = all.filter((it) => S.items.includes(it)); S.items = S.items.filter((it) => !l.includes(it)); } S = s; for (const it of all) E.add(s, it); };
  // From one place into the next one, and all of it comes along. T: where the next one is, from the one that it's in
  const carry = (s, T) => { const q = back(T); const f = (a) => { const b = join(q, { x: a[0], y: a[1], z: a[2], ry: 0 }); return [b.x, b.y, b.z]; }; p = f(p); n = n.map(f); o = o.map(f); const z = f([0, 0, 0]); v = f(v).map((c, i) => c - z[i]); up = f(up).map((c, i) => c - z[i]); if (hy != null) hy = wrap(hy + T.ry); into(s); };
  const B = {
    held: false, gone: false, aside: false, pull: null, played: 0, get at() { return p; }, get seg() { return S; }, get speed() { return Math.hypot(...v); }, get tied() { return !!tie; },
    put(s, at, to = null) { p = [...at]; v = [0, 0, 0]; tie = to; into(s); reset(); place(); },
    over(s, from) { if (!B.held || S === s) return; const l = s.links[from]; if (l && l.seg === S) carry(s, against(S.ports[l.port], s.ports[from])); else { into(s); grip(0, true); p = [hand[0], hand[1] + HAND * L + LOW, hand[2]]; reset(); } },
    take() { tie = null; B.held = true; hy = cam.yaw; snd.play('book', { v: 0.1, rate: 2 }); say('Fine. You’re coming with me.'); },
    let() { B.held = false; v[1] += 0.25; w += (Math.random() - 0.5) * 3; B.played += 1; },
    push() { const c = Math.cos(cam.pitch); const d = [Math.sin(cam.yaw) * c, 0.16 + Math.sin(cam.pitch) * 0.6, -Math.cos(cam.yaw) * c]; for (let i = 0; i < 3; i++) v[i] += d[i] * 3.1; hit(d.map((c2) => -c2), 1.5, 0.55); w += (Math.random() - 0.5) * 9; E.V.body.kick({ f: 0.02, pitch: -0.01 }); B.played += 1; if (B.played > 5) say('I could do this all night.'); },
    rub() { tap = true; },
    does() {
      const at = seen; if (S !== E.cur || B.gone || B.aside) return null; const go = ['LET GO', B.let]; if (B.held) return at === 'body' ? { act: ['RUB IT', B.rub], act2: go } : at === 'string' ? { act: go, act2: go, meek: true } : { act2: go };
      if (tie) return at ? { act: ['UNTIE THE BALLOON', B.take] } : null; const low = near3(n[N]) < 1.7 || near3(n[2]) < 1.7; return at === 'body' ? { act: ['PUSH IT', B.push], act2: low ? ['TAKE THE STRING', B.take] : null } : at === 'string' ? { act: ['TAKE THE STRING', B.take] } : null;
    },
    step(dt) {
      if (!S) return; t += dt; gait = was && dt ? Math.hypot(cam.x - was[0], cam.z - was[1]) / dt : 0; was = [cam.x, cam.z]; const here = S === E.cur; if (B.held && !here) B.over(E.cur, E.cur.came); if (B.held) grip(dt); const m = Math.max(1, Math.ceil(dt / 0.011)); for (let i = 0; i < m; i++) move(dt / m, here); wait -= dt; bumped -= dt;
      seen = here ? spot() : null; const on = B.held && seen === 'body' && !B.aside; if (on && (tap || E.holding) && wait <= 0) squeak(); tap = tap && !on;
      if (!B.held && !B.gone && here && p[1] > 4.6) { B.gone = true; say('Well, that’s gone.'); }
      place();
    },
  };
  const near3 = (q) => Math.hypot(q[0] - cam.x, q[1] - cam.y, q[2] - cam.z);
  // Which part of it she's looking at.
  const spot = () => { const c = Math.cos(cam.pitch); const f = [Math.sin(cam.yaw) * c, Math.sin(cam.pitch), -Math.cos(cam.yaw) * c]; const off = (q, r0) => { const d = [q[0] - cam.x, q[1] - cam.y, q[2] - cam.z]; const l = Math.hypot(...d) || 1; return Math.acos(clamp((d[0] * f[0] + d[1] * f[1] + d[2] * f[2]) / l, -1, 1)) - Math.atan(r0 / l); }; const b = near3(p) < 2 ? off(p, R * 1.05) : 9; let s = 9; for (let i = 1; i <= (B.held ? HAND : N); i++) if (near3(n[i]) < 1.75) s = Math.min(s, off(n[i], 0.075)); return b < 0.02 && b < s + 0.25 ? 'body' : s < 0.02 ? 'string' : b < 0.06 ? 'body' : null; };
  // Her hand's in front of her and to the right, and it only turns along once she's turned a lot further than that. So she can look at what's in it.
  const grip = (dt, now = false) => { const d = wrap(cam.yaw - (hy ?? cam.yaw)); if (now || hy == null) hy = cam.yaw; else { const slack = 0.62; hy = wrap(hy + (Math.abs(d) > slack ? d - Math.sign(d) * slack : 0) + d * (gait > 0.4 ? 1 - Math.exp(-dt * 1.6) : 0)); } const [a, b, y] = B.aside ? [0.16, 0.62, 0.98] : [0.62, 0.4, 1.1]; const [c, s] = [Math.cos(hy), Math.sin(hy)]; const to = [cam.x + s * a + c * b, y, cam.z - c * a + s * b]; const k = now || !dt ? 1 : 1 - Math.exp(-dt * 14); for (let i = 0; i < 3; i++) hand[i] += (to[i] - hand[i]) * k; const q = S.rect; if (q && !gate(hand)) { hand[0] = clamp(hand[0], q[0] + 0.06, q[1] - 0.06); hand[2] = clamp(hand[2], q[2] + 0.06, q[3] - 0.06); } };
  const gate = (q, lo = 9) => { for (const k in S.ports) { const a = S.ports[k]; if (!open(a.door) || (!S.links[k] && a.door)) continue; const b = join(back(a), { x: q[0], z: q[2], ry: 0 }); if (Math.abs(b.x) < a.w / 2 - 0.02 && b.z < 0.32 && b.z > -1.4 && q[1] < Math.min(lo, (a.y || 0) + a.h - 0.1)) return { a, b, k }; } return null; };
  const hit = (d, speed, vol = 0.5) => { near = d; vs += clamp(speed, 0, 2.4) * 2.4; if (bumped > 0 || speed < 0.22) return; bumped = 0.22; let i; do i = Math.floor(Math.random() * 6); while (i === last); last = i; snd.play('huntbump', { v: vol * clamp(0.2 + speed * 0.5, 0, 1), take: i, pan: S === E.cur ? panOf(bearing(cam, p[0], p[2])) : 0, rate: 0.95 + Math.random() * 0.12 }); };
  const squeak = () => { tap = false; let i; do i = Math.floor(Math.random() * 8); while (i === last); last = i; wait = [0.6, 0.55, 0.55, 1.15, 0.72, 0.75, 0.95, 0.55][i] * 0.9; snd.play('huntsqueak', { v: 0.42, take: i, pan: panOf(bearing(cam, p[0], p[2])), rate: 0.94 + Math.random() * 0.14 }); near = [Math.cos(turn), 0, Math.sin(turn)]; vs += E.calm ? 1 : 2.2; w += (rubs % 2 ? 1 : -1) * (E.calm ? 1 : 4); rubs += 1; B.played += 1; if (rubs === 2) say('That’s a horrible noise.', 'I’m doing it again.'); };
  // As far as something goes in: off, out of it, and the way that it was going turns around.
  const bump = (i, sign, limit, soft = 0.45) => { const d = (p[i] - limit) * sign; if (d >= 0) return false; p[i] = limit; const s = -v[i] * sign; if (s > 0) { const f = [0, 0, 0]; f[i] = sign; hit(f, s); v[i] = s * soft * sign; } return true; };
  function move(h, here) {
    const wind = E.calm ? [0, 0, 0] : [0.045 * Math.sin(t * 0.31 + 1), 0, 0.045 * Math.sin(t * 0.23)]; if (B.pull) { const d = [B.pull[0] - p[0], B.pull[1] - p[2]]; const l = Math.hypot(...d) || 1; const k = 0.34 * clamp(l - 0.1, 0, 1) * (B.held ? 2.2 : 1); wind[0] += d[0] / l * k; wind[2] += d[1] / l * k; }
    const drag = 2.7; const lift = B.held || tie ? 2.1 : 1.45; for (let i = 0; i < 3; i++) { v[i] += ((i === 1 ? lift : 0) - drag * (v[i] - wind[i])) * h; p[i] += v[i] * h; }
    // On a string, it goes as far as the string does.
    const at = B.held ? hand : tie; if (at) { const k = knot(); const d = k.map((c, i) => c - at[i]); const l = Math.hypot(...d); const most = B.held ? HAND * L : N * L; if (l > most) { const u = d.map((c) => c / l); const s = v[0] * u[0] + v[1] * u[1] + v[2] * u[2]; for (let i = 0; i < 3; i++) { p[i] -= u[i] * (l - most); if (s > 0) v[i] -= u[i] * s; } if (l - most > 0.002 && B.held) for (let i = 0; i < 3; i++) v[i] -= u[i] * Math.min(6, (l - most) / h) * 0.16; } }
    // Khan, from her knees to the top of her head. It's enough for her to walk into it.
    if (here) { const y = clamp(p[1], 0.3, cam.y + 0.1); const d = [p[0] - cam.x, (p[1] - y) * 1.2, p[2] - cam.z]; const l = Math.hypot(...d) || 1; const far = B.held ? 0.36 : 0.2 + R; if (l < far) { const u = d.map((c) => c / l); const s = v[0] * u[0] + v[1] * u[1] + v[2] * u[2]; for (let i = 0; i < 3; i++) p[i] += u[i] * (far - l) * (B.held ? 0.4 : 1); if (!B.held && s < 0.7) { hit(u, 0.7 - s, 0.4); for (let i = 0; i < 3; i++) v[i] += u[i] * (1.1 - s); w += (Math.random() - 0.5) * 3; } } }
    // The room. An open door's a way out of it, as long as it's low enough to go under the frame.
    const q = S.rect; const g = gate(p, 1.9 + 0.09); if (g) { const e = g.a.w / 2 - R * 0.95; const c = clamp(g.b.x, -e, e); if (c !== g.b.x) { const j = join(g.a, { x: c, z: g.b.z, ry: 0 }); p[0] = j.x; p[2] = j.z; } if (g.b.z < 0.12) { bump(1, -1, g.a.h - HIGH - 0.01); } if (!B.held && !tie && g.b.z < -0.16) { const l = S.links[g.k]; if (l) carry(l.seg, against(g.a, l.seg.ports[l.port])); } } else if (q) { bump(0, 1, q[0] + R); bump(0, -1, q[1] - R); bump(2, 1, q[2] + R); bump(2, -1, q[3] - R); }
    if (bump(1, -1, (S.top || 2.7) - HIGH)) { const k = Math.exp(-h * 0.7); v[0] *= k; v[2] *= k; } bump(1, 1, LOW + 0.03);
    for (const [x0, x1, z0, z1, high] of S.tall || []) { if (p[1] - LOW > high || p[0] < x0 - R || p[0] > x1 + R || p[2] < z0 - R || p[2] > z1 + R) continue; const d = [[p[0] - x0 + R, 0, -1, x0 - R], [x1 + R - p[0], 0, 1, x1 + R], [p[2] - z0 + R, 2, -1, z0 - R], [z1 + R - p[2], 2, 1, z1 + R]].sort((a, b) => a[0] - b[0])[0]; if (high + LOW - p[1] < d[0]) bump(1, 1, high + LOW); else bump(d[1], d[2], d[3]); }
    sq += vs * h; vs += (-1050 * sq - 17 * vs) * h; sq = clamp(sq, -0.12, 0.2); turn += w * h; w *= Math.exp(-h * 1.3);
    // It leans away from whatever's pulling it, and it's got a bit of weight to it.
    const k = knot(); const lean = [p[0] - n[2][0], (p[1] - n[2][1]) * 1.5 + 0.12, p[2] - n[2][2]]; const to = lean.map((c, i) => c - v[i] * (i === 1 ? 0 : 0.05)); const l = Math.hypot(...to) || 1; const e = 1 - Math.exp(-h * 11); up = up.map((c, i) => c + (to[i] / l - c) * e); const u = Math.hypot(...up) || 1; up = up.map((c) => c / u);
    // The string.
    const f = Math.exp(-h * 2.4); for (let i = 1; i <= N; i++) for (let j = 0; j < 3; j++) { const c = n[i][j]; n[i][j] += (c - o[i][j]) * f - (j === 1 ? 5.5 * h * h : 0) + (E.calm || j === 1 ? 0 : 0.05 * Math.sin(t * 1.7 + i * 0.9 + j) * h * h); o[i][j] = c; }
    const pin = () => { n[0] = [...k]; if (B.held) n[HAND] = [...hand]; if (tie) n[N] = [...tie]; }; for (let c = 0; c < 9; c++) { pin(); for (let i = 1; i <= N; i++) { const [a, b] = [n[i - 1], n[i]]; const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const s = Math.hypot(...d) || 1e-6; const g2 = (s - L) / s; const fa = i === 1 || (B.held && i - 1 === HAND) ? 0 : (B.held && i === HAND) || (tie && i === N) ? 1 : 0.5; for (let j = 0; j < 3; j++) { a[j] += d[j] * g2 * fa; b[j] -= d[j] * g2 * (1 - fa); } } } pin(); for (let i = 1; i <= N; i++) if (n[i][1] < 0.006) { n[i][1] = 0.006; o[i][0] = n[i][0]; o[i][2] = n[i][2]; }
  }
  function place() {
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((c) => c / l); }; const y = up; let x = unit(cross(Math.abs(y[2]) > 0.95 ? [1, 0, 0] : y, [0, 0, 1])); let z = cross(x, y); const [c, s] = [Math.cos(turn), Math.sin(turn)]; [x, z] = [x.map((q, i) => q * c + z[i] * s), z.map((q, i) => q * c - x[i] * s)];
    // Flatter the way that it was hit, and wider everywhere else.
    const flat = (a) => { const d = a[0] * near[0] + a[1] * near[1] + a[2] * near[2]; return a.map((q, i) => q * (1 + sq * 0.42) - near[i] * d * sq * 1.42); }; body.m = new Float32Array([...flat(x), 0, ...flat(y), 0, ...flat(z), 0, ...p, 1]);
    for (let i = 0; i < N; i++) { const a = n[i + 1]; const d = unit([n[i][0] - a[0], n[i][1] - a[1], n[i][2] - a[2]]); const e = unit(cross(Math.abs(d[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1], d)); const f = cross(e, d); rods[i].m = new Float32Array([...e, 0, ...d, 0, ...f, 0, ...a, 1]); }
  }
  B.body = body; B.string = () => n; return B;
}
