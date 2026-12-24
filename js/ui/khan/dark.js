// The black that comes in through the door on the last night (rooms.js), and takes all of the screen: the picture,
// the game's own window, and the page around it. It grows out of the doorway like something that's spilled, and
// it never goes back. When there's nothing left, the page itself is black, and only what's said is still on it.
//
//   swallow(from, { secs, each })   from: { x0, y0, x1, y1 } on the page. each(k): 0 to 1 as it goes. → Promise
//   letGo()                         the page comes back
import { h, modalOpen } from '../dom.js';
import { still } from './shimmer.js';

const DOT = 3; const N = 900;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5);
const hash = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
const noise = (x, y) => { const xi = Math.floor(x); const yi = Math.floor(y); const f = (t) => t * t * (3 - 2 * t); const u = f(x - xi); const v = f(y - yi); const a = hash(xi, yi); const b = hash(xi + 1, yi); const c = hash(xi, yi + 1); const d = hash(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v - 0.5; };

export function swallow(from, { secs = 13, each = null } = {}) {
  letGo();
  const el = h('canvas.kd', { 'aria-hidden': 'true' }); const W = el.width = Math.ceil(innerWidth / DOT); const H = el.height = Math.ceil(innerHeight / DOT);
  const g = el.getContext('2d'); const [x0, y0, x1, y1] = [from.x0, from.y0, from.x1, from.y1].map((v) => v / DOT);
  // When it gets to each dot. Further away is later, and it reaches out in some directions before others.
  const far = Math.hypot(Math.max(x0, W - x1), Math.max(y0, H - y1)) || 1; const when = new Float32Array(W * H); let lo = 1e9; let hi = -1e9;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = Math.max(x0 - x, 0, x - x1); const dy = Math.max(y0 - y, 0, y - y1); const d = Math.hypot(dx, dy) / far;
    const v = d === 0 ? -0.05 : d + Math.min(1, d * 7) * (0.3 * noise(x / 62, y / 62) + 0.12 * noise(x / 19 + 40, y / 19) + 0.05 * noise(x / 6, y / 6 + 90)) + 0.03 * BAYER[(y & 3) * 4 + (x & 3)];
    when[y * W + x] = v; if (v < lo) lo = v; if (v > hi) hi = v;
  }
  const heads = new Int32Array(N + 1).fill(-1); const next = new Int32Array(W * H); // the dots that go at each moment
  for (let i = 0; i < W * H; i++) { const b = Math.max(0, Math.min(N, Math.floor((when[i] - lo) / (hi - lo) * N))); next[i] = heads[b]; heads[b] = i; }
  const img = g.createImageData(W, H); let at = 0; const calm = still(); if (calm) { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); el.style.opacity = '0'; }
  document.body.append(el);
  return new Promise((resolve) => {
    let t = 0; let last = performance.now(); let raf = 0; let iv = 0;
    const end = () => { cancelAnimationFrame(raf); clearInterval(iv); if (el.isConnected) { document.body.classList.add('kd-black'); el.remove(); } resolve(); };
    const step = () => {
      const now = performance.now(); const dt = Math.min(0.25, (now - last) / 1000); last = now;
      if (!el.isConnected) { end(); return; }
      // A window that they've opened over the game stays readable.
      const wait = document.hidden || modalOpen(); el.hidden = modalOpen(); if (wait) return;
      t += dt; const k = Math.min(1, t / secs); const p = k ** 1.25; each?.(k);
      if (calm) el.style.opacity = String(p); else { const to = Math.floor(p * N); if (to >= at) { for (; at <= to; at++) for (let i = heads[at]; i >= 0; i = next[i]) img.data[i * 4 + 3] = 255; g.putImageData(img, 0, 0); } }
      if (k >= 1) end();
    };
    const loop = () => { step(); if (t < secs && el.isConnected) raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop); iv = setInterval(() => { if (performance.now() - last > 400) step(); }, 250);
  });
}
let back = 0;
export function letGo() {
  const { classList } = document.body; document.querySelectorAll('.kd').forEach((x) => x.remove()); if (!classList.contains('kd-black')) return;
  classList.add('kd-back'); classList.remove('kd-black'); clearTimeout(back); back = setTimeout(() => classList.remove('kd-back'), 3200);
}
// Where a box in one of the 3D places is on the page: { x0, y0, x1, y1 }, from its corners.
export function onPage(cam, cv, points) {
  const r = cv.getBoundingClientRect(); const f = 1 / Math.tan(cam.fov / 2); const [sy, cy, sp, cp] = [Math.sin(cam.yaw), Math.cos(cam.yaw), Math.sin(cam.pitch), Math.cos(cam.pitch)]; const out = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 };
  for (const [x, y, z] of points) { const [dx, dy, dz] = [x - cam.x, y - cam.y, z - cam.z]; const ahead = dx * sy - dz * cy; const w = Math.max(0.05, ahead * cp + dy * sp); const px = r.left + r.width / 2 + (dx * cy + dz * sy) / w * f * r.height / 2; const py = r.top + r.height / 2 - (dy * cp - ahead * sp) / w * f * r.height / 2; out.x0 = Math.min(out.x0, px); out.x1 = Math.max(out.x1, px); out.y0 = Math.min(out.y0, py); out.y1 = Math.max(out.y1, py); }
  return out;
}
