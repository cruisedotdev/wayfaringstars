// Khan's head, when it isn't the player who's moving it (docs/khan/HORROR10.md). Every 3D place has it, by way of view.js controls().
//
// Once the mouse has been let go of, and it goes up toward the top right corner, where MENU and saving are, she starts to
// jitter, and when it gets there she shakes her head no. It has to look like there's somebody else with a hand on a mouse, so
// it's made the way that a hand makes it: a few separate pushes, each one fast in the middle and slow at both ends, none of
// them the same size, that arrive a little too far over and get put right afterward. And it only ever moves by whole counts.
//
// Nothing's stopped by it. The menu opens, and everything in it works. It isn't there with less motion.
//
//   refusing(V, cam, C)          adds itself to V.first
//   shake(cam, o) → (dt) => bool one shake of the head, to call every frame until it says that it's over
import { modalOpen } from '../dom.js';
import { still } from './shimmer.js';

const DEG = Math.PI / 180; const COUNT = 0.0022; // what one count of a mouse does in view.js
const rnd = (a, b) => a + Math.random() * (b - a); const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// How far along a push of the hand is: no speed at either end of it, and it's at its fastest a bit before the middle.
const push = (u) => { u = clamp(u, 0, 1) ** 0.88; return u * u * u * (10 - 15 * u + 6 * u * u); };

// A no: it goes one way and the other, three to five times, and gets smaller. firm: how much she means it.
function no(firm) {
  const l = []; let t = rnd(0.1, 0.24); let side = Math.random() < 0.5 ? -1 : 1; let at = 0; let size = rnd(5.5, 8) * firm; const n = 3 + Math.floor(Math.random() * 2.6);
  for (let i = 0; i < n; i++) { const to = side * size * rnd(0.86, 1.14); const far = Math.abs(to - at); const secs = 0.13 + far * 0.0082 * rnd(0.9, 1.12); l.push({ t, secs, from: at, to, dip: -rnd(0.15, 0.8) }); t += secs + (Math.random() < 0.3 ? rnd(0.02, 0.06) : 0); at = to; side = -side; size *= rnd(0.62, 0.86); }
  // Back to about where it was, and then a little bit more, since it never lands there the first time.
  const miss = rnd(-1.5, 1.5); l.push({ t, secs: rnd(0.2, 0.3), from: at, to: miss, dip: 0 }); t += rnd(0.34, 0.5); l.push({ t, secs: rnd(0.12, 0.2), from: miss, to: miss * rnd(0.1, 0.4), dip: 0 }); return l;
}
export function shake(cam, { firm = 1 } = {}) {
  const l = no(firm); const end = l[l.length - 1]; let t = 0; let [x, y] = [0, 0];
  return (dt) => {
    t += dt; let [yaw, pitch] = [0, 0]; for (const p of l) { if (t < p.t) break; const u = push((t - p.t) / p.secs); yaw = p.from + (p.to - p.from) * u; pitch = p.dip * Math.sin(Math.PI * clamp((t - p.t) / p.secs, 0, 1)); }
    const [a, b] = [Math.round(yaw * DEG / COUNT), Math.round(pitch * DEG / COUNT) + (t < end.t && Math.random() < 0.22 ? (Math.random() < 0.5 ? -1 : 1) : 0)]; cam.yaw += (a - x) * COUNT; cam.pitch = clamp(cam.pitch + (b - y) * COUNT, -1.25, 1.25); [x, y] = [a, b];
    if (t < end.t + end.secs) return true; cam.pitch -= y * COUNT; return false;
  };
}

export function refusing(V, cam, C) {
  let mouse = null; let now = null; let wait = 0; let times = 0; let nerve = 0; let twitch = 0; let off = [0, 0]; let inside = false;
  const on = (e) => { if (e.pointerType && e.pointerType !== 'mouse') return; mouse = document.pointerLockElement === V.cv ? null : { x: e.clientX / Math.max(1, innerWidth), y: e.clientY / Math.max(1, innerHeight), at: performance.now() }; }; const out = () => { mouse = null; };
  document.addEventListener('pointermove', on); document.documentElement.addEventListener('pointerleave', out); V.onEnd(() => { document.removeEventListener('pointermove', on); document.documentElement.removeEventListener('pointerleave', out); });
  V.first.push((dt) => {
    if (still() || !C.look || modalOpen()) return; if (document.pointerLockElement === V.cv) mouse = null;
    // How near it's got, and it's her hand that starts first: small wrong movements that don't go anywhere.
    const near = mouse && C.used ? clamp((mouse.x - 0.58) / 0.3, 0, 1) * clamp((0.4 - mouse.y) / 0.28, 0, 1) : 0; nerve += (near - nerve) * (1 - Math.exp(-dt * (near > nerve ? 7 : 2.4))); twitch -= dt;
    if (!now && nerve > 0.06 && twitch <= 0) { twitch = rnd(0.03, 0.15) / (0.35 + nerve); const a = Math.random() < 0.13 ? rnd(4, 11) : rnd(0, 3.4); const w = rnd(0, 6.283); const [x, y] = [Math.round(Math.cos(w) * a * nerve), Math.round(Math.sin(w) * a * nerve * 0.6)]; cam.yaw += (x - off[0]) * COUNT; cam.pitch += (y - off[1]) * COUNT; off = [x, y]; }
    else if (off[0] || off[1]) { if (nerve <= 0.06) { cam.yaw -= off[0] * COUNT; cam.pitch -= off[1] * COUNT; off = [0, 0]; } }
    const there = near > 0.62; if (there && !inside) wait = Math.min(wait, rnd(0.05, 0.35)); inside = there; wait -= dt;
    if (now) { if (!now(dt)) { now = null; times += 1; wait = rnd(1.4, 4.6) + times * 0.8; } } else if (there && wait <= 0) now = shake(cam, { firm: rnd(0.8, 1.15) * (1 + Math.min(times, 3) * 0.12) });
  });
}
