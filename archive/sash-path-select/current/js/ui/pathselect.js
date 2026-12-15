// Path select: a brass rail with a winner's sash hanging from it for each character (designs in
// content/sashes.js, painted by sash.js).
//
// The sashes weave in one after another when the screen opens, then hang: the cloth ripples a
// little, the fringe stirs, and the one under the cursor swings forward on its cord and settles
// while the others dim. Clicking one lifts it off its hook and carries it to the middle as the
// others whip off the screen; it spreads over the screen, weaving in as it widens, then rolls up
// from the bottom onto a roll that bounces when it lands, and the career outline types in under
// it. ✕ or Escape plays it all backwards. A click or key during the motion hurries it to the end.
// Calm mode and reduced motion skip the motion.
//
// Each sash in the rack is its own canvas; while one is opening or closing, one canvas over the
// whole stage draws everything instead.
import { h, clear, win, btn } from './dom.js';
import { codex } from './store.js';
import { sfx } from './sfx.js';
import { CARD, metrics, cellOf, palette, dimmed, layoutSash, paintSash, rnd, Fringe, drawFringe, drawLoop, drawRail, drawRolled, rollInfo, drawShadeCell, sashFont, plainSash, nameFontReady } from './sash.js';

// Room round each sash in its canvas, in cells: air at the sides for the fringe to swing into, the
// rail and the cord above, a little below.
const PADX = 1.6;
const TOPM = 2.6;
const BOTM = 1.4;
const RAIL_Y = 0.62;   // the rail's centre, in rows from the top of a card's canvas
const LIFT = 1.06;     // how much a lifted sash grows (it comes toward you)

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const easeOut = (t) => 1 - (1 - t) ** 3;

// The cloth breathes: rows shift by under a pixel in a slow wave running down the sash, more
// toward the bottom where it hangs free.
const ripple = (y, H, now) => 0.55 * (0.25 + 0.75 * (y / H)) * Math.sin((y / H) * Math.PI * 4.4 - now / 650);

export function pathSelect(app, { back, pickSlot }) {
  const stage = document.getElementById('stage');
  clear(stage);
  const C = app.content;
  const calm = () => app.settings.calm || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const dprOf = () => Math.min(2, window.devicePixelRatio || 1);
  const rail = h('canvas.rail', { 'aria-hidden': 'true' });
  const rack = h('div.rack', rail);
  const page = h('div.page.sash-page',
    h('div.sash-head', btn('← BACK', () => { cleanup(); back(); }, { cls: 'small' }), h('h2', 'CHOOSE A STAR'),
      h('p.lede', 'Each path follows one character from the Wayfaring Stars AU through her own story, with her own starting stats and endings. More paths are on the way.')),
    rack);
  stage.append(page);

  const cards = C.pathList.map((p, i) => {
    const full = C.paths[p.id] || p;
    const spec = C.sashes?.[p.id] || plainSash(full);
    const sealed = !!p.sealed;
    const cv = h('canvas.sashc', { 'aria-hidden': 'true' });
    const seen = sealed ? 0 : Object.keys(codex()[p.id] || {}).length;
    const P = palette(spec);
    const card = {
      i, cv, g: cv.getContext('2d'), spec, P, Pd: sealed ? dimmed(P) : P, S: null,   // laid out once the name face is in
      B: null, p, full, sealed, fr: new Fringe(),
      hx: 0, hv: 0, hz: 0, hzv: 0, lag: 0, lagv: 0, hot: false, arrive: null, loopCv: null, shadowCv: null, X: 0,
    };
    card.el = h(`div.sashcard${sealed ? '.sealed' : ''}`, {
      tabindex: 0, role: 'button', 'data-sfx': 'none', 'data-sfx-hover': 'rustle',
      'aria-label': `${full.name}, ${full.title}.${sealed ? ' Sealed.' : ''} Open the career outline.`,
      onclick: () => open(i),
      onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); open(i); } },
      onpointerenter: (e) => hover(card, true, e),
      onpointerleave: () => hover(card, false),
      onfocus: () => hover(card, true),
      onblur: () => hover(card, false),
    }, cv, h('div.scap', h('div.sn', full.name), h('div.st', full.title), h('div.se', sealed ? 'SEALED' : `Endings ${seen} / ${full.endings.length}`)));
    return card;
  });
  rack.append(...cards.map((c) => c.el));

  // ── fit: one cell size for every sash, as big as the space allows ──
  let fitted = false;
  function fit() {
    if (!page.isConnected || !cards[0]?.S) return;
    const M = metrics();
    const cs = getComputedStyle(rack);
    const n = cards.length;
    const availW = rack.clientWidth - 12 - (n - 1) * (parseFloat(cs.columnGap) || 0);
    const tall = TOPM + CARD.rows + BOTM;
    const wide = CARD.cols + 2 * PADX;
    // Each card gets a slot at least as wide as its sash and up to 190px when there's room, and
    // the captions are sized to it. They can wrap, so measure them and fit again.
    let lh = 16;
    for (let pass = 0; pass < 2; pass++) {
      const capH = Math.max(...cards.map((c) => c.el.querySelector('.scap').offsetHeight)) || 60;
      const availH = rack.clientHeight - (parseFloat(cs.paddingTop) || 0) - capH - 6;
      lh = clamp(Math.floor(Math.min(availH / tall, (availW / n / wide) * (M.ratio / M.adv))), 6, 16);
      const slot = Math.floor(Math.max(wide * cellOf(lh / M.ratio).cw, Math.min(availW / n, 190)));
      rack.style.setProperty('--slot', `${slot}px`);
    }
    const fs = lh / M.ratio;
    const { cw } = cellOf(fs);
    const d = dprOf();
    // The canvas reaches past its slot on both sides (into the gaps, without taking up room) so a
    // sash swinging on its cord isn't cut off at the edge.
    const X = Math.ceil(0.07 * tall * lh);
    for (const c of cards) {
      Object.assign(c, { fs, cw, lh, d, X, W: wide * cw + 2 * X, H: tall * lh });
      c.cv.style.width = `${c.W}px`;
      c.cv.style.height = `${c.H}px`;
      c.cv.style.margin = `0 ${-X}px`;
      c.cv.width = Math.round(c.W * d);
      c.cv.height = Math.round(c.H * d);
      c.B = paintSash(c.S, c.P, { fs, dpr: d });
      c.Bd = c.sealed ? paintSash(c.S, c.Pd, { fs, dpr: d }) : c.B;
      c.shadowCv = null;
      paintLoop(c);
    }
    // the rail, across all of them
    const a = cards[0];
    const z = cards[cards.length - 1];
    const x0 = a.el.offsetLeft + a.cv.offsetLeft + X + cw * (PADX - 1.4);
    const x1 = z.el.offsetLeft + z.cv.offsetLeft + z.W - X - cw * (PADX - 1.4);
    rail.style.left = `${x0}px`;
    rail.style.top = `${a.el.offsetTop + a.cv.offsetTop + RAIL_Y * lh - lh}px`;
    rail.style.width = `${x1 - x0}px`;
    rail.style.height = `${2 * lh}px`;
    rail.width = Math.round((x1 - x0) * d);
    rail.height = Math.round(2 * lh * d);
    const rg = rail.getContext('2d');
    rg.setTransform(d, 0, 0, d, 0, 0);
    drawRail(rg, { fs, x0: 0, x1: x1 - x0, y: lh });
    if (!fitted) {
      fitted = true;
      const now = performance.now();
      if (!calm()) {
        cards.forEach((c, i) => { c.arrive = now + 120 + i * 170; });
        sfx.play('rustle');
      } else cards.forEach((c) => c.el.classList.add('in'));
    }
    cards.forEach((c) => drawCard(c, performance.now(), 0));
    if (over && !busy) relayoutOver(over);
  }
  let rz = 0;
  const onResize = () => { clearTimeout(rz); rz = setTimeout(fit, 120); };
  window.addEventListener('resize', onResize);
  nameFontReady().then(() => {
    if (!page.isConnected) return;
    for (const c of cards) c.S = layoutSash(c.spec, CARD.cols, CARD.rows, { sealed: c.sealed });
    requestAnimationFrame(() => { fit(); startLoop(); });
  });

  // ── the rack, alive ──
  let raf = 0;
  function startLoop() { if (!raf && !calm() && !over) raf = requestAnimationFrame(tick); }
  // A sash that is moving redraws every frame; one that is only breathing, about 20 times a second,
  // the rack taking turns.
  const moving = (c) => c.hot || c.arrive != null || Math.abs(c.hx) + Math.abs(c.hv) + Math.abs(c.hz) + Math.abs(c.hzv) > 0.05 || c.fr.energy() > 0.08;
  function tick(now) {
    raf = 0;
    if (!page.isConnected) { cleanup(); return; }
    if (over) return;
    for (const c of cards) {
      if (!c.last) c.last = now - c.i * 11;
      if (now - c.last < 48 && !moving(c)) continue;
      drawCard(c, now, Math.min(0.05, (now - c.last) / 1000));
      c.last = now;
    }
    raf = requestAnimationFrame(tick);
  }

  // Swinging: rotateX (forward, toward you), a little rotateZ (the nudge), and how far the fringe
  // lags behind the forward swing.
  function springs(c, dt) {
    const target = c.hot ? 8 : 0;
    const ax = 70 * (target - c.hx) - 5.5 * c.hv;
    c.hv += ax * dt;
    c.hx += c.hv * dt;
    const az = -90 * c.hz - 4.2 * c.hzv;
    c.hzv += az * dt;
    c.hz = clamp(c.hz + c.hzv * dt, -3.5, 3.5);   // the canvas has room for this much
    c.lagv += (24 * (c.hx - c.lag) - 4.5 * c.lagv) * dt;
    c.lag += c.lagv * dt;
    return az;
  }
  function drawCard(c, now, dt) {
    if (!c.B) return;
    const az = springs(c, dt);
    c.fr.step(dt, now, az * (Math.PI / 180) * (CARD.rows + TOPM));
    const g = c.g;
    g.setTransform(c.d, 0, 0, c.d, 0, 0);
    g.clearRect(0, 0, c.W, c.H);
    const still = calm();
    paintCard(c, g, now, { ripple: still ? 0 : 1, breeze: still ? 0 : 1, swing: c.hx, tilt: c.hz, shorten: Math.cos(clamp((c.hx - c.lag) * (Math.PI / 180) * 4, -1.2, 1.2)) });
  }

  // One sash in its own canvas coordinates: the cord, the cloth (weaving in, or rippling), the
  // fringe. swing: degrees forward (toward you), drawn in perspective a strip at a time; tilt:
  // degrees sideways; both about the hook. drop 0–1: the cord unhooked and slack. shadow 0–1:
  // lifted off the rack.
  // lit 0–1: how far a sealed sash has come out of its grey.
  function paintCard(c, g, now, { ripple: amp = 1, breeze = 1, drop = 0, shorten = 1, shadow = 0, swing = 0, tilt = 0, lit = 0 } = {}) {
    const { cw, lh, fs, S } = c;
    const P = lit > 0.5 ? c.P : c.Pd;
    const layers = c.sealed ? (lit <= 0 ? [[c.Bd, 1]] : lit >= 1 ? [[c.B, 1]] : [[c.Bd, 1], [c.B, lit]]) : [[c.B, 1]];
    const sx = c.X + PADX * cw;
    const sy = TOPM * lh;
    const W = CARD.cols * cw;
    const H = CARD.rows * lh;
    const t = c.arrive != null ? now - c.arrive : null;
    const px = c.W / 2;
    const py = RAIL_Y * lh;
    const th = t != null ? 0 : (swing * Math.PI) / 180;
    const sin = Math.sin(th);
    const cos = Math.cos(th);
    const D = c.H * 2.4;
    const proj = (y) => { const s = D / (D - (y - py) * sin); return [py + (y - py) * cos * s, s]; };
    g.save();
    if (tilt) { g.translate(px, py); g.rotate((tilt * Math.PI) / 180); g.translate(-px, -py); }
    // the cord
    const [cy, cs] = proj(sy + (S.hemTop + 0.5) * lh);
    const loopA = t != null ? clamp(t / 160, 0, 1) : 1 - drop * 0.9;
    if (!drop && loopA === 1 && !th && c.loopCv && P === c.Pd) g.drawImage(c.loopCv, 0, 0, c.W, c.H);
    else drawLoop(g, P, { fs, ax: px, ay: py + drop * lh * 2.6, lx: px - (W / 2 - cw * 0.35) * cs, ly: cy, rx: px + (W / 2 - cw * 0.35) * cs, ry: cy, sag: drop * 0.9, alpha: loopA });
    // the cloth
    let woven = { top: true, bottom: true };
    if (t != null) woven = weaveIn(c, g, t, sx, sy);
    else if (shadow > 0 || (!amp && !th)) {
      if (shadow > 0) {
        const sh = shadowOf(c);
        g.globalAlpha = 0.85 * shadow;
        g.drawImage(sh, sx - SHADOW_PAD + 4 * shadow, sy - SHADOW_PAD + 16 * shadow, W + 2 * SHADOW_PAD, H + 2 * SHADOW_PAD);
      }
      for (const [B, a] of layers) { g.globalAlpha = a; g.drawImage(B, 0, 0, B.width, B.height, sx, sy, W, H); }
      g.globalAlpha = 1;
    } else {
      // the perspective and the ripple both change slowly down the sash: a strip every 12–16 px is plenty
      const STRIP = th ? 16 : 12;
      for (const [B, a] of layers) {
        const k = B.height / H;
        g.globalAlpha = a;
        for (let yy = 0; yy < H; yy += STRIP) {
          const hh = Math.min(STRIP, H - yy);
          const [y0, s0] = proj(sy + yy);
          const [y1, s1] = proj(sy + yy + hh);
          const s = (s0 + s1) / 2;
          g.drawImage(B, 0, yy * k, B.width, hh * k, px - (W / 2) * s + amp * ripple(yy + hh / 2, H, now), y0, W * s, y1 - y0 + 0.35);
        }
      }
      g.globalAlpha = 1;
    }
    // the fringe: it hangs from the hems wherever they have swung to
    const fringeAt = (y, draw) => {
      const [yy, s] = proj(y);
      g.save();
      g.translate(px, yy);
      g.scale(s, s);
      draw();
      g.restore();
    };
    if (woven.top) fringeAt(sy + S.hemTop * lh, () => drawFringe(g, S, P, c.fr, { fs, dpr: c.d, end: 'top', x0: sx - px, y0: 0, now, breeze }));
    if (woven.bottom) fringeAt(sy + (S.hemBot + 1) * lh, () => drawFringe(g, S, P, c.fr, { fs, dpr: c.d, end: 'bottom', x0: sx - px + amp * ripple(H, H, now), y0: 0, now, breeze, shorten }));
    g.restore();
  }
  // The shadow a lifted sash casts, blurred once.
  const SHADOW_PAD = 30;
  function shadowOf(c) {
    if (c.shadowCv) return c.shadowCv;
    const W = CARD.cols * c.cw;
    const H = CARD.rows * c.lh;
    const cv = (c.shadowCv = document.createElement('canvas'));
    cv.width = Math.ceil((W + 2 * SHADOW_PAD) * c.d);
    cv.height = Math.ceil((H + 2 * SHADOW_PAD) * c.d);
    const g = cv.getContext('2d');
    g.scale(c.d, c.d);
    // only the shadow lands on the canvas: the rect itself is drawn far off to the left
    g.shadowColor = '#000';
    g.shadowBlur = 24 * c.d;
    g.shadowOffsetX = 10000 * c.d;
    g.fillRect(SHADOW_PAD - 10000, SHADOW_PAD, W, H);
    return cv;
  }
  // The cord as it hangs at rest, painted once.
  function paintLoop(c) {
    const cv = c.loopCv || (c.loopCv = document.createElement('canvas'));
    cv.width = c.cv.width;
    cv.height = c.cv.height;
    const g = cv.getContext('2d');
    g.setTransform(c.d, 0, 0, c.d, 0, 0);
    const W = CARD.cols * c.cw;
    const cy = TOPM * c.lh + (c.S.hemTop + 0.5) * c.lh;
    drawLoop(g, c.Pd, { fs: c.fs, ax: c.W / 2, ay: RAIL_Y * c.lh, lx: c.W / 2 - (W / 2 - c.cw * 0.35), ly: cy, rx: c.W / 2 + (W / 2 - c.cw * 0.35), ry: cy });
  }

  // Weaving in, row by row: each cell flickers ░ ▒ ▓ and becomes the cloth.
  const ROW = 11;
  const CELL = 150;
  const JIT = 90;
  function weaveIn(c, g, t, sx, sy) {
    const { S, cw, lh, fs } = c;
    const P = c.Pd;
    const B = c.Bd;
    if (t < 0) return { top: false, bottom: false };
    const kx = B.width / (S.cols * cw);
    const ky = B.height / (S.rows * lh);
    const done = clamp(Math.floor((t - CELL - JIT) / ROW) + 1, 0, S.rows);
    if (done > 0) g.drawImage(B, 0, 0, B.width, done * lh * ky, sx, sy, S.cols * cw, done * lh);
    g.save();
    g.translate(sx, sy);
    g.font = sashFont(fs);
    for (let y = done; y < S.rows; y++) {
      const ty = t - y * ROW;
      if (ty < 0) break;
      for (let x = 0; x < S.cols; x++) {
        const p = (ty - rnd(x, y, 9) * JIT) / CELL;
        if (p < 0) continue;
        if (p >= 1) g.drawImage(B, x * cw * kx, y * lh * ky, cw * kx, lh * ky, x * cw, y * lh, cw, lh);
        else drawShadeCell(g, S, P, x, y, p, { cw, lh, fs });
      }
    }
    g.restore();
    if (done >= S.rows) { c.arrive = null; c.el.classList.add('in'); }
    return { top: done > S.hemTop, bottom: done >= S.rows };
  }

  function hover(c, on, e) {
    if (over || busy || c.hot === on) return;
    c.hot = on;
    if (on) {
      // a nudge sideways, away from where the cursor came in
      const r = c.cv.getBoundingClientRect();
      const side = e?.clientX != null ? Math.sign(e.clientX - (r.left + r.width / 2)) || 1 : 1;
      c.hzv -= side * 26;
      c.hv += 20;
      c.fr.stir = 0.6;
      prepare(c);
    } else c.hzv += rnd(c.i, performance.now() % 997, 2) > 0.5 ? 10 : -10;
    c.el.classList.toggle('hot', on);
    rack.classList.toggle('hovering', cards.some((k) => k.hot));
  }

  // ── open / close ──
  let busy = false;
  let over = null;
  let hurry = false;
  const onKey = (e) => {
    if (document.querySelector('.modal-back')) return;
    if (busy || over?.finishTyping) {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') { hurry = true; e.preventDefault(); }
      if (busy) return;
    }
    if (e.key === 'Escape' && over) { e.preventDefault(); close(); }
  };
  document.addEventListener('keydown', onKey);

  function cleanup() {
    clearTimeout(prepTimer);
    prepared = null;
    window.removeEventListener('resize', onResize);
    document.removeEventListener('keydown', onKey);
    cancelAnimationFrame(raf);
    raf = 0;
    over?.root.remove();
    over = null;
  }

  // One stretch of motion: step(t 0–1, dt, now) every frame for ms. Hurrying jumps to the end.
  const run = (ms, step) => new Promise((done) => {
    const t0 = performance.now();
    let prev = t0;
    const frame = (now) => {
      if (!over) { done(); return; }
      const t = hurry ? 1 : clamp((now - t0) / ms, 0, 1);
      step(t, Math.min(0.05, Math.max(0, (now - prev) / 1000)), now);
      prev = now;
      if (t < 1) requestAnimationFrame(frame); else done();
    };
    requestAnimationFrame(frame);
  });

  // The overlay sits on the frame, exactly over the stage.
  function stageBox() {
    const frame = document.getElementById('frame');
    const fr = frame.getBoundingClientRect();
    const sr = stage.getBoundingClientRect();
    return { left: sr.left - fr.left - frame.clientLeft, top: sr.top - fr.top - frame.clientTop, width: stage.clientWidth, height: stage.clientHeight };
  }
  function makeOver(card) {
    const cv = h('canvas.sash-big', { 'aria-hidden': 'true' });
    const detail = h('div.sash-detail', { style: { '--trim': card.P.T, '--accent': card.P.a } }, outline(card));
    const x = btn('✕', () => close(), { cls: 'pixel sash-x', title: 'Roll the sash back down (Esc)' });
    x.dataset.sfx = 'none';
    const root = h('div.sash-over', detail, cv, x);
    root.addEventListener('pointerdown', () => { if (busy || over?.finishTyping) hurry = true; });
    document.getElementById('frame').append(root);
    const o = { root, cv, g: cv.getContext('2d'), detail, x, card, state: 'opening', finishTyping: null };
    sizeOver(o);
    return o;
  }
  function sizeOver(o) {
    const b = stageBox();
    Object.assign(o.root.style, { left: `${b.left}px`, top: `${b.top}px`, width: `${b.width}px`, height: `${b.height}px` });
    o.W = b.width;
    o.H = b.height;
    o.d = dprOf();
    o.cv.width = Math.round(o.W * o.d);
    o.cv.height = Math.round(o.H * o.d);
    o.cv.style.width = `${o.W}px`;
    o.cv.style.height = `${o.H}px`;
    measureRack(o);
    o.big = bigFor(o);
    o.detail.style.paddingTop = `${Math.ceil(o.big.info.header + 10)}px`;
  }
  // Where each card's canvas sits, relative to the overlay.
  function measureRack(o) {
    const ob = o.root.getBoundingClientRect();
    for (const c of cards) {
      const r = c.cv.getBoundingClientRect();
      c.rect = { x: r.left - ob.left, y: r.top - ob.top };
    }
  }
  // The sash at the size that covers the stage: the same rows as the card (unless the stage is very
  // tall), more columns, and the card's own vertical plan. One that was started while the pointer
  // rested on the card is taken up where it got to.
  function bigFor(o) {
    const p = prepared;
    if (p && p.card === o.card && p.W === o.W && p.H === o.H && p.d === o.d && p.S0 === o.card.S) {
      prepared = null;
      return p.big;
    }
    return bigOf(o.card, o.W, o.H, o.d);
  }
  function bigOf(c, oW, oH, d) {
    const o = { W: oW, H: oH, d };
    const M = metrics();
    const lh = Math.min(o.H / CARD.rows, c.lh * 2.4);
    const rows = lh < o.H / CARD.rows - 0.01 ? Math.floor(o.H / lh) : CARD.rows;
    const fs = lh / M.ratio;
    const cw = fs * M.adv;
    let cols = Math.floor(o.W / cw);
    cols -= (cols - CARD.cols) % 2;   // the same parity as the card, so the middles line up
    cols = Math.max(CARD.cols, cols);
    const S = layoutSash(c.spec, cols, rows, { sealed: c.sealed, like: c.S });
    // The weaving front, ░ ▒ ▓: one plain velvet column (everything past the card's width is
    // plain velvet) painted once at each stage.
    const shades = [0.2, 0.5, 0.85].map((p) => {
      const cv = document.createElement('canvas');
      cv.width = Math.ceil(cw * o.d);
      cv.height = Math.ceil(rows * lh * o.d);
      const g = cv.getContext('2d');
      g.scale(o.d, o.d);
      g.translate(-(S.E + 1) * cw, 0);
      g.font = sashFont(fs);
      for (let y = S.hemTop; y <= S.hemBot; y++) drawShadeCell(g, S, c.P, S.E + 1, y, p, { cw, lh, fs });   // the cords are drawn live
      return cv;
    });
    // The cloth itself is painted a few columns at a time from the middle out, while the sash is
    // lifted and carried (paintSome), so the click doesn't stall; finishBig paints what's left.
    const B = document.createElement('canvas');
    B.width = Math.ceil(cols * cw * o.d);
    B.height = Math.ceil(rows * lh * o.d);
    const SLICE = 8;
    const m = Math.floor(S.mid);
    const pending = [[m - SLICE / 2, m + SLICE / 2]];
    for (let a = m + SLICE / 2, z = m - SLICE / 2; a < cols || z > 0; a += SLICE, z -= SLICE) {
      if (a < cols) pending.push([a, Math.min(cols, a + SLICE)]);
      if (z > 0) pending.push([Math.max(0, z - SLICE), z]);
    }
    return { S, B, pending, P: c.P, d, shades, fs, cw, lh, cols, rows, x0: (o.W - cols * cw) / 2, info: rollInfo(S, lh) };
  }
  function paintSome(b, budget) {
    const t0 = performance.now();
    while (b.pending.length && performance.now() - t0 < budget) {
      const [from, to] = b.pending.shift();
      paintSash(b.S, b.P, { fs: b.fs, dpr: b.d, into: b.B, from, to });
    }
  }
  const finishBig = (o) => { if (o.big.pending.length) paintSome(o.big, Infinity); };
  // A pointer resting on a sash is likely to click it: start painting its big version in the
  // browser's spare time. Only one is kept.
  let prepared = null;
  let prepTimer = 0;
  const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 400 }) : (f) => setTimeout(() => f({ timeRemaining: () => 6 }), 30);
  function prepare(c) {
    clearTimeout(prepTimer);
    prepTimer = setTimeout(() => {
      if (over || busy || !c.hot || !c.B || !page.isConnected || calm()) return;
      const b = stageBox();
      const d = dprOf();
      const p = prepared;
      if (!(p && p.card === c && p.W === b.width && p.H === b.height && p.d === d && p.S0 === c.S)) {
        prepared = { card: c, W: b.width, H: b.height, d, S0: c.S, big: bigOf(c, b.width, b.height, d) };
      }
      const mine = prepared;
      const work = (dl) => {
        if (prepared !== mine || !mine.big.pending.length) return;
        paintSome(mine.big, Math.max(2, Math.min(10, dl.timeRemaining() - 1)));
        idle(work);
      };
      idle(work);
    }, 180);
  }
  function relayoutOver(o) {
    sizeOver(o);
    if (o.state === 'open') { o.root.classList.add('shown'); drawStill(o); }
  }
  const wipe = (o) => { o.g.setTransform(1, 0, 0, 1, 0, 0); o.g.clearRect(0, 0, o.cv.width, o.cv.height); };

  // The chosen sash, carried: hook at (hx, hy), turned by rot about the hook, grown by s.
  function drawCarried(o, now, pose) {
    const c = o.card;
    const g = o.g;
    g.save();
    g.setTransform(o.d, 0, 0, o.d, 0, 0);
    g.translate(pose.hx, pose.hy);
    g.rotate(pose.rot);
    g.scale(pose.s, pose.s);
    g.translate(-c.W / 2, -RAIL_Y * c.lh);
    paintCard(c, g, now, { ripple: 0, breeze: 1, drop: pose.drop, shadow: pose.shadow, lit: pose.lit });
    g.restore();
  }
  // Another sash, as it last looked in the rack, moved and turned about its hook.
  function drawSnap(o, c, { dx = 0, dy = 0, rot = 0, alpha = 1 } = {}) {
    const g = o.g;
    g.save();
    g.setTransform(o.d, 0, 0, o.d, 0, 0);
    g.globalAlpha = alpha;
    g.translate(c.rect.x + c.W / 2 + dx, c.rect.y + RAIL_Y * c.lh + dy);
    g.rotate(rot);
    g.drawImage(c.cv, -c.W / 2, -RAIL_Y * c.lh, c.W, c.H);
    g.restore();
  }
  // The others whipping off the screen (or back in), with afterimages trailing them. They stay
  // dimmed while the chosen one is off its hook.
  const WHIP = 400;
  const OTHERS = 0.6;
  function drawWhips(o, others, ms, returning) {
    if (!others.length) return;
    const far = Math.max(...others.map((w) => w.n));
    for (const { c, n, dir } of others) {
      const delay = (returning ? far - n : n - 1) * 40;
      const q = (m) => { const p = clamp((m - delay) / WHIP, 0, 1); return returning ? 1 - p : p; };
      const at = (qq) => ({ dx: dir * o.W * 0.95 * qq ** 3, dy: -o.H * 0.05 * qq * qq, rot: dir * 0.4 * qq * qq });
      const now = q(ms);
      if (now >= 1) continue;
      for (let k = 4; k >= 1; k--) {
        const qk = q(ms - k * 26);
        if (Math.abs(qk - now) < 0.01 || qk >= 1) continue;
        drawSnap(o, c, { ...at(qk), alpha: 0.3 * (1 - k / 5) });
      }
      drawSnap(o, c, { ...at(now), alpha: OTHERS });
    }
  }

  // Spreading: e = 0 is the card as carried, e = 1 covers the stage. The cloth widens from the
  // middle, the border riding out on each edge; the new columns weave in (░ ▒ ▓) behind it.
  const RAMP = 7;
  function drawSpread(o, now, e, pose) {
    finishBig(o);
    const c = o.card;
    const b = o.big;
    const S = b.S;
    const g = o.g;
    const sc = lerp((pose.s * c.lh) / b.lh, 1, e);
    const top = lerp(pose.hy + (TOPM - RAIL_Y) * c.lh * pose.s, 0, e);
    const bwc = S.E + 0.6;
    const wc = lerp(CARD.cols, b.cols, e);
    const cardInner = CARD.cols / 2 - bwc;
    const bandInner = wc / 2 - bwc;
    const front = lerp(cardInner, b.cols / 2 - bwc + RAMP, e);
    const midX = S.mid * b.cw;
    const H1 = b.rows * b.lh;
    const kx = b.B.width / (b.cols * b.cw);
    g.save();
    g.setTransform(o.d * sc, 0, 0, o.d * sc, o.d * (lerp(pose.hx, o.W / 2, e) - midX * sc), o.d * top);
    if (pose.rot) { g.translate(midX, 0); g.rotate(pose.rot); g.translate(-midX, 0); }
    // the woven middle: the card's width, and every column out from it that has finished weaving,
    // in one piece
    let done = Math.floor(cardInner);
    while (done + 1 <= bandInner + 0.5 && front - (done + 0.5) >= RAMP) done++;
    g.drawImage(b.B, (midX - done * b.cw) * kx, 0, 2 * done * b.cw * kx, b.B.height, midX - done * b.cw, 0, 2 * done * b.cw, H1);
    // then the columns still weaving in, ░ ▒ ▓, at the front
    for (let j = done; j + 1 <= bandInner + 0.5; j++) {
      const p = clamp((front - (j + 0.5)) / RAMP, 0, 1);
      if (p <= 0) break;
      const shade = b.shades[Math.min(2, Math.floor(p * 3))];
      for (const x of [S.mid + j, S.mid - 1 - j]) g.drawImage(shade, x * b.cw, 0, b.cw, H1);
    }
    // the border at each edge
    const bw = bwc * b.cw;
    const half = (wc / 2) * b.cw;
    g.drawImage(b.B, 0, 0, bw * kx, b.B.height, midX - half, 0, bw, H1);
    g.drawImage(b.B, (b.cols * b.cw - bw) * kx, 0, bw * kx, b.B.height, midX + half - bw, 0, bw, H1);
    drawFringe(g, S, c.P, c.fr, { fs: b.fs, dpr: o.d, end: 'top', x0: 0, y0: S.hemTop * b.lh, cols: wc, now, breeze: 0.8 });
    drawFringe(g, S, c.P, c.fr, { fs: b.fs, dpr: o.d, end: 'bottom', x0: 0, y0: (S.hemBot + 1) * b.lh, cols: wc, now, breeze: 0.8 });
    g.restore();
  }
  function drawRoll(o, now, L, breeze) {
    finishBig(o);
    const b = o.big;
    const g = o.g;
    g.save();
    g.setTransform(o.d, 0, 0, o.d, o.d * b.x0, 0);
    drawRolled(g, b.B, b.S, o.card.P, o.card.fr, { fs: b.fs, dpr: b.B.height / (b.rows * b.lh), x0: 0, L, now, breeze });
    g.restore();
  }
  function drawStill(o) { wipe(o); drawRoll(o, performance.now(), o.big.info.Lmax, 0); }

  // After the roll lands, keep the fringe moving until it comes to rest, then stop drawing.
  function settle(o) {
    const t0 = performance.now();
    let prev = t0;
    const frame = (now) => {
      if (over !== o || o.state !== 'open') return;
      o.card.fr.step(Math.min(0.05, (now - prev) / 1000), now, 0);
      prev = now;
      wipe(o);
      drawRoll(o, now, o.big.info.Lmax, 0.5 * clamp(1 - (now - t0) / 2500, 0, 1));
      if (now - t0 < 2600) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  async function open(i) {
    if (busy || over || !cards[i].B) return;
    busy = true;
    hurry = false;
    const card = cards[i];
    const dim0 = rack.classList.contains('hovering') && !card.hot ? 0.5 : 1;   // as the rack showed them
    cards.forEach((c) => { c.hot = false; c.el.classList.remove('hot'); });
    rack.classList.remove('hovering');
    cancelAnimationFrame(raf);
    raf = 0;
    const o = makeOver(card);
    over = o;
    rack.classList.add('opening');
    const r = card.rect;
    const pose = { hx: r.x + card.W / 2, hy: r.y + RAIL_Y * card.lh, rot: 0, s: 1, shadow: 0, drop: 0, lit: 0 };
    o.pose = pose;
    o.others = cards.filter((c) => c !== card).map((c) => ({ c, n: Math.abs(c.i - i), dir: Math.sign(c.i - i) }));
    const { Lmax } = o.big.info;
    if (calm()) {
      o.root.classList.add('shown');
      drawStill(o);
    } else {
      // 1. lift it off its hook: it comes toward you and its shadow falls on the others
      sfx.play('lift');
      await run(280, (t, dt, now) => {
        const e = easeOut(t);
        Object.assign(pose, { s: lerp(1, LIFT, e), hy: r.y + RAIL_Y * card.lh - 6 * e, shadow: e, drop: 0.5 * e, lit: e });
        card.fr.step(dt, now, 0);
        wipe(o);
        o.others.forEach(({ c }) => drawSnap(o, c, { alpha: lerp(dim0, OTHERS, e) }));
        drawCarried(o, now, pose);
        paintSome(o.big, 7);
      });
      // 2. carry it to the middle, swinging, while the others whip off
      sfx.play('whoosh');
      const hx0 = pose.hx;
      const pend = { a: 0, v: 0 };
      let vx = 0;
      await run(560, (t, dt, now) => {
        const px = pose.hx;
        pose.hx = lerp(hx0, o.W / 2, ease(t));
        pose.drop = lerp(0.5, 1, t);
        const v = dt > 0 ? (pose.hx - px) / dt : 0;
        const ax = dt > 0 ? (v - vx) / dt : 0;
        vx = v;
        pend.v += (-40 * pend.a - 4.2 * pend.v - (0.3 * ax) / card.H) * dt;
        pend.a = clamp(pend.a + pend.v * dt, -0.13, 0.13);
        pose.rot = pend.a;
        card.fr.step(dt, now, ax / card.lh);
        wipe(o);
        drawWhips(o, o.others, t * 560, false);
        drawCarried(o, now, pose);
        paintSome(o.big, 7);
      });
      // 3. spread over the stage, weaving in as it widens
      sfx.play('unfurl');
      await run(620, (t, dt, now) => {
        pend.v += (-40 * pend.a - 3.4 * pend.v) * dt;
        pend.a += pend.v * dt;
        pose.rot = pend.a * (1 - t);
        pose.shadow = 1 - t;
        card.fr.step(dt, now, 0);
        wipe(o);
        drawSpread(o, now, ease(t), pose);
      });
      pose.rot = 0;
      o.root.classList.add('shown');
      // 4. roll it up from the bottom; it hits the top and bounces
      sfx.play('roll');
      card.fr.kick(0.9);
      let landed = false;
      const HIT = 0.78;
      await run(1150, (t, dt, now) => {
        let L;
        if (t < HIT) L = Lmax * (t / HIT) ** 1.7;
        else {
          if (!landed) { landed = true; card.fr.kick(1.6); card.fr.stir = 1; if (!hurry) sfx.play('thud'); }
          const u = (t - HIT) / (1 - HIT);
          L = Lmax - o.big.lh * 0.85 * Math.abs(Math.sin(2 * Math.PI * u)) * (1 - u) ** 2;
        }
        card.fr.step(dt, now, 0);
        wipe(o);
        drawRoll(o, now, L, t < HIT ? 0.6 + 1.6 * t : 0.6);
      });
    }
    if (over !== o) return;
    o.state = 'open';
    busy = false;
    o.x.classList.add('on');
    if (!calm()) settle(o);
    // 5. the outline types in
    await typeIn(o);
    hurry = false;
    if (over === o && o.state === 'open') (o.detail.querySelector('.btn.on') || o.x).focus({ preventScroll: true });
  }

  async function close() {
    if (busy || !over) return;
    busy = true;
    hurry = false;
    const o = over;
    const card = o.card;
    o.state = 'closing';
    o.x.classList.remove('on');
    o.finishTyping?.();
    if (!calm()) {
      measureRack(o);   // the rack may have moved
      const pose = o.pose;
      const r = card.rect;
      const { Lmax } = o.big.info;
      // 1. unroll it
      sfx.play('unroll');
      await run(820, (t, dt, now) => {
        card.fr.step(dt, now, 0);
        wipe(o);
        drawRoll(o, now, Lmax * (1 - ease(t)), 0.6 + 1.2 * Math.sin(Math.PI * t));
      });
      // the fringe drops back down and bounces
      card.fr.bounce(3.4);
      card.fr.kick(0.7);
      card.fr.stir = 0.8;
      o.root.classList.remove('shown');
      await run(220, (t, dt, now) => { card.fr.step(dt, now, 0); wipe(o); drawRoll(o, now, 0, 0.8); });
      // 2. shrink back to its width, un-weaving
      Object.assign(pose, { hx: o.W / 2, hy: r.y + RAIL_Y * card.lh - 6, rot: 0, s: LIFT, drop: 1, lit: 1 });
      sfx.play('rustle');
      await run(560, (t, dt, now) => {
        pose.shadow = t;
        card.fr.step(dt, now, 0);
        wipe(o);
        drawSpread(o, now, ease(1 - t), pose);
      });
      // 3. carry it home as the others whip back in
      sfx.play('whoosh');
      const hx1 = r.x + card.W / 2;
      const pend = { a: 0, v: 0 };
      let vx = 0;
      await run(560, (t, dt, now) => {
        const px = pose.hx;
        pose.hx = lerp(o.W / 2, hx1, ease(t));
        pose.drop = lerp(1, 0.5, t);
        const v = dt > 0 ? (pose.hx - px) / dt : 0;
        const ax = dt > 0 ? (v - vx) / dt : 0;
        vx = v;
        pend.v += (-40 * pend.a - 4.2 * pend.v - (0.3 * ax) / card.H) * dt;
        pend.a = clamp(pend.a + pend.v * dt, -0.13, 0.13);
        pose.rot = pend.a;
        card.fr.step(dt, now, ax / card.lh);
        wipe(o);
        drawWhips(o, o.others, t * 560, true);
        drawCarried(o, now, pose);
      });
      // 4. lower it onto its hook
      await run(300, (t, dt, now) => {
        const e = ease(t);
        pend.v += (-40 * pend.a - 3.4 * pend.v) * dt;
        pend.a += pend.v * dt;
        Object.assign(pose, { rot: pend.a * (1 - e), s: lerp(LIFT, 1, e), hy: r.y + RAIL_Y * card.lh - 6 * (1 - e), shadow: 1 - e, drop: 0.5 * (1 - e), lit: 1 - e });
        card.fr.step(dt, now, 0);
        wipe(o);
        o.others.forEach(({ c }) => drawSnap(o, c, { alpha: lerp(OTHERS, 1, e) }));
        drawCarried(o, now, pose);
      });
      sfx.play('hook');
    }
    o.root.remove();
    over = null;
    rack.classList.remove('opening');
    card.fr.kick(0.4);
    busy = false;
    hurry = false;
    cards.forEach((c) => drawCard(c, performance.now(), 0));
    startLoop();
    card.el.focus({ preventScroll: true });
  }

  // The outline types in like a terminal, a line at a time, with a cursor.
  function typeIn(o) {
    return new Promise((resolve) => {
      const root = o.detail;
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      const nodes = [];
      for (let n = walker.nextNode(); n; n = walker.nextNode()) if (n.nodeValue.trim()) nodes.push(n);
      const texts = nodes.map((n) => n.nodeValue);
      const total = texts.reduce((a, s) => a + s.length, 0);
      if (calm() || !total) { resolve(); return; }
      const ms = clamp(total * 0.55, 500, 1400);
      const cursor = h('span.ty-cursor', '▌');
      root.classList.add('typing');
      nodes.forEach((n) => { n.nodeValue = ''; });
      let at = 0;
      let shown = 0;
      let tick = 0;
      const t0 = performance.now();
      const finish = () => {
        if (!o.finishTyping) return;
        o.finishTyping = null;
        nodes.forEach((n, k) => { n.nodeValue = texts[k]; });
        cursor.remove();
        root.classList.remove('typing');
        resolve();
      };
      o.finishTyping = finish;
      const frame = (now) => {
        if (!o.finishTyping) return;
        if (hurry || over !== o || o.state !== 'open') { finish(); return; }
        const want = Math.floor(((now - t0) / ms) * total);
        while (shown < want && at < nodes.length) {
          const have = nodes[at].nodeValue.length;
          const take = Math.min(want - shown, texts[at].length - have);
          nodes[at].nodeValue = texts[at].slice(0, have + take);
          shown += take;
          if (have + take >= texts[at].length) at++;
        }
        if (at >= nodes.length) { finish(); return; }
        nodes[at].after(cursor);
        if (now - tick > 55) { sfx.play('type'); tick = now; }
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    });
  }

  // What's under the sash: the career outline, or the seal.
  function outline(card) {
    const { p, full, sealed, spec } = card;
    const house = C.houses[full.house || p.house];
    const rows = [
      h('div.sd-house', house ? `${house.name}` : ''),
      h('div.sd-name', full.name),
      h('div.sd-title', full.title),
    ];
    if (sealed) {
      rows.push(
        h('dl.dossier', h('dt', 'Sash'), h('dd', spec.note)),
        h('p.sd-sealed', 'Sealed. Coming in a later chapter.'));
      return win('SEALED', rows, { cls: 'sd-win' });
    }
    const seen = Object.keys(codex()[p.id] || {}).length;
    rows.push(
      full.blurb.map((b) => h('p', b)),
      h('dl.dossier', (full.dossier || []).map(([k, v]) => [h('dt', k), h('dd', v)]), h('dt', 'Sash'), h('dd', spec.note)),
      full.warning ? win('CONTENT NOTE', h('p', { style: { margin: 0 } }, full.warning, ' Romance is non-explicit. Some scenes are intense, but nothing is graphic.'), { cls: 'dashed' }) : null,
      h('div.dim', { style: { fontSize: '12px' } }, `Endings found: ${seen} / ${full.endings.length}`),
      h('div.actions', btn('BEGIN', async () => {
        const slot = await pickSlot(app, 'Start in which slot?');
        if (!slot) return;
        cleanup();
        app.startNew(p.id, slot);
      }, { cls: 'on pixel' })));
    return win(full.name.toUpperCase(), rows, { cls: 'sd-win' });
  }
}
