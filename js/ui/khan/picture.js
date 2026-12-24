// The pictures of the horror's village: small, black and white, and slow to come up. Each scene is a
// brightness for every point; an ordered dither turns it into dots. photo() is the same thing for a picture she
// took herself (walk.js), which arrives as a list of brightnesses.
import { h } from '../dom.js';

export const W = 176; export const H = 132;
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
  pump(x, y) {
    let v = ground(x, y);
    // Footprints, all of them pointing at it.
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * Math.PI * 2 + rnd(i, 1) * 0.2; const r = 30 + rnd(i, 2) * 60;
      if (disc(x, y, 88 + Math.cos(a) * r, 98 + Math.sin(a) * r * 0.4, 2.4, 1.4) < 1) v -= 0.42;
    }
    if (disc(x, y, 88, 98, 17, 6) < 1) v = 0.88;                                    // ice
    // The pump: a dark iron post with the snow light down one side of it, or it's lost against the sky.
    if (Math.abs(x - 88) < 6 && y > 40 && y < 99) v = x < 84 ? 0.9 : 0.06;
    if (Math.abs(x - 88) < 9 && y > 35 && y < 42) v = y < 37 ? 0.95 : 0.3;           // its cap, with snow on
    const spout = 56 + (x - 88) * 0.1;
    if (x >= 94 && x < 114 && Math.abs(y - spout) < 3.4) v = y < spout - 1.4 ? 0.9 : 0.2;
    if (x > 108 && x < 115 && y > 59 && y < 60 + 26 * (1 - Math.abs(x - 111.5) / 4)) v = 0.96; // the ice off it
    const arm = 39 + (82 - x) * 0.72;
    if (x > 52 && x <= 82 && Math.abs(y - arm) < 2.2) v = y < arm ? 0.85 : 0.35;      // its handle
    const pail = (cx, cy, w, t) => {
      if (Math.abs(x - cx) < w - (y - cy) * 0.22 && y > cy && y < cy + t) v = 0.08;
      if (disc(x, y, cx, cy, w + 1, w * 0.34 + 1) < 1) v = 0.95;
      if (disc(x, y, cx, cy, w - 0.6, w * 0.34 - 0.4) < 1) v = 0.02;
    };
    pail(114, 100, 7, 10); pail(62, 104, 7, 10); pail(136, 110, 6, 4); pail(40, 97, 6, 8); pail(92, 115, 6, 4); pail(150, 98, 5, 7);
    return v;
  },
  house(x, y) {
    let v = ground(x, y, 80);
    const roof = y < 58 && y > 30 && Math.abs(x - 88) < 8 + (y - 30) * 1.9;
    const wall = y >= 58 && y < 98 && Math.abs(x - 88) < 52;
    if (roof) v = 0.42 + (rnd(x >> 1, y >> 1, 7) - 0.5) * 0.14;
    if (wall) v = 0.17 + (y % 7 < 1 ? -0.1 : 0) + (rnd(x >> 3, Math.floor(y / 7), 7) - 0.5) * 0.08;
    if (Math.abs(x - 108) < 17 && y > 64 && y < 88) v = 0.97;   // the window, with a lamp on behind it
    if (Math.abs(x - 108) < 1 && y > 64 && y < 88) v = 0.1;
    if (Math.abs(x - 108) < 14 && y > 83 && y < 86) v = 0.2;    // a table
    if (disc(x, y, 114, 83, 5.5, 4.5) < 1 && y < 83) v = 0.3;    // a bowl, upside down
    if (Math.abs(x - 64) < 9 && y > 62 && y < 99) v = 0.05;     // the door
    if (Math.abs(x - 108) < 17 + (y - 98) * 0.9 && y >= 99) v += 0.25;
    return v;
  },
  // The back of it.
  church(x, y) {
    let v = ground(x, y, 100);
    const wall = x > 22 && x < 154 && y > 18 && y < 104;
    if (wall) v = 0.24 + (y % 9 < 1 ? -0.16 : 0) + (rnd(x >> 3, Math.floor(y / 9), 2) - 0.5) * 0.12;
    if (y > 2 && y <= 18 && Math.abs(x - 88) < 66 + (y - 18) * 3) v = 0.14;
    if (Math.abs(x - 88) < 27 && y > 34 && y < 78) v = 0.55;
    if (Math.abs(x - 88) < 24 && y > 37 && y < 75) v = 0.0;
    // Something in the window, further in than it should be.
    if (disc(x, y, 86, 59, 5.5, 7) < 1) v = 0.13;
    if (y > 64 && y < 75 && Math.abs(x - 86) < 6 + (y - 64) * 0.5) v = 0.1;
    if (disc(x, y, 97, 47, 2.6) < 1) v = 0.9;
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

const LABELS = { pump: 'A picture of a water pump in the snow, with footprints and buckets all around it.', house: 'A picture of a house with a lamp on in the window.', church: 'A picture of a church window, from outside.', close: 'A woman, very close.', snow: 'A picture of snow.' };

// → { el, develop(from, to, ms) → Promise, full() }
export function picture(id, cls = '') { const f = SCENES[id] || SCENES.snow; return make(f, LABELS[id] || 'A picture.', cls); }
// lum: W × H brightnesses, 0 to 1, a row at a time from the top.
export function photo(lum, label = 'A picture.', cls = '') { return make((x, y) => lum[y * W + x], label, cls); }

function make(f, label, cls) {
  const c = h(`canvas.kh-pic${cls ? '.' + cls : ''}`, { role: 'img', 'aria-label': label });
  c.width = W; c.height = H;
  const g = c.getContext('2d');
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
