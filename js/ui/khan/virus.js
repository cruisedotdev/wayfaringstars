// What the game looks like when something gets into it. One dot goes the wrong color. It smears into the ones next
// to it, and they go wrong as well, and it spreads until it's had the entire screen. There aren't any shapes in it:
// every dot catches it from another dot, and carries that dot's color and that dot's bit of the picture with it.
//
//   const v = virus(host, { at: [0.5, 0.45] })
//   v.first(secs)                  the first dot, and what it does while the game's hung. Nobody has to wait for it
//   await v.spread(waves, { source, begin, hold })    all of it, from there. It ends on black, if hold is over 0
//   v.stop()                       gone
//     waves: [{ at, secs, into, d, zoom }]   at: when it starts (s). secs: how long it takes to get everywhere
//       into   what it leaves behind: 'new' the picture on `source` as it is at that moment · 'black' ·
//              'page' whatever was there before (it only goes over it, and leaves a few dots)
//       most   how much of the screen it gets to, if that isn't all of it (0 to 1)     zoom  nearer, for a drawing
//     begin(wave, i): called as each one starts, right before the picture's taken
//
// It only ever goes over a part of the screen once in a wave, and there's more than a third of a second between two
// of them, so it never flashes. Nothing on the page is moved: it's all drawn on a canvas over it.
import { h, sleep } from '../dom.js';

const LEAST = 0.36; const MOST = 700000;
// The colors that it comes in, and there's no red in it. It's nearly all one of them, and now and then it changes.
const STRAINS = [[255, 50, 225], [40, 255, 110], [40, 205, 255], [255, 50, 225], [40, 255, 110], [225, 255, 240]];
const TICK = 1000 / 30; const RING = 48; // when a dot's done with, to the thirtieth of a second
const any = (a, b) => a + Math.random() * (b - a);

export function virus(host, { at = [0.5, 0.45] } = {}) {
  const el = h('canvas.kc', { 'aria-hidden': 'true' }); host.append(el);
  const box = host.getBoundingClientRect(); const dot = box.width * box.height / 4 > MOST ? 3 : 2; // a dot's two pixels, like the rest of the game's pictures
  const W = el.width = Math.max(8, Math.ceil(box.width / dot)); const H = el.height = Math.max(8, Math.ceil(box.height / dot)); const N = W * H;
  const g = el.getContext('2d'); const img = g.createImageData(W, H); const out = new Uint32Array(img.data.buffer);
  const had = new Uint8Array(N); const from = new Int32Array(N); const kind = new Uint8Array(N); const lit = new Uint8Array(N); // which wave's got it, whose dot it's showing, its strain, and how bright
  let tough = null; let now = 0; let n = 0; let raf = 0; let clock = 0; let alive = true; const live = [];
  // Some parts of the screen hold out for longer, so it goes around them.
  const holdOut = () => {
    if (tough) return; tough = new Uint8Array(N); const s = [any(0, 99), any(0, 99)]; const cell = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7 + s[0]) * 43758.5453; return v - Math.floor(v); };
    const grid = (k) => { const gw = Math.ceil(W / k) + 2; const gh = Math.ceil(H / k) + 2; const t = new Float32Array(gw * gh); for (let i = 0; i < t.length; i++) t[i] = cell(i % gw, Math.floor(i / gw) + k); return (x, y) => { const X = x / k; const Y = y / k; const a = Math.floor(X); const b = Math.floor(Y); const u = X - a; const v = Y - b; const i = b * gw + a; return (t[i] * (1 - u) + t[i + 1] * u) * (1 - v) + (t[i + gw] * (1 - u) + t[i + gw + 1] * u) * v; }; };
    const big = grid(46); const small = grid(9); for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) tough[i] = Math.min(255, 255 * Math.max(0, big(x, y) * 0.62 + small(x * 0.5, y) * 0.5 - 0.12));
  };
  // The picture as it is right now, cut to the shape of the screen.
  const grab = (source, zoom = 1) => {
    const c = h('canvas'); c.width = W; c.height = H; const q = c.getContext('2d', { willReadFrequently: true }); q.imageSmoothingEnabled = false; q.fillStyle = '#000'; q.fillRect(0, 0, W, H);
    const k = Math.max(W / source.width, H / source.height) * zoom; q.drawImage(source, (W - source.width * k) / 2, (H - source.height * k) / 2, source.width * k, source.height * k);
    return new Uint32Array(q.getImageData(0, 0, W, H).data.buffer);
  };
  // What a dot looks like when it's just caught it: the brightness of the dot that it came from, in the wrong color.
  const show = (w, i) => {
    const p = w.pic ? w.pic[from[i]] : 0; const a = w.pic ? Math.max(p & 255, (p >> 8) & 255, (p >> 16) & 255) : 0; const l = Math.max(a * 0.95, lit[i]) / 255; const c = STRAINS[kind[i]];
    out[i] = 0xff000000 | (c[2] * l) << 16 | (c[1] * l) << 8 | c[0] * l;
  };
  const wave = (w) => { n += 1; const o = { ...w, id: n, pic: w.pic || null, front: [], count: 0, due: Array.from({ length: RING }, () => []), tick: 0, t0: now, total: Math.floor(N * (w.most ?? 1)) }; live.push(o); return o; };
  const take = (w, i, p) => {
    if (had[i] === w.id) return; had[i] = w.id; w.count += 1; const r = Math.random();
    // It brings along what it was showing, mostly. That's the smear.
    if (p < 0) { from[i] = i; kind[i] = Math.floor(r * STRAINS.length); lit[i] = 255; } else { from[i] = r < 0.9 ? from[p] : i; kind[i] = r > 0.9965 ? Math.floor(Math.random() * STRAINS.length) : kind[p]; lit[i] = Math.max(10, Math.min(255, lit[p] + (Math.random() - 0.56) * 66)); }
    show(w, i); w.front.push(i);
    if (w.into) { const wait = w.into === 'page' ? 3 + Math.random() * Math.random() * 24 : w.into === 'black' ? 1 + Math.random() * Math.random() * 9 : 2 + Math.random() * Math.random() * 16; w.due[(w.tick + 1 + Math.floor(wait)) % RING].push(i); }
  };
  // One dot tries the ones around it. Sideways is easier than up and down, and now and then it runs.
  const go = (w) => {
    const { front } = w; const k = Math.floor(Math.random() * front.length); const i = front[k]; const x = i % W; const y = (i - x) / W; const r = Math.random();
    if (r * 255 < tough[i] * 0.86) return;
    if (r > 0.98) { const s = Math.random() < 0.5 ? -1 : 1; let j = i; for (let l = Math.floor(4 + 110 * Math.random() ** 3), q = x + s; l > 0 && q >= 0 && q < W; l--, q += s) { take(w, j + s, j); j += s; } return; }
    if (r > 0.973) { let j = i; for (let l = Math.floor(2 + 34 * Math.random() ** 2), q = y + 1; l > 0 && q < H; l--, q++) { take(w, j + W, j); j += W; } return; }
    // A long way off, all of a sudden, once there's enough of it.
    if (r > 0.9722 && w.count > 500) { const q = Math.sqrt(w.count) * 0.9; const a = Math.round(x + any(-q, q)); const b = Math.round(y + any(-q, q) * 0.7); if (a >= 0 && b >= 0 && a < W && b < H) take(w, b * W + a, i); return; }
    let open = 0;
    if (x > 0 && had[i - 1] !== w.id) { if (Math.random() < 0.8) take(w, i - 1, i); else open = 1; } if (x < W - 1 && had[i + 1] !== w.id) { if (Math.random() < 0.8) take(w, i + 1, i); else open = 1; }
    if (y > 0 && had[i - W] !== w.id) { if (Math.random() < 0.34) take(w, i - W, i); else open = 1; } if (y < H - 1 && had[i + W] !== w.id) { if (Math.random() < 0.42) take(w, i + W, i); else open = 1; }
    if (!open) { front[k] = front[front.length - 1]; front.pop(); }
  };
  const settle = (w, i) => { if (had[i] !== w.id && had[i] > w.id) return; if (w.into === 'black') { out[i] = 0xff000000; return; } if (Math.random() < 0.012) return; out[i] = w.into === 'new' && w.pic ? w.pic[i] : w.under ? w.under[i] : 0; };
  const step = (dt) => {
    now += dt;
    for (const w of live) {
      const t = now - w.t0; const k = Math.min(1, t / w.secs);
      const want = w.dots ? Math.min(w.dots, k <= w.wait ? 1 : Math.exp(Math.log(w.dots) * (k - w.wait) / (1 - w.wait))) : k >= 1 ? w.total : w.total * (Math.exp(w.sharp * k) - 1) / (Math.exp(w.sharp) - 1);
      for (let tries = 0; w.count < want && w.front.length && tries < N * 3; tries++) go(w);
      if (k >= 1 && w.total === N && !w.dots && w.count < N) for (let i = 0; i < N; i++) if (had[i] !== w.id) take(w, i, i ? i - 1 : i);
      for (const to = Math.floor(t * 1000 / TICK); w.tick < to; w.tick++) { const l = w.due[w.tick % RING]; for (const i of l) settle(w, i); l.length = 0; }
    }
    g.putImageData(img, 0, 0);
  };
  const loop = () => { cancelAnimationFrame(raf); clearInterval(clock); let last = performance.now(); const f = () => { if (!alive) return; if (!el.isConnected) { alive = false; clearInterval(clock); return; } const t = performance.now(); step(Math.min(0.12, (t - last) / 1000)); last = t; }; const r = () => { f(); if (alive) raf = requestAnimationFrame(r); }; raf = requestAnimationFrame(r); clock = setInterval(() => { if (performance.now() - last > 300) f(); }, 150); };
  const start = Math.floor(at[1] * H) * W + Math.floor(at[0] * W); let first = null;
  return {
    el, get count() { return live.reduce((a, w) => Math.max(a, w.count), 0); }, get size() { return N; },
    first(secs = 1.5, dots = 420) { holdOut(); first = wave({ secs, dots, wait: 0.3, into: null }); take(first, start, -1); loop(); },
    async spread(waves, { source = null, begin = null, hold = 1.1 } = {}) {
      holdOut(); if (!first) loop(); const zero = now; let under = null; let prev = -9; let end = 0;
      for (const [i, w] of waves.entries()) {
        const t = Math.max(w.at || 0, prev + LEAST); prev = t; end = Math.max(end, t + w.secs); await sleep(Math.max(0, (t - (now - zero)) * 1000)); if (!alive || !el.isConnected) return;
        begin?.(w, i); const pic = source && w.into !== 'black' ? grab(source, w.zoom) : null; const o = wave({ into: 'new', sharp: 4.2, ...w, pic: pic || under, under: w.into === 'page' ? under : null }); if (pic) under = pic;
        // Out of wherever it already is.
        const old = live[live.length - 2]; const seeds = i === 0 && first ? first.front : null; if (seeds) { for (const j of seeds) take(o, j, j); } else { take(o, start, -1); if (old) for (let k = 0; k < 5; k++) take(o, Math.floor(Math.random() * N), -1); }
        if (first && i === 0) live.splice(live.indexOf(first), 1);
      }
      await sleep(Math.max(0, (end - (now - zero)) * 1000) + 120); if (!alive || !el.isConnected) return;
      if (hold) { alive = false; cancelAnimationFrame(raf); clearInterval(clock); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); await sleep(hold * 1000); }
      this.stop();
    },
    stop() { alive = false; cancelAnimationFrame(raf); clearInterval(clock); el.remove(); },
  };
}

// ───────────────────────── the scares ─────────────────────────
// They go with the sound (snd.js, assets/horror/scream.mp3): each wave starts where the voice comes back.
// `d` is how far away she is, for the 3D (walk.js, run.js). `zoom` is the same thing for a drawing.
export const CHURCH = [
  { at: 0, secs: 0.72, d: 1.55, zoom: 1.4 },
  { at: 0.82, secs: 0.8, d: 1.05, zoom: 2.1 },
  { at: 1.84, secs: 0.55, d: 0.7, zoom: 3.4 },
  { at: 2.5, secs: 0.86, into: 'black' },
];
export const TRACK = [
  { at: 0, secs: 0.5, d: 1.5, zoom: 1.7 },
  { at: 0.58, secs: 0.42, d: 0.86, zoom: 3 },
  { at: 1.06, secs: 0.5, into: 'black' },
];
