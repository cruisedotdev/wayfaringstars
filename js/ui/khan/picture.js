// The pictures of the horror's village: small, black and white, and slow to come up. Each scene is a
// brightness for every point; an ordered dither turns it into dots.
import { h } from '../dom.js';

const W = 176; const H = 132;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const rnd = (x, y, s = 1) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const disc = (x, y, cx, cy, rx, ry = rx) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
// The ground everywhere: snow, uneven, darker toward the back.
function ground(x, y, line = 74) {
  if (y < line) return 0.05 + rnd(x, y, 3) * 0.05 + (rnd(x >> 1, y >> 1, 9) > 0.985 ? 0.5 : 0);
  const d = (y - line) / (H - line);
  return 0.32 + d * 0.38 + (rnd(x >> 1, y >> 1, 5) - 0.5) * 0.16 + Math.sin(x * 0.09 + y * 0.21) * 0.05;
}

const SCENES = {
  snow: (x, y) => ground(x, y),
  well(x, y) {
    let v = ground(x, y);
    // Footprints, all of them pointing at it.
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * Math.PI * 2 + rnd(i, 1) * 0.2; const r = 34 + rnd(i, 2) * 58;
      if (disc(x, y, 88 + Math.cos(a) * r, 96 + Math.sin(a) * r * 0.42, 2.4, 1.4) < 1) v -= 0.4;
    }
    const ring = disc(x, y, 88, 90, 25, 10);
    if (x > 63 && x < 113 && y > 89 && y < 107 - Math.abs(x - 88) * 0.1) v = 0.3 + (rnd(x >> 2, y >> 2, 4) - 0.5) * 0.3;
    if (ring < 1) v = ring > 0.72 ? 0.8 : 0.0;
    // Two posts, a beam with ice hanging off it, and the rope going down at a slant.
    if ((Math.abs(x - 64) < 2.6 || Math.abs(x - 112) < 2.6) && y > 34 && y < 94) v = 0.62 + (rnd(x, y >> 2, 3) - 0.5) * 0.2;
    if (y > 32 && y < 38 && x > 56 && x < 120) v = 0.7;
    if (y >= 38 && y < 38 + rnd(x >> 1, 3, 8) * 9 && x > 60 && x < 116 && (x >> 1) % 3 === 0) v = 0.95;
    if (Math.abs(x - (80 + (y - 38) * 0.22)) < 0.9 && y > 37 && y < 91) v = 1;
    if (disc(x, y, 128, 104, 7, 3) < 1) v = 0;             // the bucket, on its side
    if (x > 121 && x < 136 && y > 104 && y < 113 - Math.abs(x - 128) * 0.25) v = 0.55;
    return v;
  },
  ger(x, y) {
    let v = ground(x, y, 80);
    const roof = y < 62 && y > 36 && Math.abs(x - 88) < 14 + (y - 36) * 1.55;
    const wall = y >= 62 && y < 98 && Math.abs(x - 88) < 56;
    if (roof || wall) v = 0.2 + (rnd(x >> 1, y >> 2, 7) - 0.5) * 0.12 + (Math.abs(y - 78) < 1 ? -0.12 : 0);
    if (Math.abs(x - 88) < 11 && y > 62 && y < 99) v = 0.96; // the door, with the lamp on behind it
    if (Math.abs(x - 88) < 9 && y > 84 && y < 88) v = 0.5;   // a table
    if (disc(x, y, 83, 83, 2.2, 1.6) < 1 || disc(x, y, 88, 83, 2.2, 1.6) < 1 || disc(x, y, 93, 83.4, 1.5, 1.2) < 1) v = 0.1;
    if (Math.abs(x - 88) < 11 + (y - 98) * 0.9 && y >= 99) v += 0.25;
    return v;
  },
  church(x, y) {
    let v = ground(x, y, 92);
    const wall = x > 34 && x < 142 && y > 20 && y < 96;
    if (wall) v = 0.24 + (y % 9 < 1 ? -0.16 : 0) + (rnd(x >> 3, Math.floor(y / 9), 2) - 0.5) * 0.12;
    if (y > 4 && y <= 20 && Math.abs(x - 88) < 54 + (y - 20) * 2.6) v = 0.14;
    if (Math.abs(x - 88) < 23 && y > 36 && y < 98) v = 0.5;
    if (Math.abs(x - 88) < 20 && y > 39 && y < 98) v = 0.0;
    if (Math.abs(x - 88) < 26 && y >= 98 && y < 103) v = 0.75;
    // Something in the doorway, further in than it should be.
    if (disc(x, y, 90, 62, 5.5, 7) < 1) v = 0.13;
    if (y > 67 && y < 97 && Math.abs(x - 90) < 5 + (y - 67) * 0.16) v = 0.1;
    if (disc(x, y, 97, 50, 2.6) < 1) v = 0.9;
    return v;
  },
  // Right up against the lens.
  close(x, y) {
    let v = rnd(x, y, 8) * 0.05;
    // Her hair, going up and to one side, on fire.
    const lean = (78 - y) * 0.34;
    const wide = 44 + Math.max(0, 60 - y) * 0.25 + Math.sin(y * 0.4 + x * 0.05) * 5 + (rnd(x >> 1, y >> 2, 4) - 0.5) * 18;
    if (y < 104 && Math.abs(x - 84 - lean * 0.6) < wide) v = 0.24 + rnd(x + (y >> 2), y >> 2, 4) * 0.72 * (1 - Math.max(0, y - 40) / 80);
    // A face, tipped forward, lit from the lamp's side.
    const fx = x - (y - 74) * 0.08;
    const head = disc(fx, y, 82, 76, 29, 40);
    if (head < 1) v = 0.24 + (fx - 53) * 0.0068 - head * 0.16 + (rnd(x >> 1, y >> 1, 3) - 0.5) * 0.14;
    if (disc(fx, y, 69, 71, 8.5, 5.5) < 1 || disc(fx, y, 94, 69, 8.5, 5.5) < 1) v = 0.0;
    if (disc(fx, y, 70.5, 71, 1.7) < 1 || disc(fx, y, 92.5, 69, 1.7) < 1) v = 1;
    if (y > 58 && y < 64 && (Math.abs(fx - 69 - (y - 61) * 1.6) < 8 || Math.abs(fx - 94 + (y - 60) * 1.6) < 8)) v = 0.06; // brows
    if (disc(fx, y, 81, 85, 5, 2.2) < 1) v = 0.05;
    // Her mouth, halfway through a word.
    if (disc(fx, y, 82, 101, 11.5, 7.5) < 1) v = 0;
    if (Math.abs(fx - 82) < 8 && y > 94.5 && y < 97.5) v = 0.9;
    if (y > 113 && Math.abs(x - 84) < 26 + (y - 113) * 2.6) v = 0.13;
    // The arm that's holding the lamp up.
    const arm = Math.abs((x - 128) - (y - 70) * -0.18);
    if (arm < 8.5 && y > 32) v = 0.34 + rnd(x, y >> 1, 6) * 0.3;
    const lamp = disc(x, y, 138, 22, 34);
    if (lamp < 1) v = Math.max(v, 1.02 - lamp * 0.85);
    return v;
  },
};

// → { el, develop(from, to, ms) → Promise, full() }
export function picture(id, cls = '') {
  const c = h(`canvas.kh-pic${cls ? '.' + cls : ''}`, { role: 'img', 'aria-label': { well: 'A picture of a well in the snow, with footprints all around it.', ger: 'A picture of a house with a lamp on.', church: 'A picture of a church doorway.', close: 'A woman, very close.', snow: 'A picture of snow.' }[id] || 'A picture.' });
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const f = SCENES[id] || SCENES.snow;
  const on = new Uint8Array(W * H); const when = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    on[i] = f(x, y) > BAYER[(y & 3) * 4 + (x & 3)] ? 1 : 0;
    // It comes up from the edges in, in blotches, and the middle's last.
    when[i] = 0.25 * rnd(x >> 3, y >> 3, 11) + 0.15 * rnd(x, y, 12) + 0.6 * (1 - smooth(0.05, 1, Math.min(1, disc(x, y, W / 2, H / 2, W * 0.55, H * 0.55))));
  }
  const img = g.createImageData(W, H);
  const paint = (p) => {
    for (let i = 0; i < W * H; i++) {
      const v = when[i] <= p ? (on[i] ? 226 : 8) : 22 + ((i * 7) % 5);
      img.data[i * 4] = v; img.data[i * 4 + 1] = v; img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  };
  paint(0);
  return {
    el: c,
    full: () => paint(1),
    develop: (from, to, ms) => new Promise((resolve) => {
      const t0 = performance.now();
      const step = () => {
        const k = Math.min(1, (performance.now() - t0) / ms);
        paint(from + (to - from) * k);
        if (k >= 1 || !c.isConnected) { resolve(); return; }
        setTimeout(step, 110);
      };
      step();
    }),
  };
}
