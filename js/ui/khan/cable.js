// A screen whose cable is half out of its socket. Some of the picture arrives and the rest doesn't, so parts of
// the page stay stuck on what was there before. Rows hold their last dot all the way to the edge, blocks land in
// the wrong place, and there are dots in colors that the game never uses. Nothing on the page is moved: it's
// all drawn on a canvas over it.
//
//   breakUp(host, steps, { source, begin })   plays the steps one after the other, → Promise. It ends on black.
//   step: { secs, got, below, noise, spark, cast, zoom, mute }
//     got     how much of the screen gets the new picture, from the top (0 to 1)
//     below   what's in the rest of it: 'page' (stuck), 'lost' (black), 'held', 'wrong'
//     noise   how much of it is damaged (0 to 1)     spark   how many loose dots (0 to 1)
//     cast    one of its three colors is missing in a part of it, and some rows have the wrong color altogether
//     zoom    nearer, for a drawing
//   source: the canvas that the new picture is on, or none: then it's only the page that breaks
//   begin(step, i): called as each one starts
//
// A step is a third of a second at least, or it would flash too fast.
import { h, sleep } from '../dom.js';

const LEAST = 0.34; const DOT = 2; // a dot's two pixels, like the rest of the game's pictures
const COLORS = ['#ffffff', '#39ff6a', '#ff3df0', '#35e0ff', '#000000'];
const CAST = ['#6dff8e', '#ff7bea', '#7fd8ff']; const WRONG = ['#0a7a2c', '#7a1070', '#0b5f78', '#4a4a4a'];
const any = (a, b) => a + Math.random() * (b - a);
const pick = (l) => l[Math.floor(Math.random() * l.length)];

export function cable(host, source = null) {
  const el = h('canvas.kc', { 'aria-hidden': 'true' }); host.append(el);
  const box = host.getBoundingClientRect(); const W = el.width = Math.max(8, Math.ceil(box.width / DOT)); const H = el.height = Math.max(8, Math.ceil(box.height / DOT));
  const g = el.getContext('2d'); g.imageSmoothingEnabled = false;
  let rows = []; let cast = null; let bands = []; let busy = []; let step = {}; let dots = []; let dotsAt = -1e9;
  const from = (x, y) => { const z = step.zoom || 1; const w = source.width / z; const hh = source.height / z; return [(source.width - w) / 2 + x / W * w, (source.height - hh) / 2 + y / H * hh, w / W, hh / H]; };
  // A piece of the picture, from anywhere to anywhere.
  const blit = (sx, sy, w, hh, x, y, w2 = w, h2 = hh) => { const [a, b, kx, ky] = from(sx, sy); g.drawImage(source, a, b, Math.max(0.5, w * kx), Math.max(0.5, hh * ky), x, y, w2, h2); };
  const set = (s) => {
    step = s; rows = [];
    // It comes in packets: mostly a few rows each, and now and then a lot of them.
    for (let y = 0; y < H;) {
      const t = Math.min(H - y, Math.ceil(Math.random() < 0.2 ? any(18, 60) : any(2, 14))); const edge = s.got + any(-0.03, 0.03);
      let kind = (y + t / 2) / H < edge ? 'got' : s.below || 'page'; if (Math.random() < (s.noise || 0)) kind = pick(source ? ['held', 'held', 'wrong', 'lost', 'twice'] : ['held', 'lost']);
      const row = { y, t, kind, cut: any(0.04, 0.8) * W, at: any(0, H - t), seed: [] };
      if (kind === 'wrong') for (let x = 0; x < W;) { const w = Math.ceil(any(10, 70)); row.seed.push([x, w, any(0, W - w), any(0, H - t)]); x += w; }
      if (kind === 'held' && !source) for (let i = 0; i < t; i++) row.seed.push(Math.floor(any(0, 1) ** 2 * 190));
      rows.push(row); y += t;
    }
    const a = any(0, 0.5) * H; cast = s.cast && source ? { y: a, t: any(0.25, 0.5) * H, c: pick(CAST) } : null;
    bands = Array.from({ length: s.cast ? 7 : s.spark > 0.4 ? 3 : 1 }, () => { const x = Math.random() < 0.5 ? 0 : any(0, 0.6) * W; return [x, Math.floor(any(0, H)), any(0.3, 1) * (W - x), Math.ceil(any(1, 9)), pick(WRONG)]; });
    busy = Array.from({ length: 9 }, () => Math.floor(any(0, H)));
  };
  const draw = (now) => {
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
    for (const r of rows) {
      const { y, t, cut } = r;
      if (r.kind === 'lost') { g.fillStyle = '#000'; g.fillRect(0, y, W, t); continue; }
      if (!source) { if (r.kind === 'held') r.seed.forEach((v, i) => { g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(cut, y + i, W - cut, 1); }); continue; }
      if (r.kind === 'got') blit(0, y, W, t, 0, y);
      else if (r.kind === 'held') { blit(0, y, cut, t, 0, y); blit(cut, y, 1, t, cut, y, W - cut, t); } else if (r.kind === 'twice') { blit(0, y, W / 2, t, 0, y); blit(0, y, W / 2, t, W / 2, y); } else if (r.kind === 'wrong') for (const [x, w, sx, sy] of r.seed) blit(sx, sy, w, t, x, y);
    }
    if (cast) { g.globalCompositeOperation = 'multiply'; g.fillStyle = cast.c; g.fillRect(0, cast.y, W, cast.t); g.globalCompositeOperation = 'source-over'; }
    if (source) { g.globalCompositeOperation = 'difference'; for (const [x, y, w, t, c] of bands) { g.fillStyle = c; g.fillRect(x, y, w, t); } g.globalCompositeOperation = 'source-over'; }
    // The loose dots come in rows, more than they come anywhere.
    if (now - dotsAt > 90) { dotsAt = now; dots = Array.from({ length: Math.round((step.spark || 0) * W * H / 380) }, () => [any(0, W), Math.floor(Math.random() < 0.6 ? pick(busy) + any(-2, 3) : any(0, H)), Math.random() < 0.02 ? any(20, 120) : any(1, 4), pick(COLORS)]); }
    for (const [x, y, w, c] of dots) { g.fillStyle = c; g.fillRect(x, y, w, 1); }
  };
  return { el, set, draw, black() { g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); }, stop() { el.remove(); } };
}

export async function breakUp(host, steps, { source = null, begin = null, hold = 1.1 } = {}) {
  const C = cable(host, source); const list = steps.map((s) => ({ ...s, secs: Math.max(LEAST, s.secs) }));
  try {
    for (const [i, s] of list.entries()) {
      begin?.(s, i); C.set(s); const t0 = performance.now();
      await new Promise((done) => {
        // A hidden tab doesn't get any frames, so there's a clock as well.
        let raf = 0; const cut = setTimeout(() => { cancelAnimationFrame(raf); done(); }, s.secs * 1000 + 60);
        const go = (now) => { if (now - t0 >= s.secs * 1000 || !C.el.isConnected) { clearTimeout(cut); done(); return; } C.draw(now); raf = requestAnimationFrame(go); };
        raf = requestAnimationFrame(go);
      });
      if (!C.el.isConnected) return;
    }
    if (hold) { C.black(); await sleep(hold * 1000); }
  } finally { C.stop(); }
}
// Where the sound goes with the picture: [from, seconds] for each step that's muted.
export function gaps(steps) { const out = []; let t = 0; for (const s of steps) { const l = Math.max(LEAST, s.secs); if (s.mute) out.push([t, l]); t += l; } return out; }

// ───────────────────────── the scares ─────────────────────────
// `d` is how far away she is, for the 3D (walk.js, run.js). `zoom` is the same thing for a drawing.
export const CHURCH = [
  { secs: 0.4, got: 0.52, below: 'page', noise: 0.14, spark: 0.35, d: 1.6, zoom: 1.3 },
  { secs: 0.38, got: 0.8, below: 'held', noise: 0.26, spark: 0.7, d: 1.05, zoom: 2 },
  { secs: 0.34, got: 0, below: 'lost', noise: 0.05, spark: 0.2, mute: true, d: 0.95, zoom: 2.6 },
  { secs: 0.46, got: 1, noise: 0.34, spark: 0.9, cast: true, d: 0.8, zoom: 3 },
  { secs: 0.42, got: 0.62, below: 'wrong', noise: 0.4, spark: 1, cast: true, d: 0.64, zoom: 4 },
];
export const TRACK = [
  { secs: 0.36, got: 0.56, below: 'page', noise: 0.18, spark: 0.5, d: 1.7, zoom: 1.6 },
  { secs: 0.46, got: 1, noise: 0.42, spark: 1, cast: true, d: 1.15, zoom: 3 },
];
