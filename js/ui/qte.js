// The noise quicktime event (engine/qte.js): a waveform that swings between loud and quiet
// scrolls right to left past a marker. One press (Space, Enter, or a click on the stage) takes the
// bar under the marker; running out of time counts as the peak. The clock pauses while a modal is
// open or the tab is hidden. Static plays the whole time, following the bar under the marker: louder,
// brighter and crackling faster as the wave climbs, near silent in the dead quiet gaps.
import { h, modalOpen } from './dom.js';
import { isKey, keyName, keyed } from './keys.js';
import { TIER_LABEL, tierOf, levelAt } from '../engine/qte.js';
import { sfx } from './sfx.js';

const PITCH = 4;      // px per bar
const BAR_W = 3;
const HEIGHT = 92;
const ARM_MS = 300;   // presses this early are the click that advanced the last line
const COL = { past: '#4a4a4a', future: '#e8e8e8', mark: '#ffffff', base: '#1c1c1c', perfect: '#d4f2cc', quiet: '#ffffff', loud: '#ffe2a0', peak: '#ffb3a6' };

export function qteWidget(spec, stage) {
  const { wave, ms } = spec;
  const canvas = h('canvas.qte-wave', { height: HEIGHT, 'aria-hidden': 'true' });
  const fill = h('i');
  const secs = h('span.qte-secs', `${(ms / 1000).toFixed(1)}s`);
  const res = h('div.qte-res', { role: 'status' });
  const hint = () => {
    const k = keyName('noise');
    return spec.first
      ? `${k ? `Press ${k} or click` : 'Click'} when the sound under the line is at its quietest. The flat gaps are silence.`
      : k ? `${k} or click` : 'Click';
  };
  const el = h('div.qte', h('div.qte-cap', spec.caption), canvas, h('div.qte-foot', h('div.qte-time', fill), secs), keyed(h('div.qte-hint'), hint), res);

  let resolve;
  const promise = new Promise((r) => { resolve = r; });
  let t = 0;
  let last = 0;
  let raf = 0;
  let over = false;
  let hiss = null;
  const widget = { el, promise, label: '', tone: '' };

  const g = canvas.getContext('2d');
  let W = 600;
  const fit = () => {
    const dpr = window.devicePixelRatio || 1;
    W = Math.max(200, canvas.clientWidth || el.clientWidth || 600);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(HEIGHT * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const draw = (now, hit) => {
    const mid = HEIGHT / 2;
    const mx = Math.round(W * 0.3);
    g.clearRect(0, 0, W, HEIGHT);
    g.fillStyle = COL.base;
    g.fillRect(0, mid, W, 1);
    const pos = now / wave.barMs;
    const cur = Math.floor(pos);
    const k0 = Math.floor(pos - mx / PITCH) - 1;
    const k1 = Math.ceil(pos + (W - mx) / PITCH) + 1;
    for (let k = k0; k <= k1; k++) {
      const lv = wave.bars[wave.behind + k];
      if (lv == null) continue;
      const x = Math.round(mx + (k - pos) * PITCH);
      const hh = Math.max(1, Math.round(lv * (mid - 8)));
      g.fillStyle = k === cur ? COL[tierOf(lv, spec.cut)] : k < cur ? COL.past : COL.future;
      g.fillRect(x, mid - hh, BAR_W, hh * 2);
    }
    // The marker: a hairline with a tick above and below, so the bar under it stays readable.
    g.fillStyle = hit ? COL[hit] : COL.mark;
    g.globalAlpha = 0.35;
    g.fillRect(mx + 1, 6, 1, HEIGHT - 12);
    g.globalAlpha = 1;
    g.beginPath(); g.moveTo(mx - 3, 0); g.lineTo(mx + 5, 0); g.lineTo(mx + 1, 5); g.fill();
    g.beginPath(); g.moveTo(mx - 3, HEIGHT); g.lineTo(mx + 5, HEIGHT); g.lineTo(mx + 1, HEIGHT - 5); g.fill();
  };

  const finish = (out) => {
    if (over) return;
    over = true;
    cancelAnimationFrame(raf);
    document.removeEventListener('keydown', onKey, true);
    stage.removeEventListener('pointerdown', onPoint, true);
    document.removeEventListener('visibilitychange', onVis);
    const lv = out.timeout ? null : levelAt(wave, out.t);
    const tier = tierOf(lv, spec.cut);
    hiss?.stop();
    sfx.play({ perfect: 'qtePerfect', quiet: 'qteQuiet', loud: 'qteLoud', peak: 'qtePeak' }[tier]);
    widget.label = out.timeout ? TIER_LABEL.late : TIER_LABEL[tier];
    widget.tone = tier === 'perfect' ? 'up' : tier === 'quiet' ? 'info' : 'down';
    draw(out.timeout ? ms : out.t, tier);
    fill.style.width = '0%';
    el.classList.add('done', `t-${tier}`);
    res.textContent = widget.label;
    resolve(out);
  };
  const press = () => {
    if (over || t < ARM_MS || modalOpen()) return;
    const extra = last ? Math.min(50, performance.now() - last) : 0;
    finish({ t: Math.min(ms - 1, t + extra) });
  };
  const onKey = (e) => {
    if (!isKey(e, 'noise', { loose: true })) return;
    if (modalOpen()) return;
    e.preventDefault();
    e.stopPropagation();
    if (!e.repeat) press();
  };
  const onPoint = (e) => {
    if (e.button !== 0 || e.target.closest('button, a, input, select, textarea')) return;
    e.stopPropagation();
    press();
  };
  const onVis = () => { last = 0; };

  const frame = (now) => {
    if (over) return;
    // Advance the clock by real time, but never by more than a tenth of a second at once
    // (a hidden tab or a stalled frame), and not at all while a modal is open.
    if (last && !modalOpen()) t += Math.min(100, now - last);
    last = now;
    if (t >= ms) { finish({ timeout: true }); return; }
    draw(t);
    hiss?.level(modalOpen() ? 0 : levelAt(wave, t));
    const left = ms - t;
    fill.style.width = `${(left / ms) * 100}%`;
    secs.textContent = `${(left / 1000).toFixed(1)}s`;
    raf = requestAnimationFrame(frame);
  };

  widget.start = () => {
    fit();
    draw(0);
    document.addEventListener('keydown', onKey, true);
    stage.addEventListener('pointerdown', onPoint, true);
    document.addEventListener('visibilitychange', onVis);
    hiss = sfx.staticStart();
    hiss.level(levelAt(wave, 0));
    raf = requestAnimationFrame(frame);
  };
  return widget;
}
