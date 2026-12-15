// Path select: a rack of winner's sashes, one per character (content/sashes.js, drawn by sash.js).
// Click one and the others swipe off the screen while it spreads to cover it; then it rolls up from
// the bottom and the career outline is underneath. ✕ (or Escape) rolls it back down, shrinks it
// back into the rack, and the others swing back in. Calm mode and reduced motion skip the motion.
import { h, clear, win, btn } from './dom.js';
import { codex } from './store.js';
import { sfx } from './sfx.js';
import { CARD, sashGrid, gridHTML, sashStyle, rollSpan, plainSash } from './sash.js';

// The mono font's own line height as a fraction of its size. Rows are set to exactly that, so box
// drawing joins up from row to row and underscores aren't cut off by the row below.
const FAMILY = "'DejaVu Sans Mono', 'Cascadia Mono', Menlo, Consolas, 'Liberation Mono', monospace";
let ratio = 0;
function lineRatio() {
  if (ratio) return ratio;
  const m = document.createElement('canvas').getContext('2d');
  m.font = `100px ${FAMILY}`;
  const t = m.measureText('█');
  const r = (t.fontBoundingBoxAscent + t.fontBoundingBoxDescent) / 100;
  ratio = r > 0.9 && r < 1.6 ? r : 1.164;
  return ratio;
}

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const tween = (ms, step) => new Promise((done) => {
  const t0 = performance.now();
  const frame = (now) => {
    const t = Math.min(1, (now - t0) / ms);
    step(ease(t), t);
    if (t < 1) requestAnimationFrame(frame); else done();
  };
  requestAnimationFrame(frame);
});

export function pathSelect(app, { back, pickSlot }) {
  const stage = document.getElementById('stage');
  clear(stage);
  const C = app.content;
  const calm = () => app.settings.calm || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const rack = h('div.rack');
  const page = h('div.page.sash-page',
    h('div.sash-head', btn('← BACK', () => { cleanup(); back(); }, { cls: 'small' }), h('h2', 'CHOOSE A STAR'),
      h('p.lede', 'Each path follows one character from the Wayfaring Stars AU through her own story, with her own starting stats and endings. More paths are on the way.')),
    rack);
  stage.append(page);

  const cards = C.pathList.map((p, i) => {
    const full = C.paths[p.id] || p;
    const spec = C.sashes?.[p.id] || plainSash(full);
    const sealed = !!p.sealed;
    const art = h('div.sash', { style: sashStyle(spec), 'aria-hidden': 'true' });
    const draw = (sway = 0) => { art.innerHTML = gridHTML(sashGrid(spec, CARD.cols, CARD.rows, { sealed, sway })); };
    draw();
    const seen = sealed ? 0 : Object.keys(codex()[p.id] || {}).length;
    const el = h(`div.sashcard${sealed ? '.sealed' : ''}`, {
      tabindex: 0, role: 'button', 'data-sfx': 'none', 'data-sfx-hover': 'rustle',
      'aria-label': `${full.name}, ${full.title}.${sealed ? ' Sealed.' : ''} Open the career outline.`,
      onclick: () => open(i),
      onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } },
    }, art, h('div.scap', h('div.sn', full.name), h('div.st', full.title), h('div.se', sealed ? 'SEALED' : `Endings ${seen} / ${full.endings.length}`)));
    // The fringe stirs while the cursor is on it.
    let swayT = null;
    let phase = 0;
    el.addEventListener('pointerenter', () => { if (calm()) return; clearInterval(swayT); swayT = setInterval(() => draw(++phase), 170); });
    el.addEventListener('pointerleave', () => { clearInterval(swayT); swayT = null; draw(0); });
    return { el, art, spec, p, full, sealed, stopSway: () => { clearInterval(swayT); swayT = null; } };
  });
  rack.append(...cards.map((c) => c.el));

  // Fit the rack: one font size for every sash, as large as the space allows.
  const fit = () => {
    if (!page.isConnected) return;
    const capH = cards[0]?.el.querySelector('.scap').offsetHeight || 64;
    const pad = parseFloat(getComputedStyle(rack).paddingTop) || 0;
    const availH = rack.clientHeight - pad - capH - 14;
    const availW = stage.clientWidth - 40 - (cards.length - 1) * 22;
    const k = lineRatio();
    const fs0 = Math.max(6, Math.min(13, availH / (CARD.rows * k), availW / (cards.length * CARD.cols * 0.602)));
    const lh = Math.max(7, Math.round(fs0 * k));
    rack.style.setProperty('--sfs', `${(lh / k).toFixed(3)}px`);
    rack.style.setProperty('--slh', `${lh}px`);
    if (over) layoutOver();
  };
  window.addEventListener('resize', fit);
  requestAnimationFrame(fit);

  // ── open / close ──
  let busy = false;
  let over = null;      // the overlay while one is open
  const onKey = (e) => { if (e.key === 'Escape' && over && !busy && !document.querySelector('.modal-back')) { e.preventDefault(); close(); } };
  document.addEventListener('keydown', onKey);

  function cleanup() {
    window.removeEventListener('resize', fit);
    document.removeEventListener('keydown', onKey);
    cards.forEach((c) => c.stopSway());
    over?.root.remove();
    over = null;
  }

  // The overlay sits on the frame, exactly over the stage.
  function stageBox() {
    const frame = document.getElementById('frame');
    const fr = frame.getBoundingClientRect();
    const sr = stage.getBoundingClientRect();
    return { left: sr.left - fr.left - frame.clientLeft, top: sr.top - fr.top - frame.clientTop, width: stage.clientWidth, height: stage.clientHeight };
  }
  function cellSize(card) {
    const r = card.art.getBoundingClientRect();
    return { cw: r.width / CARD.cols, lh: parseFloat(rack.style.getPropertyValue('--slh')) || r.height / CARD.rows };
  }

  function layoutOver() {
    const b = stageBox();
    Object.assign(over.root.style, { left: `${b.left}px`, top: `${b.top}px`, width: `${b.width}px`, height: `${b.height}px` });
    over.W = b.width;
    over.H = b.height;
    if (over.state === 'open') over.spread(1, over.span().max);
  }

  // The motion: t = 0 is the sash in its place in the rack, t = 1 is the sash covering the stage.
  // The type grows with it (to about the rows the card has), so it gets bigger as it spreads
  // instead of only wider. `rolled` winds it up from the bottom.
  function makeOver(card) {
    const { cw: cw0, lh: lh0 } = cellSize(card);
    const fs0 = lh0 / lineRatio();
    const big = h('div.sash.big', { style: sashStyle(card.spec), 'aria-hidden': 'true' });
    const detail = h('div.sash-detail', { style: sashStyle(card.spec) }, outline(card));
    const x = btn('✕', () => close(), { cls: 'pixel sash-x', title: 'Roll the sash back down (Esc)' });
    x.dataset.sfx = 'none';
    const root = h('div.sash-over', detail, big, x);
    document.getElementById('frame').append(root);
    let last = '';
    const o = {
      root, big, detail, x, card, state: 'opening', W: 0, H: 0,
      lh1: () => Math.max(lh0, Math.min(Math.round(lh0 * 1.8), Math.floor(o.H / CARD.rows))),
      rows1: () => Math.max(CARD.rows, Math.floor(o.H / o.lh1())),
      span: () => rollSpan(o.rows1()),
      // where the card is now, relative to the overlay
      from() {
        const a = card.art.getBoundingClientRect();
        const ob = root.getBoundingClientRect();
        return { x: a.left - ob.left, y: a.top - ob.top, w: a.width, h: a.height };
      },
      spread(t, rolled = 0, r0 = o.from()) {
        const lh = lh0 + (o.lh1() - lh0) * t;
        const cw = cw0 * (lh / lh0);
        const w = r0.w + (o.W - r0.w) * t;
        const hh = r0.h + (o.H - r0.h) * t;
        const cols = Math.max(CARD.cols, Math.floor(w / cw));
        const rows = t >= 1 ? o.rows1() : Math.max(CARD.rows, Math.floor(hh / lh));
        big.style.setProperty('--slh', `${lh}px`);
        big.style.setProperty('--sfs', `${(fs0 * lh / lh0).toFixed(3)}px`);
        big.style.left = `${r0.x * (1 - t) + (w - cols * cw) / 2}px`;
        big.style.top = `${r0.y * (1 - t)}px`;
        const key = `${cols}x${rows}r${rolled}`;
        if (key === last) return;
        last = key;
        big.innerHTML = gridHTML(sashGrid(card.spec, cols, rows, { sealed: card.sealed, rolled }));
      },
    };
    return o;
  }

  async function open(i) {
    if (busy || over) return;
    busy = true;
    const card = cards[i];
    card.stopSway();
    over = makeOver(card);
    const o = over;
    layoutOver();
    const r0 = o.from();
    o.detail.style.paddingTop = `${o.span().header * o.lh1() + 14}px`;
    o.spread(0, 0, r0);
    card.el.classList.add('lifted');
    rack.classList.add('opened', 'moving');
    cards.forEach((c, j) => { if (j !== i) { c.el.style.transitionDelay = `${Math.abs(j - i) * 45}ms`; c.el.classList.add(j < i ? 'gone-l' : 'gone-r'); } });
    if (calm()) {
      o.spread(1, o.span().max, r0);
      o.root.classList.add('shown');
    } else {
      sfx.play('unfurl');
      await tween(560, (t) => o.spread(t, 0, r0));
      o.root.classList.add('shown');
      sfx.play('roll');
      const max = o.span().max;
      await tween(950, (t) => o.spread(1, Math.round(max * t), r0));
    }
    o.state = 'open';
    o.x.classList.add('on');
    busy = false;
    (o.detail.querySelector('.btn.on') || o.x).focus({ preventScroll: true });
  }

  async function close() {
    if (busy || !over) return;
    busy = true;
    const o = over;
    o.state = 'closing';
    o.x.classList.remove('on');
    const card = o.card;
    const i = cards.indexOf(card);
    const back = () => {
      rack.classList.remove('opened');
      cards.forEach((c, j) => { if (j !== i) { c.el.style.transitionDelay = `${(cards.length - Math.abs(j - i)) * 40}ms`; c.el.classList.remove('gone-l', 'gone-r'); } });
    };
    if (calm()) {
      back();
    } else {
      sfx.play('unroll');
      const max = o.span().max;
      await tween(720, (t) => o.spread(1, Math.round(max * (1 - t))));
      o.root.classList.remove('shown');
      const r0 = o.from();
      back();
      sfx.play('rustle');
      await tween(480, (t) => o.spread(1 - t, 0, r0));
    }
    o.root.remove();
    card.el.classList.remove('lifted');
    over = null;
    busy = false;
    card.el.focus({ preventScroll: true });
    setTimeout(() => { if (!over) rack.classList.remove('moving'); }, 700);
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
