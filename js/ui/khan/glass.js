// The glass of milk in the bottom left while one of the horror's 3D places is being built (docs/khan/HORROR13.md): it fills, it
// tips over, the milk runs out, it stands back up and it fills again.
//
//   loading(io, name) → L    black over the stage, with the glass on it. name: which place it's for (WHERE, below)
//                            await L.shown before anything heavy starts, L.done() once there's a picture under it
//   load.now                 the one that's up, or null
//   load.wait()              true while the place has to stay black a bit longer, though it's finished
//   load.full                how full it was when it went away: 0 to 1, or null when there wasn't any
//   standing(G, full) → item     the same glass, in the place itself, and exactly as full
//
// Building takes the page's own time, so the picture can't be drawn from there. All of it is worked out once (run, below), and
// it's only transforms and opacity, which the browser goes on moving by itself however busy the page is.
import { h } from '../dom.js';
import { still } from './shimmer.js';
import { Mesh } from './gl.js';

const RAD = Math.PI / 180; const clamp = (v, a, b) => Math.max(a, Math.min(b, v)); const soft = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
// In pixels, from the middle of its foot: [half its width, its height], and the room for the milk in it: [half as wide, from, to].
const OUT = [22, 66]; const IN = [18, 7, 63]; const WIDE = 190; const TALL = 112; const FOOT = [30, 8]; // where it stands in the picture, from the bottom left
const MID = [0, (IN[1] + IN[2]) / 2]; const FULL = 0.84; const STEP = 1 / 45;

// What it does, one time around.
const FILL = [0.42, 2.75]; const TIP = 3.35; const DOWN = 4.02; const UP = 4.95; const LONG = 6;
function leaning(t) { // how far it's tipped over, in degrees. To the right
  if (t < TIP) return 0; if (t < TIP + 0.26) return -7 * soft((t - TIP) / 0.26);
  if (t < DOWN) return -7 + 97 * ((t - TIP - 0.26) / (DOWN - TIP - 0.26)) ** 2.3;
  if (t < UP) { const u = t - DOWN; return 90 - (u < 0.17 ? 8 * Math.sin(Math.PI * u / 0.17) : u < 0.27 ? 2.5 * Math.sin(Math.PI * (u - 0.17) / 0.1) : 0); }
  const u = (t - UP) / 0.46; if (u < 1) return 90 - 97 * soft(u) * (0.35 + 0.65 * u); return -7 * Math.cos((t - UP - 0.46) * 17) * Math.exp(-(t - UP - 0.46) * 8.5);
}
// How much of the room for the milk is under a line that's `c` along `u`.
function under(u, c) {
  let P = [[-IN[0], IN[1]], [IN[0], IN[1]], [IN[0], IN[2]], [-IN[0], IN[2]]]; const f = (p) => p[0] * u[0] + p[1] * u[1] - c; const Q = [];
  P.forEach((p, i) => { const q = P[(i + 1) % 4]; const [a, b] = [f(p), f(q)]; if (a <= 0) Q.push(p); if ((a < 0 && b > 0) || (a > 0 && b < 0)) { const k = a / (a - b); Q.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]); } });
  let A = 0; Q.forEach((p, i) => { const q = Q[(i + 1) % Q.length]; A += p[0] * q[1] - q[0] * p[1]; }); return Math.abs(A) / 2 / (IN[0] * 2 * (IN[2] - IN[1]));
}
const lineFor = (u, a) => { let [lo, hi] = [-120, 120]; for (let i = 0; i < 26; i++) { const c = (lo + hi) / 2; if (under(u, c) < a) lo = c; else hi = c; } return (lo + hi) / 2; };

let made = null;
function run(calm) {
  if (made?.calm === calm) return made; const F = []; let a = 0; let s = 0; let sv = 0; let was = [0, 0]; const drops = [[70, 210, 3.4], [128, 150, 2.4], [36, 262, 2.2]];
  for (let i = 0; i * STEP <= LONG + 1e-6; i++) {
    const t = i * STEP; const th = calm ? 0 : leaning(t); const pour = t > FILL[0] && t < FILL[1];
    // The milk stays level and the glass doesn't, only it's always a little bit late.
    const v = (th - was[0]) / STEP; const push = (v - was[1]) / STEP; was = [th, v];
    if (!calm) for (let n = 0; n < 4; n++) { const d = STEP / 4; const w = 2 * Math.PI * 2.1; sv += (-w * w * s - 2 * 0.13 * w * sv + clamp(push, -2600, 2600) * 0.16 * (a > 0.02 ? 1 : 0) + (pour ? 260 * Math.sin(t * 11.3) + 190 * Math.sin(t * 17.9 + 1) : 0)) * d; s = clamp(s + sv * d, -24, 24); }
    if (t >= FILL[0] && t <= FILL[1]) { const k = (t - FILL[0]) / (FILL[1] - FILL[0]); a = FULL * (k * 0.75 + soft(k) * 0.25); }
    const g = (th - s) * RAD; const u = [-Math.sin(g), Math.cos(g)]; // up, as the glass has it
    let out = 0; if (th > 20 && a > 0) { const lip = u[0] * IN[0] + u[1] * IN[2]; const most = under(u, lip); if (a > most) { out = (a - most) * Math.min(1, 15 * STEP); a = Math.max(0, a - out); } } if (!calm && t > UP - 0.1) a = 0;
    const c = lineFor(u, Math.max(a, 2e-4)); const k = c - MID[0] * u[0] - MID[1] * u[1]; const at = [MID[0] + u[0] * k, MID[1] + u[1] * k];
    // It turns on whichever corner of its foot it's standing on.
    const side = th > 0 ? OUT[0] : -OUT[0]; const [co, si] = [Math.cos(th * RAD), Math.sin(th * RAD)]; const foot = [side - side * co, side * si];
    const lip = [foot[0] + IN[0] * co + OUT[1] * si, foot[1] - IN[0] * si + OUT[1] * co]; const e = t - DOWN + 0.14;
    F.push({ t, th, a, foot, at, turn: g / RAD, lip, out: th > 20 && t < DOWN ? out : 0,
      lead: calm ? -1 : t < FILL[0] - 0.24 ? -1 : t < FILL[0] ? -1 + ((t - FILL[0] + 0.24) / 0.24) ** 1.7 : t < FILL[1] - 0.1 ? 0 : Math.min(1, ((t - FILL[1] + 0.1) / 0.26) ** 1.7), thin: 1 + 0.12 * Math.sin(t * 23) + 0.08 * Math.sin(t * 37),
      pool: calm || e < 0 ? 0 : 1 - Math.exp(-e * 5.2), dry: t < UP - 0.12 ? 1 : 1 - soft((t - UP + 0.12) / 0.62), mound: pour && a > 0.02 ? 1 : 0,
      drops: drops.map(([vx, vy, r]) => { const q = Math.max(0, t - DOWN + 0.02); const y = 7 + vy * q - 460 * q * q; return { x: 84 + vx * q, y: Math.max(0, y), r, on: !calm && q > 0 && y > 1 ? 1 : 0 }; }),
      see: calm ? (t < LONG - 1 ? 1 : 1 - soft((t - LONG + 1) / 0.9)) : 1 });
  }
  made = { calm, F }; return made;
}
const frameAt = (ms) => { const { F } = run(still()); return F[Math.min(F.length - 1, Math.floor(((ms / 1000) % LONG) / STEP))]; };

// ───────────────────────── the picture ─────────────────────────
const LINES = `<svg width="${OUT[0] * 2 + 4}" height="${OUT[1] + 4}" viewBox="${-OUT[0] - 2} ${-OUT[1] - 2} ${OUT[0] * 2 + 4} ${OUT[1] + 4}" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M${-OUT[0] + 1} ${-OUT[1] + 1}V-5Q${-OUT[0] + 1} -1 ${-OUT[0] + 5} -1H${OUT[0] - 5}Q${OUT[0] - 1} -1 ${OUT[0] - 1} -5V${-OUT[1] + 1}"/><path d="M${-OUT[0] + 5} -4.6H${OUT[0] - 5}" stroke-width="1"/></svg>`;
// It starts with the milk just coming in. And nothing's ever altogether out of sight (0.01): what is, the browser doesn't move by itself.
const SOON = (FILL[0] - 0.12) * 1000;
function draw() {
  const { F, calm } = run(still()); const bit = (cls, ...kids) => h(`i.${cls}`, ...kids); const px = (n) => `${n.toFixed(2)}px`;
  const lean = bit('kg-lean', bit('kg-milk')); const level = bit('kg-level', lean); const mound = bit('kg-mound'); const lines = bit('kg-lines'); lines.innerHTML = LINES; const cup = bit('kg-cup', bit('kg-in', level, mound), lines);
  const stream = bit('kg-stream'); const pour = bit('kg-pour'); const pool = bit('kg-pool'); const drops = F[0].drops.map((d) => { const el = bit('kg-drop'); el.style.width = el.style.height = `${d.r * 2}px`; return el; });
  const box = h('div.kg-box', { 'aria-hidden': 'true' }, bit('kg-fall', stream), bit('kg-dim'), bit('kg-off', pour), bit('kg-floor', pool), ...drops, cup); const all = [];
  const play = (el, f) => { const a = el.animate(F.map((q) => ({ ...f(q), offset: Math.min(1, q.t / LONG) })), { duration: LONG * 1000, iterations: Infinity, easing: 'linear' }); a.currentTime = SOON; all.push(a); return a; };
  play(level, (q) => ({ transform: `translate(${px(q.at[0])}, ${px(-q.at[1])}) rotate(${(-q.turn).toFixed(2)}deg)` }));
  if (calm) play(cup, (q) => ({ opacity: q.see.toFixed(3) }));
  else {
    play(cup, (q) => ({ transform: `translate(${px(q.foot[0])}, ${px(-q.foot[1])}) rotate(${q.th.toFixed(2)}deg)` })); play(stream, (q) => ({ transform: `translateY(${(q.lead * 101).toFixed(2)}%) scaleX(${q.thin.toFixed(3)})` })); play(mound, (q) => ({ transform: `translate(${px(q.at[0])}, ${px(-q.at[1])}) scaleY(${q.mound ? q.thin.toFixed(3) : 0.05})` }));
    play(pour, (q) => ({ transform: `translate(${px(q.lip[0] - 1)}, ${px(-q.lip[1] - 2)}) scaleX(${Math.max(0.01, Math.min(1, q.out * 36)).toFixed(3)})` })); play(pool, (q) => ({ transform: `translateX(${((q.pool - 1) * 96).toFixed(2)}%) scaleY(${q.dry.toFixed(3)})`, opacity: q.pool > 0 && q.dry > 0 ? 1 : 0.01 }));
    drops.forEach((el, i) => play(el, (q) => ({ transform: `translate(${px(q.drops[i].x)}, ${px(-q.drops[i].y)})`, opacity: q.drops[i].on || 0.01 })));
  }
  return { box, lean, all };
}

// ───────────────────────── when it's up ─────────────────────────
// lean: 1, the milk in it leans to wherever the mouse is, and -1, away from it. least: how long it's there at least. stands: the same glass is in the place, and so it waits until it's upright and has got something in it.
// These two nights are the only ones where it can take longer than it has to, and never more than three or four seconds.
const WHERE = { bend: { lean: 1 }, milk: { lean: 1, stands: true }, late: { lean: 1 }, doors: { lean: -1, least: 2800, stands: true } };
let mouse = null; if (typeof window !== 'undefined') window.addEventListener('pointermove', (e) => { mouse = [e.clientX, e.clientY]; load.now?.aim(); }, { passive: true });
export const load = { now: null, full: null, wait: () => !!load.now?.hold() };

function up(where, o) {
  const { box, lean, all } = draw(); const el = h('div.kg', { role: 'status', 'aria-label': 'Loading' }, box); const at = () => Number(all[0].currentTime) || 0; let gone = false;
  // It takes a moment before it shows, so that a place that's there at once doesn't blink.
  box.animate([{ opacity: 0.001 }, { opacity: 0.001, offset: 0.45 }, { opacity: 1 }], { duration: 480, fill: 'both' }); // without a delay: the browser only goes on by itself with what's already running
  const L = {
    el, get full() { return frameAt(at()).a; }, stands: !!o.stands,
    hold() { if (gone) return false; const q = frameAt(at()); return at() - SOON < (o.least || 0) || (!!o.stands && (at() < 1200 || Math.abs(q.th) > 0.5 || q.a < 0.2 || q.lead > -1 && q.lead < 0)); },
    aim() { if (gone || !o.lean || !mouse || still()) return; const r = box.getBoundingClientRect(); const [dx, dy] = [mouse[0] - r.left - FOOT[0] - OUT[0], mouse[1] - r.bottom + 40]; const near = 1 - clamp(Math.hypot(dx, dy) / 1300, 0, 1); lean.style.transform = `rotate(${(-o.lean * clamp(dx / 130, -1, 1) * (7 + 13 * near)).toFixed(1)}deg)`; },
    done(fade = 260) { if (gone) return; load.full = L.full; gone = true; if (load.now === L) load.now = null; if (!fade) { el.remove(); return; } for (const a of all) a.pause(); const f = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: fade, fill: 'forwards' }); f.onfinish = () => el.remove(); setTimeout(() => el.remove(), fade + 400); },
  };
  where.append(el); load.now?.done(0); load.now = L; L.aim(); return L;
}
export function loading(io, name) {
  load.full = null; const to = io.stage?.parentElement; if (!to || !io.stage.animate) return { shown: Promise.resolve(), done() {} };
  const L = up(to, WHERE[name] || {}); const r = io.stage.getBoundingClientRect(); const p = to.getBoundingClientRect(); Object.assign(L.el.style, { left: `${r.left - p.left - to.clientLeft}px`, top: `${r.top - p.top - to.clientTop}px`, width: `${r.width}px`, height: `${r.height}px` });
  // Two frames, and it's on the screen. Nothing's drawn while the tab's hidden, and then it doesn't matter either.
  L.shown = new Promise((ok) => { const t = setTimeout(ok, 400); requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); ok(); }, 30))); });
  // Whatever's on the stage by now, if it isn't one of the 3D places, there's nothing to wait for.
  L.shown.then(() => { const look = setInterval(() => { if (!L.el.isConnected) clearInterval(look); else if (io.stage.firstElementChild && !io.stage.querySelector('.k3w')) { clearInterval(look); L.done(0); } }, 400); }); return L;
}

// ───────────────────────── and in the place itself ─────────────────────────
// A tumbler, 16 centimeters high. It's lines and white in the picture, so it's an edge, a foot and white in here.
export function standing(G, full = FULL) {
  const m = new Mesh(); const [R, H, N] = [0.052, 0.16, 18]; const foot = 0.011; const top = foot + (H - foot) * clamp(full, 0.05, 1); const P = (r, y, i) => [Math.cos(i / N * 2 * Math.PI) * r, y, Math.sin(i / N * 2 * Math.PI) * r];
  const band = (mat, r, y0, y1, sh) => { for (let i = 0; i < N; i++) m.quad(mat, P(r, y0, i + 1), P(r, y0, i), P(r, y1, i), P(r, y1, i + 1), { sh }); }; const disc = (mat, r, y, sh) => { for (let i = 0; i < N; i++) m.tri(mat, [0, y, 0], P(r, y, i + 1), P(r, y, i), [0, 0], [1, 0], [1, 1], sh); };
  // It's got a bit of light of its own, or she'd never see it in the dark.
  band('glow', R * 0.93, foot, top, 0.62); disc('glow', R * 0.93, top, 0.8); band('glow', R, 0, foot, 0.2); disc('glow', R, foot, 0.2); band('glow', R, H - 0.006, H, 0.6);
  for (let i = 0; i < N; i++) m.quad('glow', P(R * 0.94, H, i + 1), P(R * 0.94, H, i), P(R, H, i), P(R, H, i + 1), { sh: 0.6 }); for (const i of [2, 8, 14]) m.quad('glow', P(R, foot, i + 0.3), P(R, foot, i), P(R, H, i), P(R, H, i + 0.3), { sh: 0.42 });
  return G.mesh(m);
}
